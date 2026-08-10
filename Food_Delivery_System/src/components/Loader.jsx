import React from 'react';
import { Utensils, Bike } from 'lucide-react';

export const Loader = ({ type = 'spinner', text = 'Dispatching gourmet order updates...' }) => {
  if (type === 'skeleton') {
    return (
      <div className="skeleton-grid" aria-busy="true" aria-label="Loading food orders">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="skeleton-card">
            <div className="skeleton-line skeleton-header"></div>
            <div className="skeleton-line skeleton-title"></div>
            <div className="skeleton-line skeleton-items"></div>
            <div className="skeleton-line skeleton-footer"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="loader-container" role="status" aria-live="polite">
      <div className="food-pulse-circle">
        <Bike className="food-pulse-icon animate-bounce-custom" size={30} />
      </div>
      <p className="loader-text">{text}</p>
    </div>
  );
};

export default Loader;
