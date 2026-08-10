import React, { useState, useEffect } from 'react';
import {
  Utensils,
  Plus,
  Minus,
  Trash2,
  MapPin,
  Phone,
  User,
  CreditCard,
  ChefHat,
  ShoppingBag,
  AlertCircle,
  CheckCircle2,
  X,
  Clock,
  Receipt
} from 'lucide-react';
import {
  RESTAURANT_CATALOG,
  CUISINES,
  PAYMENT_METHODS,
  STATUSES
} from '../services/api';

export const OrderForm = ({
  onSubmit,
  onCancel,
  initialData = null,
  isSubmitting = false
}) => {
  const isEditing = Boolean(initialData && (initialData.id || initialData.customId));

  // Form State
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    deliveryAddress: '',
    restaurantName: RESTAURANT_CATALOG[0].name,
    cuisine: RESTAURANT_CATALOG[0].cuisine,
    items: [
      { name: RESTAURANT_CATALOG[0].menu[0].name, quantity: 1, price: RESTAURANT_CATALOG[0].menu[0].price }
    ],
    deliveryFee: 4.99,
    paymentMethod: 'Credit Card',
    paymentStatus: 'Paid',
    deliveryNotes: '',
    estimatedDeliveryTime: '25-35 mins',
    status: 'Placed'
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        deliveryFee: Number(initialData.deliveryFee) || 4.99,
        items: initialData.items && initialData.items.length > 0 ? initialData.items : [
          { name: RESTAURANT_CATALOG[0].menu[0].name, quantity: 1, price: RESTAURANT_CATALOG[0].menu[0].price }
        ]
      });
    }
  }, [initialData]);

  // Current selected restaurant object
  const currentRestaurant =
    RESTAURANT_CATALOG.find((r) => r.name === formData.restaurantName) ||
    RESTAURANT_CATALOG[0];

  const handleRestaurantChange = (e) => {
    const rName = e.target.value;
    const found = RESTAURANT_CATALOG.find((r) => r.name === rName) || RESTAURANT_CATALOG[0];
    setFormData((prev) => ({
      ...prev,
      restaurantName: found.name,
      cuisine: found.cuisine,
      items: [{ name: found.menu[0].name, quantity: 1, price: found.menu[0].price }]
    }));
  };

  const handleTextChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  // Item modifications
  const handleAddItem = (dish) => {
    const existingIndex = formData.items.findIndex((i) => i.name === dish.name);
    if (existingIndex > -1) {
      const updated = [...formData.items];
      updated[existingIndex].quantity += 1;
      setFormData((prev) => ({ ...prev, items: updated }));
    } else {
      setFormData((prev) => ({
        ...prev,
        items: [...prev.items, { name: dish.name, quantity: 1, price: dish.price }]
      }));
    }
    if (errors.items) setErrors((prev) => ({ ...prev, items: null }));
  };

  const handleUpdateQty = (index, delta) => {
    const updated = [...formData.items];
    const newQty = updated[index].quantity + delta;
    if (newQty <= 0) {
      updated.splice(index, 1);
    } else {
      updated[index].quantity = newQty;
    }
    setFormData((prev) => ({ ...prev, items: updated }));
  };

  const handleRemoveItem = (index) => {
    const updated = [...formData.items];
    updated.splice(index, 1);
    setFormData((prev) => ({ ...prev, items: updated }));
  };

  // Live financial calculation
  const subtotal = formData.items.reduce(
    (sum, itm) => sum + Number(itm.price) * Number(itm.quantity),
    0
  );
  const tax = parseFloat((subtotal * 0.0825).toFixed(2));
  const totalAmount = parseFloat((subtotal + Number(formData.deliveryFee) + tax).toFixed(2));

  const validate = () => {
    const newErrors = {};

    if (!formData.customerName.trim()) {
      newErrors.customerName = 'Customer full name is required.';
    } else if (formData.customerName.trim().length < 3) {
      newErrors.customerName = 'Name must be at least 3 characters.';
    }

    if (!formData.customerPhone.trim()) {
      newErrors.customerPhone = 'Contact phone number is required.';
    }

    if (!formData.deliveryAddress.trim()) {
      newErrors.deliveryAddress = 'Delivery street address is required.';
    }

    if (!formData.items || formData.items.length === 0) {
      newErrors.items = 'Please add at least one dish to the order.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...formData,
      customerName: formData.customerName.trim(),
      customerPhone: formData.customerPhone.trim(),
      deliveryAddress: formData.deliveryAddress.trim(),
      deliveryNotes: formData.deliveryNotes.trim(),
      subtotal: parseFloat(subtotal.toFixed(2)),
      tax,
      totalAmount
    };

    onSubmit(payload);
  };

  return (
    <div className="order-form-wrapper">
      <div className="form-card-header">
        <div className="form-header-title">
          <ChefHat className="header-icon text-primary" size={24} />
          <div>
            <h2 className="form-title">
              {isEditing ? 'Modify Food Order' : 'Place Gourmet Delivery Order'}
            </h2>
            <p className="form-subtitle">
              {isEditing
                ? `Updating order ${initialData.customId || initialData.id} for ${initialData.customerName}`
                : 'Select restaurant dishes, specify delivery address, and dispatch order.'}
            </p>
          </div>
        </div>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-close-modal" aria-label="Close">
            <X size={20} />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="order-form" noValidate>
        {/* Section 1: Restaurant & Menu Selection */}
        <div className="form-section">
          <div className="section-title-row">
            <ChefHat size={16} className="section-icon" />
            <span className="section-title">1. Select Restaurant & Dishes</span>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="restaurantName" className="form-label required">
                Restaurant
              </label>
              <select
                id="restaurantName"
                name="restaurantName"
                value={formData.restaurantName}
                onChange={handleRestaurantChange}
                className="form-select"
              >
                {RESTAURANT_CATALOG.map((r) => (
                  <option key={r.name} value={r.name}>
                    {r.name} ({r.cuisine})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="cuisine" className="form-label">
                Cuisine Type
              </label>
              <input
                type="text"
                id="cuisine"
                name="cuisine"
                value={formData.cuisine}
                readOnly
                className="form-input bg-readonly"
              />
            </div>
          </div>

          {/* Restaurant Menu Catalog Quick-Add Pills */}
          <div className="menu-quick-add-box">
            <span className="menu-picker-label">Click to add from {currentRestaurant.name} menu:</span>
            <div className="menu-dishes-chips">
              {currentRestaurant.menu.map((dish) => (
                <button
                  key={dish.name}
                  type="button"
                  onClick={() => handleAddItem(dish)}
                  className="dish-chip-btn"
                >
                  <Plus size={13} />
                  <span>{dish.name}</span>
                  <strong className="dish-price-tag">${dish.price.toFixed(2)}</strong>
                </button>
              ))}
            </div>
          </div>

          {/* Cart / Ordered Items Table */}
          <div className="cart-items-table">
            <div className="cart-header">
              <ShoppingBag size={15} />
              <span>Current Order Items ({formData.items.length})</span>
            </div>

            {formData.items.length === 0 ? (
              <div className="empty-cart-msg">No dishes added yet. Click a dish above!</div>
            ) : (
              <div className="cart-items-list">
                {formData.items.map((item, idx) => (
                  <div key={idx} className="cart-item-row">
                    <span className="cart-item-name">{item.name}</span>
                    <span className="cart-item-unit-price">${item.price.toFixed(2)} each</span>
                    <div className="cart-qty-controls">
                      <button
                        type="button"
                        onClick={() => handleUpdateQty(idx, -1)}
                        className="qty-btn"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="qty-count">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => handleUpdateQty(idx, 1)}
                        className="qty-btn"
                        aria-label="Increase quantity"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <span className="cart-item-total">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      className="cart-delete-btn"
                      aria-label="Remove item"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {errors.items && (
              <span className="error-text">
                <AlertCircle size={12} /> {errors.items}
              </span>
            )}
          </div>
        </div>

        {/* Section 2: Customer & Delivery Details */}
        <div className="form-section">
          <div className="section-title-row">
            <MapPin size={16} className="section-icon" />
            <span className="section-title">2. Customer & Delivery Destination</span>
          </div>

          <div className="form-grid">
            {/* Customer Name */}
            <div className="form-group">
              <label htmlFor="customerName" className="form-label required">
                Customer Full Name
              </label>
              <div className="input-with-icon">
                <User size={16} className="input-icon" />
                <input
                  type="text"
                  id="customerName"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleTextChange}
                  placeholder="e.g. Marcus Vance"
                  className={`form-input ${errors.customerName ? 'input-error' : ''}`}
                />
              </div>
              {errors.customerName && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.customerName}
                </span>
              )}
            </div>

            {/* Customer Phone */}
            <div className="form-group">
              <label htmlFor="customerPhone" className="form-label required">
                Contact Phone Number
              </label>
              <div className="input-with-icon">
                <Phone size={16} className="input-icon" />
                <input
                  type="tel"
                  id="customerPhone"
                  name="customerPhone"
                  value={formData.customerPhone}
                  onChange={handleTextChange}
                  placeholder="e.g. +1 (555) 234-5678"
                  className={`form-input ${errors.customerPhone ? 'input-error' : ''}`}
                />
              </div>
              {errors.customerPhone && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.customerPhone}
                </span>
              )}
            </div>

            {/* Delivery Address */}
            <div className="form-group full-width">
              <label htmlFor="deliveryAddress" className="form-label required">
                Delivery Street Address & Unit
              </label>
              <div className="input-with-icon">
                <MapPin size={16} className="input-icon" />
                <input
                  type="text"
                  id="deliveryAddress"
                  name="deliveryAddress"
                  value={formData.deliveryAddress}
                  onChange={handleTextChange}
                  placeholder="e.g. 742 Evergreen Terrace, Apt 4B, San Francisco, CA"
                  className={`form-input ${errors.deliveryAddress ? 'input-error' : ''}`}
                />
              </div>
              {errors.deliveryAddress && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.deliveryAddress}
                </span>
              )}
            </div>

            {/* Delivery Notes */}
            <div className="form-group full-width">
              <label htmlFor="deliveryNotes" className="form-label">
                Driver & Kitchen Instructions (Optional)
              </label>
              <textarea
                id="deliveryNotes"
                name="deliveryNotes"
                rows={2}
                value={formData.deliveryNotes}
                onChange={handleTextChange}
                placeholder="e.g. Ring doorbell #4B, leave on porch table, no utensils needed."
                className="form-textarea"
              ></textarea>
            </div>
          </div>
        </div>

        {/* Section 3: Payment & Bill Summary */}
        <div className="form-section">
          <div className="section-title-row">
            <CreditCard size={16} className="section-icon" />
            <span className="section-title">3. Payment & Pricing Breakdown</span>
          </div>

          <div className="form-grid">
            {/* Payment Method */}
            <div className="form-group">
              <label htmlFor="paymentMethod" className="form-label required">
                Payment Method
              </label>
              <select
                id="paymentMethod"
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleTextChange}
                className="form-select"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>

            {/* ETA */}
            <div className="form-group">
              <label htmlFor="estimatedDeliveryTime" className="form-label">
                Estimated Delivery Window
              </label>
              <div className="input-with-icon">
                <Clock size={16} className="input-icon" />
                <input
                  type="text"
                  id="estimatedDeliveryTime"
                  name="estimatedDeliveryTime"
                  value={formData.estimatedDeliveryTime}
                  onChange={handleTextChange}
                  placeholder="e.g. 25-35 mins"
                  className="form-input"
                />
              </div>
            </div>
          </div>

          {/* Live Order Summary Box */}
          <div className="form-bill-summary">
            <div className="bill-line">
              <span>Dishes Subtotal:</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="bill-line">
              <span>Standard Delivery Fee:</span>
              <span>${Number(formData.deliveryFee).toFixed(2)}</span>
            </div>
            <div className="bill-line">
              <span>Estimated Tax (8.25%):</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="bill-line bill-total-line">
              <span>Grand Total Due:</span>
              <span className="bill-total-highlight">${totalAmount.toFixed(2)}</span>
            </div>
          </div>

          {/* Status switcher if editing */}
          {isEditing && (
            <div className="flags-row">
              <div className="form-group inline-status-group">
                <label htmlFor="status" className="form-label">
                  Order Status:
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleTextChange}
                  className="form-select inline-select"
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Form Actions Footer */}
        <div className="form-actions-bar">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="btn btn-secondary"
              disabled={isSubmitting}
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
            id="submit-food-order-btn"
          >
            {isSubmitting ? (
              <>
                <span className="btn-spinner"></span>
                <span>Dispatching Order...</span>
              </>
            ) : isEditing ? (
              <>
                <CheckCircle2 size={18} />
                <span>Update Food Order</span>
              </>
            ) : (
              <>
                <ChefHat size={18} />
                <span>Place Order (${totalAmount.toFixed(2)})</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default OrderForm;
