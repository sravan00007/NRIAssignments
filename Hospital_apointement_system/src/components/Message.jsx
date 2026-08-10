import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export const Message = ({ type = 'info', text, onClose }) => {
  if (!text) return null;

  const iconMap = {
    success: <CheckCircle2 size={20} className="msg-icon msg-icon-success" />,
    error: <AlertCircle size={20} className="msg-icon msg-icon-error" />,
    warning: <AlertTriangle size={20} className="msg-icon msg-icon-warning" />,
    info: <Info size={20} className="msg-icon msg-icon-info" />
  };

  return (
    <div className={`message-banner message-${type}`} role="alert" aria-live="assertive">
      <div className="message-content">
        {iconMap[type] || iconMap.info}
        <span className="message-text">{text}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="message-close-btn"
          aria-label="Dismiss message"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
};

export default Message;
