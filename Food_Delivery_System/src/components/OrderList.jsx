import React, { useState, useMemo } from 'react';
import {
  Search,
  Bike,
  CheckCircle2,
  Clock,
  DollarSign,
  PlusCircle,
  RefreshCw,
  XCircle,
  ChefHat,
  ShoppingBag,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import OrderCard from './OrderCard';
import Loader from './Loader';

export const OrderList = ({
  orders = [],
  cuisines = [],
  restaurants = [],
  statuses = [],
  isLoading = false,
  onEdit,
  onDelete,
  onStatusChange,
  onOpenOrderModal,
  onResetDemoData
}) => {
  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRestaurant, setSelectedRestaurant] = useState('ALL');
  const [selectedCuisine, setSelectedCuisine] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  // Compute live KPIs
  const stats = useMemo(() => {
    const total = orders.length;
    const placed = orders.filter((o) => o.status === 'Placed').length;
    const preparing = orders.filter((o) => o.status === 'Preparing').length;
    const outForDelivery = orders.filter((o) => o.status === 'Out for Delivery').length;
    const delivered = orders.filter((o) => o.status === 'Delivered').length;
    const cancelled = orders.filter((o) => o.status === 'Cancelled').length;

    const activeDeliveries = placed + preparing + outForDelivery;

    const totalRevenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

    return {
      total,
      activeDeliveries,
      placed,
      preparing,
      outForDelivery,
      delivered,
      cancelled,
      totalRevenue: totalRevenue.toFixed(2)
    };
  }, [orders]);

  // Filter & search logic
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // 1. Search Query
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase().trim();
        const matchesName = (order.customerName || '').toLowerCase().includes(q);
        const matchesPhone = (order.customerPhone || '').toLowerCase().includes(q);
        const matchesAddress = (order.deliveryAddress || '').toLowerCase().includes(q);
        const matchesRest = (order.restaurantName || '').toLowerCase().includes(q);
        const matchesId = (order.customId || order.id || '').toLowerCase().includes(q);
        const matchesDishes = Array.isArray(order.items) &&
          order.items.some((i) => (i.name || '').toLowerCase().includes(q));

        if (!matchesName && !matchesPhone && !matchesAddress && !matchesRest && !matchesId && !matchesDishes) {
          return false;
        }
      }

      // 2. Restaurant
      if (selectedRestaurant !== 'ALL' && order.restaurantName !== selectedRestaurant) {
        return false;
      }

      // 3. Cuisine
      if (selectedCuisine !== 'ALL' && order.cuisine !== selectedCuisine) {
        return false;
      }

      // 4. Status
      if (selectedStatus !== 'ALL' && order.status !== selectedStatus) {
        return false;
      }

      return true;
    });
  }, [orders, searchTerm, selectedRestaurant, selectedCuisine, selectedStatus]);

  const clearAllFilters = () => {
    setSearchTerm('');
    setSelectedRestaurant('ALL');
    setSelectedCuisine('ALL');
    setSelectedStatus('ALL');
  };

  const isFiltered =
    searchTerm !== '' ||
    selectedRestaurant !== 'ALL' ||
    selectedCuisine !== 'ALL' ||
    selectedStatus !== 'ALL';

  return (
    <div className="order-list-section">
      {/* Live Revenue & Delivery KPI Dashboard */}
      <div className="stats-kpi-grid">
        <div className="stat-card stat-active-orders" onClick={() => setSelectedStatus('ALL')}>
          <div className="stat-icon-wrapper bg-orange-subtle text-orange">
            <Bike size={22} className="animate-bounce-custom" />
          </div>
          <div className="stat-content">
            <span className="stat-label">Active Deliveries</span>
            <span className="stat-number">{stats.activeDeliveries} Orders</span>
          </div>
        </div>

        <div className="stat-card stat-revenue">
          <div className="stat-icon-wrapper bg-emerald-subtle text-emerald">
            <DollarSign size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Gross Order Revenue</span>
            <span className="stat-number">${stats.totalRevenue}</span>
          </div>
        </div>

        <div className="stat-card stat-delivered">
          <div className="stat-icon-wrapper bg-sky-subtle text-sky">
            <CheckCircle2 size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Delivered Orders</span>
            <span className="stat-number">{stats.delivered} / {stats.total}</span>
          </div>
        </div>

        <div className="stat-card stat-restaurants">
          <div className="stat-icon-wrapper bg-amber-subtle text-amber">
            <ChefHat size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Partner Kitchens</span>
            <span className="stat-number">{restaurants.length} Restos</span>
          </div>
        </div>
      </div>

      {/* Control Bar: Search & Select Dropdowns */}
      <div className="directory-control-bar">
        {/* Search */}
        <div className="search-box-wrapper">
          <Search size={18} className="search-input-icon" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by customer, dish name, address, or order ID..."
            className="search-input-field"
            id="search-orders-input"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="search-clear-btn"
              aria-label="Clear search"
            >
              <XCircle size={16} />
            </button>
          )}
        </div>

        {/* Filters Group */}
        <div className="filter-dropdowns-group">
          {/* Restaurant Filter */}
          <div className="select-wrapper">
            <select
              value={selectedRestaurant}
              onChange={(e) => setSelectedRestaurant(e.target.value)}
              className="control-select"
              aria-label="Filter by restaurant"
            >
              <option value="ALL">All Restaurants</option>
              {restaurants.map((r) => (
                <option key={r.name} value={r.name}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          {/* Cuisine Filter */}
          <div className="select-wrapper">
            <select
              value={selectedCuisine}
              onChange={(e) => setSelectedCuisine(e.target.value)}
              className="control-select"
              aria-label="Filter by cuisine"
            >
              <option value="ALL">All Cuisines</option>
              {cuisines.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* New Food Order CTA Button */}
          <button
            type="button"
            onClick={onOpenOrderModal}
            className="btn btn-primary"
            id="btn-add-food-order-cta"
          >
            <PlusCircle size={18} />
            <span>Place Order</span>
          </button>
        </div>
      </div>

      {/* Status Filter Chips */}
      <div className="status-chips-container">
        <span className="filter-label">Order Pipeline:</span>
        <div className="chips-list">
          {['ALL', 'Placed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setSelectedStatus(st)}
              className={`chip-btn ${selectedStatus === st ? 'chip-active' : ''}`}
            >
              {st === 'ALL' ? 'All Orders' : st}
              <span className="chip-count">
                {st === 'ALL'
                  ? stats.total
                  : st === 'Placed'
                  ? stats.placed
                  : st === 'Preparing'
                  ? stats.preparing
                  : st === 'Out for Delivery'
                  ? stats.outForDelivery
                  : st === 'Delivered'
                  ? stats.delivered
                  : stats.cancelled}
              </span>
            </button>
          ))}
        </div>

        {isFiltered && (
          <button type="button" onClick={clearAllFilters} className="clear-filters-link">
            Clear all filters
          </button>
        )}
      </div>

      {/* Directory Header Row */}
      <div className="directory-header-row">
        <h2 className="directory-heading">
          Live Order Dispatching
          <span className="records-badge">{filteredOrders.length} Orders</span>
        </h2>
        {onResetDemoData && (
          <button
            type="button"
            onClick={onResetDemoData}
            className="btn-demo-reset"
            title="Reset database to demo food delivery orders"
          >
            <RefreshCw size={14} /> Reset Demo Data
          </button>
        )}
      </div>

      {/* Orders Grid or Skeleton Loader */}
      {isLoading ? (
        <Loader type="skeleton" />
      ) : filteredOrders.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon-circle">
            <ChefHat size={36} className="text-muted" />
          </div>
          <h3 className="empty-title">No Orders Found</h3>
          <p className="empty-description">
            {isFiltered
              ? 'No food delivery orders match your search and filter criteria.'
              : 'There are currently no active food orders in the delivery queue.'}
          </p>
          <div className="empty-actions-row">
            {isFiltered && (
              <button type="button" onClick={clearAllFilters} className="btn btn-secondary">
                Reset Filters
              </button>
            )}
            <button type="button" onClick={onOpenOrderModal} className="btn btn-primary">
              <PlusCircle size={17} />
              <span>Place First Order</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="orders-grid" id="orders-cards-container">
          {filteredOrders.map((order) => (
            <OrderCard
              key={order.id || order.customId}
              order={order}
              onEdit={onEdit}
              onDelete={onDelete}
              onStatusChange={onStatusChange}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderList;
