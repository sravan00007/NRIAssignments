import React from 'react';
import { Utensils } from 'lucide-react';

export const Loader = ({ type = 'spinner', text = 'Loading reservations...' }) => {
  if (type === 'skeleton') {
    return (
      <div className="skeleton-grid" aria-busy="true" aria-label="Loading table reservations">
        {[1, 2, 3].map((item) => (
          <div key={item} className="skeleton-card">
            <div className="skeleton-line skeleton-header"></div>
            <div className="skeleton-line skeleton-title"></div>
            <div className="skeleton-line skeleton-text"></div>
            <div className="skeleton-line skeleton-footer"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="loader-container" role="status" aria-live="polite">
      <div className="dining-pulse-circle">
        <Utensils className="dining-pulse-icon animate-pulse" size={28} />
      </div>
      <p className="loader-text">{text}</p>
    </div>
  );
};

export default Loader;
