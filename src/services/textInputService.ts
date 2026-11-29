export interface TextInputValidation {
  isValid: boolean;
  cleaned: string;
}

export const textInputService = {
  cleanInput(raw: string): string {
    return raw.replace(/\r\n/g, '\n').trim();
  },

  validate(raw: string): TextInputValidation {
    const cleaned = this.cleanInput(raw);
    return {
      isValid: cleaned.length > 0,
      cleaned,
    };
  },

  shouldSubmitOnKeyDown(event: {
    key: string;
    shiftKey: boolean;
    ctrlKey?: boolean;
    metaKey?: boolean;
    nativeEvent?: { isComposing?: boolean };
  }): boolean {
    if (event.nativeEvent?.isComposing) return false;
    if (event.key === 'Enter' && !event.shiftKey) {
      return true;
    }
    return false;
  },
};
