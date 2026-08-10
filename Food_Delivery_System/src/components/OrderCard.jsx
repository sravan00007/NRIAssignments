import React from 'react';
import {
  Utensils,
  Bike,
  Clock,
  MapPin,
  Phone,
  User,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Edit2,
  Trash2,
  Sparkles,
  ShoppingBag,
  ChefHat,
  ChevronRight,
  Receipt
} from 'lucide-react';

const STATUS_STEPS = ['Placed', 'Preparing', 'Out for Delivery', 'Delivered'];

export const OrderCard = ({ order, onEdit, onDelete, onStatusChange }) => {
  const {
    id,
    customId,
    customerName,
    customerPhone,
    deliveryAddress,
    restaurantName,
    cuisine,
    items = [],
    subtotal = 0,
    deliveryFee = 4.99,
    tax = 0,
    totalAmount = 0,
    paymentMethod = 'Credit Card',
    paymentStatus = 'Paid',
    deliveryNotes = '',
    estimatedDeliveryTime = '25-35 mins',
    status = 'Placed'
  } = order;

  const displayId = customId || id;
  const isCancelled = status === 'Cancelled';
  const currentStepIndex = STATUS_STEPS.indexOf(status);

  // Cuisine styling colors
  const getCuisineColor = (c) => {
    switch (c) {
      case 'Italian': return { bg: '#fff1f2', text: '#e11d48' };
      case 'Japanese': return { bg: '#fdf4ff', text: '#c026d3' };
      case 'Mexican': return { bg: '#fffbeb', text: '#d97706' };
      case 'American': return { bg: '#eff6ff', text: '#2563eb' };
      case 'Asian Fusion': return { bg: '#ecfdf5', text: '#059669' };
      case 'Healthy & Bowls': return { bg: '#f0fdf4', text: '#16a34a' };
      default: return { bg: '#f8fafc', text: '#475569' };
    }
  };

  const cuisineStyle = getCuisineColor(cuisine);

  return (
    <div className={`order-card status-border-${status.toLowerCase().replace(/\s+/g, '-')}`}>
      {/* Top Bar: Restaurant, ID & Cuisine Badge */}
      <div className="order-card-header">
        <div className="restaurant-title-box">
          <div className="restaurant-avatar">
            <ChefHat size={20} className="text-primary" />
          </div>
          <div>
            <h3 className="restaurant-name">{restaurantName}</h3>
            <div className="order-sub-meta">
              <span className="order-id-tag">{displayId}</span>
              <span className="meta-dot">•</span>
              <span
                className="cuisine-pill"
                style={{ backgroundColor: cuisineStyle.bg, color: cuisineStyle.text }}
              >
                {cuisine}
              </span>
            </div>
          </div>
        </div>

        <div className="delivery-eta-badge">
          <Clock size={13} />
          <span>{estimatedDeliveryTime}</span>
        </div>
      </div>

      {/* Delivery Progress Timeline Stepper */}
      {!isCancelled ? (
        <div className="delivery-stepper-container">
          <div className="stepper-track">
            {STATUS_STEPS.map((step, idx) => {
              const isCompleted = currentStepIndex >= idx;
              const isCurrent = currentStepIndex === idx;

              return (
                <div
                  key={step}
                  className={`step-item ${isCompleted ? 'step-completed' : ''} ${isCurrent ? 'step-active' : ''}`}
                >
                  <div className="step-node">
                    {isCompleted ? <CheckCircle2 size={12} /> : idx + 1}
                  </div>
                  <span className="step-label">{step}</span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="cancelled-banner">
          <AlertCircle size={15} />
          <span>Order Cancelled</span>
        </div>
      )}

      {/* Ordered Food Items List */}
      <div className="order-items-box">
        <div className="items-header">
          <span className="items-title">
            <ShoppingBag size={14} /> Ordered Dishes ({items.length})
          </span>
          <span className="payment-pill payment-{paymentStatus.toLowerCase()}">
            {paymentMethod} • {paymentStatus}
          </span>
        </div>
        <ul className="items-list">
          {items.map((item, index) => (
            <li key={index} className="item-row">
              <div className="item-info">
                <span className="item-qty">{item.quantity}x</span>
                <span className="item-name">{item.name}</span>
              </div>
              <span className="item-price">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>

        {/* Financial Breakdown */}
        <div className="order-price-summary">
          <div className="price-line">
            <span>Subtotal:</span>
            <span>${Number(subtotal).toFixed(2)}</span>
          </div>
          <div className="price-line">
            <span>Delivery + Tax:</span>
            <span>${(Number(deliveryFee) + Number(tax)).toFixed(2)}</span>
          </div>
          <div className="price-line line-total">
            <span>Total Bill:</span>
            <span className="total-amount-highlight">${Number(totalAmount).toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Customer & Delivery Destination Details */}
      <div className="customer-destination-box">
        <div className="customer-info-row">
          <div className="customer-identity">
            <User size={14} className="dest-icon" />
            <span className="customer-name">{customerName}</span>
          </div>
          <div className="customer-phone">
            <Phone size={13} className="dest-icon" />
            <span>{customerPhone}</span>
          </div>
        </div>

        <div className="delivery-address-row">
          <MapPin size={14} className="dest-icon map-icon" />
          <span className="address-text">{deliveryAddress}</span>
        </div>

        {deliveryNotes && (
          <div className="delivery-notes-tag">
            <strong>Note:</strong> {deliveryNotes}
          </div>
        )}
      </div>

      {/* Card Actions Footer */}
      <div className="order-card-footer">
        <div className="status-updater-wrapper">
          <label htmlFor={`order-status-${displayId}`} className="sr-only">Delivery Status</label>
          <select
            id={`order-status-${displayId}`}
            value={status}
            onChange={(e) => onStatusChange(displayId, e.target.value)}
            className="status-select-control"
          >
            <option value="Placed">Placed</option>
            <option value="Preparing">Preparing</option>
            <option value="Out for Delivery">Out for Delivery</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="order-btn-actions">
          <button
            type="button"
            className="btn-order-action btn-order-edit"
            onClick={() => onEdit(order)}
            title="Edit Order"
            aria-label="Edit Order"
          >
            <Edit2 size={14} />
            <span>Edit</span>
          </button>
          <button
            type="button"
            className="btn-order-action btn-order-delete"
            onClick={() => onDelete(displayId)}
            title="Cancel & Delete Order"
            aria-label="Delete Order"
          >
            <Trash2 size={14} />
            <span>Cancel</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderCard;
