import React from 'react';
import { Film } from 'lucide-react';

export const Loader = ({ type = 'spinner', text = 'Loading cinema box office...' }) => {
  if (type === 'skeleton') {
    return (
      <div className="skeleton-grid" aria-busy="true" aria-label="Loading tickets">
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
      <div className="cinema-pulse-circle">
        <Film className="cinema-pulse-icon animate-spin-slow" size={28} />
      </div>
      <p className="loader-text">{text}</p>
    </div>
  );
};

export default Loader;
