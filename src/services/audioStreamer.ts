/**
 * AudioStreamer manages:
 * 1. 16kHz PCM16 microphone capture for sending to Gemini Live API
 * 2. 24kHz PCM16 gapless playback for Gemini Live responses
 * 3. Real-time audio energy level analysis for visualizers
 * 4. Instant interruption handling
 */

export interface CaptureResult {
  granted: boolean;
  reason?: 'denied' | 'not_found' | 'unsupported' | 'failed';
  message?: string;
}

export class AudioStreamer {
  // Input (Microphone)
  private inputAudioCtx: AudioContext | null = null;
  private micStream: MediaStream | null = null;
  private scriptProcessor: ScriptProcessorNode | null = null;
  private inputAnalyser: AnalyserNode | null = null;
  private isCapturing = false;

  // Output (Playback)
  private outputAudioCtx: AudioContext | null = null;
  private outputAnalyser: AnalyserNode | null = null;
  private outputGainNode: GainNode | null = null;
  private outputVolume = 1.0;
  private nextStartTime = 0;
  private activeSourceNodes: AudioBufferSourceNode[] = [];
  private isPlaying = false;

  // Callbacks
  public onAudioData: ((base64Pcm: string) => void) | null = null;
  public onInputLevel: ((level: number) => void) | null = null;
  public onOutputLevel: ((level: number) => void) | null = null;
  public onPlaybackStateChange: ((isPlaying: boolean) => void) | null = null;

  private animFrameId: number | null = null;

  constructor() {
    this.startLevelLoop();
  }

  // Initialize Input Capture (16kHz PCM16)
  public async startCapture(): Promise<CaptureResult> {
    if (this.isCapturing) {
      return { granted: true };
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      return {
        granted: false,
        reason: 'unsupported',
        message: 'Microphone capture is unavailable in this browser context. You can still type to AURA below.',
      };
    }

    try {
      this.micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.inputAudioCtx = new AudioCtxClass({ sampleRate: 16000 });

      if (this.inputAudioCtx.state === 'suspended') {
        await this.inputAudioCtx.resume();
      }

      const source = this.inputAudioCtx.createMediaStreamSource(this.micStream);
      this.inputAnalyser = this.inputAudioCtx.createAnalyser();
      this.inputAnalyser.fftSize = 64;
      this.inputAnalyser.smoothingTimeConstant = 0.5;

      source.connect(this.inputAnalyser);

      // ScriptProcessor with 2048 buffer size (~128ms per chunk at 16kHz)
      this.scriptProcessor = this.inputAudioCtx.createScriptProcessor(2048, 1, 1);
      this.inputAnalyser.connect(this.scriptProcessor);
      this.scriptProcessor.connect(this.inputAudioCtx.destination);

      this.scriptProcessor.onaudioprocess = (e) => {
        if (!this.isCapturing) return;

        const inputData = e.inputBuffer.getChannelData(0);
        // Convert Float32 to 16-bit PCM Little Endian
        const pcm16 = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          const s = Math.max(-1, Math.min(1, inputData[i]));
          pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }

        const base64 = this.arrayBufferToBase64(pcm16.buffer);
        if (this.onAudioData) {
          this.onAudioData(base64);
        }
      };

      this.isCapturing = true;
      return { granted: true };
    } catch (err: any) {
      this.stopCapture();

      const errName = err?.name || '';
      const errMsg = String(err?.message || '').toLowerCase();

      if (
        errName === 'NotAllowedError' ||
        errName === 'PermissionDeniedError' ||
        errMsg.includes('permission') ||
        errMsg.includes('denied')
      ) {
        return {
          granted: false,
          reason: 'denied',
          message:
            'Microphone access was denied. Enable mic permission in your browser settings to talk, or type your message below.',
        };
      }

      if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        return {
          granted: false,
          reason: 'not_found',
          message: 'No microphone was found on this device. You can still type to chat with AURA.',
        };
      }

