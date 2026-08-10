import React, { useState, useEffect, useCallback } from 'react';
import {
  Utensils,
  Bike,
  Plus,
  ShoppingBag,
  ChefHat
} from 'lucide-react';
import api from './services/api';
import OrderList from './components/OrderList';
import OrderForm from './components/OrderForm';
import Message from './components/Message';
import './App.css';

export function App() {
  // Master state
  const [orders, setOrders] = useState([]);
  const [cuisines, setCuisines] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);

  // Toast notification state
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, text, duration = 4000) => {
    setToast({ type, text });
    if (duration > 0) {
      setTimeout(() => {
        setToast((current) => (current && current.text === text ? null : current));
      }, duration);
    }
  }, []);

  // Fetch initial data
  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [cuiRes, restRes, statRes, ordersRes] = await Promise.all([
        api.getCuisines(),
        api.getRestaurants(),
        api.getStatuses(),
        api.getOrders()
      ]);
      setCuisines(cuiRes.data || []);
      setRestaurants(restRes.data || []);
      setStatuses(statRes.data || []);
      setOrders(ordersRes.data || []);
    } catch (err) {
      console.error('Failed to load food orders:', err);
      showToast('error', 'Failed to connect to orders API. Please refresh.');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Open modal for new order
  const handleOpenNewOrder = () => {
    setEditingOrder(null);
    setIsModalOpen(true);
  };

  // Open modal for editing order
  const handleEditOrder = (order) => {
    setEditingOrder(order);
    setIsModalOpen(true);
  };

  // Close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingOrder(null);
  };

  // Form submit handler (Create / Update)
  const handleFormSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      const orderId = editingOrder?.customId || editingOrder?.id;

      if (orderId) {
        // Update
        const res = await api.updateOrder(orderId, formData);
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId || o.customId === orderId ? res.data : o))
        );
        showToast('success', `Order ${orderId} for ${res.data.customerName} updated!`);
      } else {
        // Create
        const res = await api.createOrder(formData);
        setOrders((prev) => [res.data, ...prev]);
        showToast('success', `Order ${res.data.customId || res.data.id} placed successfully! 🍕`);
      }
      handleCloseModal();
    } catch (err) {
      console.error('Order submission failed:', err);
      showToast('error', err.message || 'An error occurred while placing the order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Status change handler
  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await api.updateOrderStatus(id, newStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === id || o.customId === id ? res.data : o))
      );
      showToast('info', `Order ${id} is now "${newStatus}".`);
    } catch (err) {
      console.error('Status update failed:', err);
      showToast('error', 'Failed to update order delivery status.');
    }
  };

  // Delete order handler
  const handleDeleteOrder = async (id) => {
    const target = orders.find((o) => o.id === id || o.customId === id);
    const label = target ? `${target.customerName} (${id})` : id;

    if (window.confirm(`Are you sure you want to cancel and delete order for ${label}?`)) {
      try {
        await api.deleteOrder(id);
        setOrders((prev) => prev.filter((o) => o.id !== id && o.customId !== id));
        showToast('warning', `Order ${id} was cancelled & deleted.`);
      } catch (err) {
        console.error('Delete failed:', err);
        showToast('error', 'Failed to cancel order.');
      }
    }
  };

  // Reset demo data
  const handleResetDemoData = async () => {
    if (window.confirm('Reset all food delivery orders back to demo catalogue?')) {
      try {
        setIsLoading(true);
        const res = await api.resetToDefault();
        setOrders(res.data);
        showToast('info', 'Database reset to initial demo gourmet orders.');
      } catch (err) {
        showToast('error', 'Failed to reset demo data.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="app-container">
      {/* Top Header Navigation */}
      <header className="app-header">
        <div className="header-inner">
          <div className="brand-section">
            <div className="brand-logo-icon">
              <Bike size={24} className="animate-bounce-custom" />
            </div>
            <div>
              <h1 className="brand-title">
                Crave<span>Dash</span>
              </h1>
              <p className="brand-tagline">Gourmet Food Delivery & Live Order Dispatch</p>
            </div>
          </div>

          <div className="header-right-actions">
            <div className="system-status-indicator">
              <span className="pulse-dot"></span>
              <span>Dispatch Engine Live</span>
            </div>

            <button
              type="button"
              onClick={handleOpenNewOrder}
              className="btn btn-primary"
              id="header-place-order-btn"
            >
              <Plus size={18} />
              <span>Place Order</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="app-main">
        <OrderList
          orders={orders}
          cuisines={cuisines}
          restaurants={restaurants}
          statuses={statuses}
          isLoading={isLoading}
          onEdit={handleEditOrder}
          onDelete={handleDeleteOrder}
          onStatusChange={handleStatusChange}
          onOpenOrderModal={handleOpenNewOrder}
          onResetDemoData={handleResetDemoData}
        />
      </main>

      {/* Modal Dialog for Create/Edit Order */}
      {isModalOpen && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseModal();
          }}
        >
          <div className="modal-dialog-container">
            <OrderForm
              initialData={editingOrder}
              onSubmit={handleFormSubmit}
              onCancel={handleCloseModal}
              isSubmitting={isSubmitting}
            />
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toast && (
        <div className="toast-fixed-container">
          <Message
            type={toast.type}
            text={toast.text}
            onClose={() => setToast(null)}
          />
        </div>
      )}
    </div>
  );
}

export default App;
