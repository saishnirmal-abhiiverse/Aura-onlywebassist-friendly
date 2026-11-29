import React, { useEffect, useState } from 'react';
import { AuraAction } from '../types/aura';
import { MessageSquare, Send, X, Edit3, ShieldAlert } from 'lucide-react';
import { auraService } from '../services/auraService';

interface ActionConfirmationModalProps {
  action: AuraAction | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmed: (action: AuraAction) => void;
}

export const ActionConfirmationModal: React.FC<ActionConfirmationModalProps> = ({
  action,
  isOpen,
  onClose,
  onConfirmed,
}) => {
  const [messageText, setMessageText] = useState(action?.payload.message || '');
  const [recipient, setRecipient] = useState(action?.payload.recipient || '');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (action) {
      setMessageText(action.payload.message || '');
      setRecipient(action.payload.recipient || '');
      setIsEditing(false);
    }
  }, [action, isOpen]);

  if (!isOpen || !action) return null;

  const handleSend = () => {
    // Update payload with any edited values
    const updatedAction: AuraAction = {
      ...action,
      status: 'executed',
      payload: {
        ...action.payload,
        recipient,
        message: messageText,
      },
    };

    // Reconstruct URL if edited
    const phone = updatedAction.payload.phone ? updatedAction.payload.phone.replace(/[^0-9]/g, '') : '';
    updatedAction.executedUrl = phone
      ? `https://web.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(messageText)}`
      : `https://web.whatsapp.com/send?text=${encodeURIComponent(`To ${recipient}: ${messageText}`)}`;

    auraService.executeSafeAction(updatedAction);
    onConfirmed(updatedAction);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 text-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-slate-100">Confirm WhatsApp Message</h3>
              <p className="text-xs text-slate-400">Review before dispatching via WhatsApp</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 space-y-3">
          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1">Recipient</label>
            {isEditing ? (
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            ) : (
              <div className="px-3 py-2 bg-slate-950/60 rounded-lg text-sm font-medium text-slate-200 border border-slate-800/80">
                {recipient} {action.payload.phone ? `(${action.payload.phone})` : ''}
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-slate-400">Message Content</label>
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                <Edit3 className="w-3 h-3" />
                <span>{isEditing ? 'Done' : 'Edit'}</span>
              </button>
            </div>
            {isEditing ? (
              <textarea
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            ) : (
              <div className="px-3 py-2.5 bg-slate-950/60 rounded-lg text-sm text-slate-200 border border-slate-800/80 italic font-mono">
                "{messageText}"
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 p-2.5 bg-slate-950/40 border border-slate-800/60 rounded-lg text-xs text-slate-400">
            <ShieldAlert className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Opens WhatsApp Web or app with pre-filled message for you to dispatch.</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-slate-200 rounded-xl hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            className="flex items-center gap-2 px-5 py-2 text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-all shadow-lg shadow-emerald-600/30"
          >
            <Send className="w-4 h-4" />
            <span>Send Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};