      return {
        granted: false,
        reason: 'failed',
        message: err?.message || 'Could not start microphone capture.',
      };
    }
  }

  // Stop Input Capture
  public stopCapture(): void {
    this.isCapturing = false;

    if (this.scriptProcessor) {
      this.scriptProcessor.disconnect();
      this.scriptProcessor.onaudioprocess = null;
      this.scriptProcessor = null;
    }

    if (this.micStream) {
      this.micStream.getTracks().forEach((track) => track.stop());
      this.micStream = null;
    }

    if (this.inputAudioCtx && this.inputAudioCtx.state !== 'closed') {
      this.inputAudioCtx.close().catch(() => {});
      this.inputAudioCtx = null;
    }

    if (this.onInputLevel) this.onInputLevel(0);
  }

  public setVolume(volume: number): void {
    this.outputVolume = Math.min(1, Math.max(0, volume));
    if (this.outputGainNode && this.outputAudioCtx) {
      this.outputGainNode.gain.setValueAtTime(this.outputVolume, this.outputAudioCtx.currentTime);
    }
  }

  // Ensure Output AudioContext is initialized (24kHz)
  private ensureOutputContext(): AudioContext {
    if (!this.outputAudioCtx || this.outputAudioCtx.state === 'closed') {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.outputAudioCtx = new AudioCtxClass({ sampleRate: 24000 });
      this.outputAnalyser = this.outputAudioCtx.createAnalyser();
      this.outputAnalyser.fftSize = 64;
      this.outputAnalyser.smoothingTimeConstant = 0.6;
      this.outputGainNode = this.outputAudioCtx.createGain();
      this.outputGainNode.gain.value = this.outputVolume;
      this.outputAnalyser.connect(this.outputGainNode);
      this.outputGainNode.connect(this.outputAudioCtx.destination);
    }
    if (this.outputAudioCtx.state === 'suspended') {
      this.outputAudioCtx.resume().catch(() => {});
    }
    return this.outputAudioCtx;
  }

  // Play incoming 24kHz raw PCM chunk from Gemini Live
  public queueAudioChunk(base64Pcm: string): void {
    try {
      const ctx = this.ensureOutputContext();
      const rawBytes = this.base64ToArrayBuffer(base64Pcm);
      const int16 = new Int16Array(rawBytes);

      if (int16.length === 0) return;

      // Create AudioBuffer: 1 channel, 24kHz
      const audioBuffer = ctx.createBuffer(1, int16.length, 24000);
      const channelData = audioBuffer.getChannelData(0);

      // Convert Int16 to Float32
      for (let i = 0; i < int16.length; i++) {
        channelData[i] = int16[i] / 32768.0;
      }

      // Schedule gapless playback
      const currentTime = ctx.currentTime;
      if (this.nextStartTime < currentTime) {
        this.nextStartTime = currentTime;
      }

      const sourceNode = ctx.createBufferSource();
      sourceNode.buffer = audioBuffer;

      if (this.outputAnalyser) {
        sourceNode.connect(this.outputAnalyser);
      } else {
        sourceNode.connect(ctx.destination);
      }

      sourceNode.start(this.nextStartTime);
      this.activeSourceNodes.push(sourceNode);

      if (!this.isPlaying) {
        this.isPlaying = true;
        this.onPlaybackStateChange?.(true);
      }

      sourceNode.onended = () => {
        const idx = this.activeSourceNodes.indexOf(sourceNode);
        if (idx !== -1) {
          this.activeSourceNodes.splice(idx, 1);
        }
        if (this.activeSourceNodes.length === 0) {
          this.isPlaying = false;
          this.onPlaybackStateChange?.(false);
          this.nextStartTime = 0;
        }
      };

      this.nextStartTime += audioBuffer.duration;
    } catch (e) {
      console.error('Error queuing response audio chunk:', e);
    }
  }

  // Handle interruption signal: cancel all playback immediately
  public interruptPlayback(): void {
    for (const source of this.activeSourceNodes) {
      try {
        source.stop();
        source.disconnect();
      } catch (e) {}
    }
    this.activeSourceNodes = [];
    this.nextStartTime = 0;
    if (this.isPlaying) {
      this.isPlaying = false;
      this.onPlaybackStateChange?.(false);
    }
  }

  // Continuous animation loop to measure levels for the UI
  private startLevelLoop(): void {
    const dataArray = new Uint8Array(32);

    const checkLevels = () => {
      // 1. Input Level
      if (this.isCapturing && this.inputAnalyser) {
        this.inputAnalyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        const avg = sum / dataArray.length;
        const normalized = Math.min(1, avg / 128);
        this.onInputLevel?.(normalized);
      } else {
        this.onInputLevel?.(0);
      }

      // 2. Output Level
      if (this.isPlaying && this.outputAnalyser) {
        this.outputAnalyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        const avg = sum / dataArray.length;
        const normalized = Math.min(1, avg / 128);
        this.onOutputLevel?.(normalized);
      } else {
        this.onOutputLevel?.(0);
      }

      this.animFrameId = requestAnimationFrame(checkLevels);
    };

    checkLevels();
  }

  public destroy(): void {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
    }
    this.stopCapture();
    this.interruptPlayback();
    if (this.outputAudioCtx && this.outputAudioCtx.state !== 'closed') {
      this.outputAudioCtx.close().catch(() => {});
      this.outputAudioCtx = null;
    }
  }

  // Helpers
  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  }

  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = window.atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }
}
