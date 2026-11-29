import React from 'react';
import { Music, Search, Play, MessageSquare, Globe, CloudSun, Sparkles } from 'lucide-react';

interface QuickActionsProps {
  onSelectAction: (prompt: string) => void;
  disabled?: boolean;
}

export const QuickActions: React.FC<QuickActionsProps> = ({ onSelectAction, disabled }) => {
  const actions = [
    {
      label: 'Relaxing Music',
      icon: Music,
      prompt: 'Play relaxing music on Spotify',
      color: 'hover:border-emerald-500/50 hover:bg-emerald-500/10 text-emerald-400',
    },
    {
      label: 'Latest AI News',
      icon: Search,
      prompt: 'Search the internet for the biggest AI news today and summarize it',
      color: 'hover:border-sky-500/50 hover:bg-sky-500/10 text-sky-400',
    },
    {
      label: 'YouTube Hits',
      icon: Play,
      prompt: 'Search YouTube for trending songs',
      color: 'hover:border-red-500/50 hover:bg-red-500/10 text-red-400',
    },
    {
      label: 'WhatsApp Message',
      icon: MessageSquare,
      prompt: 'Send a WhatsApp message to Rahul saying I will reach in 10 minutes',
      color: 'hover:border-emerald-500/50 hover:bg-emerald-500/10 text-emerald-400',
    },
    {
      label: 'Open Gmail',
      icon: Globe,
      prompt: 'Open Gmail',
      color: 'hover:border-amber-500/50 hover:bg-amber-500/10 text-amber-400',
    },
    {
      label: 'Weather',
      icon: CloudSun,
      prompt: 'What is the weather today?',
      color: 'hover:border-cyan-500/50 hover:bg-cyan-500/10 text-cyan-400',
    },
    {
      label: 'Tell a Joke',
      icon: Sparkles,
      prompt: 'Tell me a witty joke',
      color: 'hover:border-purple-500/50 hover:bg-purple-500/10 text-purple-400',
    },
  ];

  return (
    <div className="w-full overflow-x-auto py-2 px-4 no-scrollbar">
      <div className="flex items-center gap-2 max-w-4xl mx-auto justify-start sm:justify-center">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.label}
              disabled={disabled}
              onClick={() => onSelectAction(act.prompt)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-900/60 border border-slate-800 backdrop-blur-md text-slate-300 transition-all duration-200 shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${act.color}`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{act.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
