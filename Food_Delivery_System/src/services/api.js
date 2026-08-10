/**
 * CraveDash - Food Delivery REST API Client with Offline LocalStorage Fallback
 */

const API_BASE_URL = 'http://localhost:5006/api/orders';
const STORAGE_KEY = 'cravedash_food_orders_v1';

export const CUISINES = [
  'Italian',
  'Japanese',
  'Mexican',
  'American',
  'Asian Fusion',
  'Healthy & Bowls'
];

export const STATUSES = [
  'Placed',
  'Preparing',
  'Out for Delivery',
  'Delivered',
  'Cancelled'
];

export const PAYMENT_METHODS = [
  'Credit Card',
  'Apple Pay',
  'Cash on Delivery',
  'UPI'
];

export const PAYMENT_STATUSES = ['Paid', 'Pending', 'Refunded'];

// Pre-configured Restaurant Catalog with Dishes Menu
export const RESTAURANT_CATALOG = [
  {
    name: 'Truffle & Co. Italian Bistro',
    cuisine: 'Italian',
    menu: [
      { name: 'Wood-Fired Truffle & Wild Mushroom Pizza', price: 26.50 },
      { name: 'Housemade Pappardelle Bolognese', price: 22.00 },
      { name: 'Burrata Caprese with Aged Balsamic', price: 14.00 },
      { name: 'Classic Tiramisu al Mascarpone', price: 9.00 }
    ]
  },
  {
    name: 'Tokyo Sushi House',
    cuisine: 'Japanese',
    menu: [
      { name: 'Omakase Nigiri Deluxe (10 pcs)', price: 34.00 },
      { name: 'Dragon Roll with Eel & Avocado', price: 18.50 },
      { name: 'Spicy Salmon Crunch Roll', price: 15.00 },
      { name: 'Spicy Edamame with Sea Salt', price: 7.50 }
    ]
  },
  {
    name: 'Le Burger Gourmet',
    cuisine: 'American',
    menu: [
      { name: 'Smoked Angus Truffle Bacon Burger', price: 19.50 },
      { name: 'Crispy Buttermilk Fried Chicken Burger', price: 17.00 },
      { name: 'Parmesan Truffle Fries', price: 8.50 },
      { name: 'Salted Caramel Milkshake', price: 7.00 }
    ]
  },
  {
    name: 'Taco Fiesta Cantina',
    cuisine: 'Mexican',
    menu: [
      { name: 'Birria QuesaTacos Trio with Consomme', price: 16.50 },
      { name: 'Carne Asada Loaded Nachos', price: 15.00 },
      { name: 'Baja Crispy Fish Tacos (3 pcs)', price: 15.50 },
      { name: 'Fresh Guacamole & Tortilla Chips', price: 9.50 }
    ]
  },
  {
    name: 'Dragon Wok Asian Fusion',
    cuisine: 'Asian Fusion',
    menu: [
      { name: 'Crispy Honey Walnut Prawns', price: 21.00 },
      { name: 'Mongolian Glazed Beef with Scallions', price: 19.50 },
      { name: 'Pad Thai Noodles with Chicken & Tofu', price: 16.50 },
      { name: 'Steamed Pork & Ginger Xiao Long Bao (6 pcs)', price: 11.00 }
    ]
  },
  {
    name: 'Verde Superfood Bowls',
    cuisine: 'Healthy & Bowls',
    menu: [
      { name: 'Organic Dragonfruit Acai Power Bowl', price: 14.50 },
      { name: 'Wild Salmon Quinoa Grain Bowl', price: 18.00 },
      { name: 'Avocado Green Goddess Crunch Bowl', price: 15.50 },
      { name: 'Cold-Pressed Green Detox Juice', price: 8.50 }
    ]
  }
];

export const INITIAL_ORDERS = [
  {
    id: 'ORD-1001',
    customId: 'ORD-1001',
    customerName: 'Marcus Vance',
    customerPhone: '+1 (555) 234-5678',
    deliveryAddress: '742 Evergreen Terrace, Apt 4B, San Francisco, CA',
    restaurantName: 'Truffle & Co. Italian Bistro',
    cuisine: 'Italian',
    items: [
      { name: 'Wood-Fired Truffle & Wild Mushroom Pizza', quantity: 1, price: 26.50 },
      { name: 'Housemade Pappardelle Bolognese', quantity: 1, price: 22.00 },
      { name: 'Classic Tiramisu al Mascarpone', quantity: 2, price: 9.00 }
    ],
    subtotal: 66.50,
    deliveryFee: 4.99,
    tax: 5.49,
    totalAmount: 76.98,
    paymentMethod: 'Credit Card',
    paymentStatus: 'Paid',
    deliveryNotes: 'Please ring bell 4B and leave on porch table.',
    estimatedDeliveryTime: '25-35 mins',
    status: 'Out for Delivery'
  },
  {
    id: 'ORD-1002',
    customId: 'ORD-1002',
    customerName: 'Elena Rostova',
    customerPhone: '+1 (555) 876-5432',
    deliveryAddress: '1200 Market Street, Suite 1800, San Francisco, CA',
    restaurantName: 'Tokyo Sushi House',
    cuisine: 'Japanese',
    items: [
      { name: 'Omakase Nigiri Deluxe (10 pcs)', quantity: 2, price: 34.00 },
      { name: 'Dragon Roll with Eel & Avocado', quantity: 1, price: 18.50 },
      { name: 'Spicy Edamame with Sea Salt', quantity: 1, price: 7.50 }
    ],
    subtotal: 94.00,
    deliveryFee: 4.99,
    tax: 7.76,
    totalAmount: 106.75,
    paymentMethod: 'Apple Pay',
    paymentStatus: 'Paid',
    deliveryNotes: 'Reception desk drop-off during office hours.',
    estimatedDeliveryTime: '30-40 mins',
    status: 'Preparing'
  },
  {
    id: 'ORD-1003',
    customId: 'ORD-1003',
    customerName: 'Devon Miller',
    customerPhone: '+1 (555) 345-9876',
    deliveryAddress: '350 Mission St, 12th Floor, San Francisco, CA',
    restaurantName: 'Le Burger Gourmet',
    cuisine: 'American',
    items: [
      { name: 'Smoked Angus Truffle Bacon Burger', quantity: 2, price: 19.50 },
      { name: 'Parmesan Truffle Fries', quantity: 2, price: 8.50 },
      { name: 'Salted Caramel Milkshake', quantity: 2, price: 7.00 }
    ],
    subtotal: 70.00,
    deliveryFee: 3.99,
    tax: 5.78,
    totalAmount: 79.77,
    paymentMethod: 'Credit Card',
    paymentStatus: 'Paid',
    deliveryNotes: 'Call upon arrival at main lobby entrance.',
    estimatedDeliveryTime: '20-30 mins',
    status: 'Placed'
  },
  {
    id: 'ORD-1004',
    customId: 'ORD-1004',
    customerName: 'Sofia Ramirez',
    customerPhone: '+1 (555) 654-3210',
    deliveryAddress: '880 Valencia Street, San Francisco, CA',
    restaurantName: 'Taco Fiesta Cantina',
    cuisine: 'Mexican',
    items: [
      { name: 'Birria QuesaTacos Trio with Consomme', quantity: 2, price: 16.50 },
      { name: 'Carne Asada Loaded Nachos', quantity: 1, price: 15.00 },
      { name: 'Fresh Guacamole & Tortilla Chips', quantity: 1, price: 9.50 }
    ],
    subtotal: 57.50,
    deliveryFee: 4.99,
    tax: 4.74,
    totalAmount: 67.23,
    paymentMethod: 'Cash on Delivery',
    paymentStatus: 'Pending',
    deliveryNotes: 'Side gate is unlocked. Hand delivery requested.',
    estimatedDeliveryTime: 'Completed',
    status: 'Delivered'
  },
  {
    id: 'ORD-1005',
    customId: 'ORD-1005',
    customerName: 'Liam Chen',
    customerPhone: '+1 (555) 432-1098',
    deliveryAddress: '550 Montgomery St, San Francisco, CA',
    restaurantName: 'Verde Superfood Bowls',
    cuisine: 'Healthy & Bowls',
    items: [
      { name: 'Organic Dragonfruit Acai Power Bowl', quantity: 1, price: 14.50 },
      { name: 'Wild Salmon Quinoa Grain Bowl', quantity: 1, price: 18.00 },
      { name: 'Cold-Pressed Green Detox Juice', quantity: 1, price: 8.50 }
    ],
    subtotal: 41.00,
    deliveryFee: 3.99,
    tax: 3.38,
    totalAmount: 48.37,
    paymentMethod: 'Credit Card',
    paymentStatus: 'Paid',
    deliveryNotes: 'Leave at front desk with security guard.',
    estimatedDeliveryTime: 'Completed',
    status: 'Delivered'
  }
];

// LocalStorage helpers
const loadLocalOrders = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_ORDERS));
      return INITIAL_ORDERS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_ORDERS;
  }
};

const saveLocalOrders = (orders) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  } catch (e) {
    console.error('Failed to save orders locally:', e);
  }
};

export const api = {
  // Get catalog
  getCuisines: async () => ({ success: true, data: CUISINES }),
  getStatuses: async () => ({ success: true, data: STATUSES }),
  getPaymentMethods: async () => ({ success: true, data: PAYMENT_METHODS }),
  getRestaurants: async () => ({ success: true, data: RESTAURANT_CATALOG }),

  // Get all orders
  getOrders: async (filters = {}) => {
    try {
      const query = new URLSearchParams();
      if (filters.search) query.append('search', filters.search);
      if (filters.restaurantName && filters.restaurantName !== 'ALL')
        query.append('restaurantName', filters.restaurantName);
      if (filters.cuisine && filters.cuisine !== 'ALL') query.append('cuisine', filters.cuisine);
      if (filters.status && filters.status !== 'ALL') query.append('status', filters.status);
      if (filters.paymentStatus && filters.paymentStatus !== 'ALL')
        query.append('paymentStatus', filters.paymentStatus);

      const res = await fetch(`${API_BASE_URL}?${query.toString()}`);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      saveLocalOrders(data.data);
      return data;
    } catch (err) {
      console.warn('[API] Backend unreachable, using LocalStorage fallback:', err.message);
      let local = loadLocalOrders();
      if (filters.restaurantName && filters.restaurantName !== 'ALL') {
        local = local.filter((o) => o.restaurantName === filters.restaurantName);
      }
      if (filters.cuisine && filters.cuisine !== 'ALL') {
        local = local.filter((o) => o.cuisine === filters.cuisine);
      }
      if (filters.status && filters.status !== 'ALL') {
        local = local.filter((o) => o.status === filters.status);
      }
      if (filters.search) {
        const q = filters.search.toLowerCase();
        local = local.filter(
          (o) =>
            o.customerName.toLowerCase().includes(q) ||
            o.restaurantName.toLowerCase().includes(q) ||
            o.id.toLowerCase().includes(q)
        );
      }
      return { success: true, data: local, count: local.length };
    }
  },

  // Get single order
  getOrderById: async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/${id}`);
      if (!res.ok) throw new Error(`Order ${id} not found`);
      return await res.json();
    } catch (err) {
      const local = loadLocalOrders();
      const match = local.find((o) => o.id === id || o.customId === id);
      if (match) return { success: true, data: match };
      throw err;
    }
  },

  // Create new order
  createOrder: async (orderData) => {
    try {
      const res = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.message || 'Failed to place order.');
      }
      const data = await res.json();
      const local = loadLocalOrders();
      saveLocalOrders([data.data, ...local]);
      return data;
    } catch (err) {
      console.warn('[API] Fallback creating order locally:', err.message);
      const local = loadLocalOrders();
      let maxNum = 1000;
      for (const o of local) {
        const num = parseInt((o.id || o.customId || 'ORD-1000').replace('ORD-', ''), 10);
        if (!isNaN(num) && num > maxNum) maxNum = num;
      }
      const customId = `ORD-${maxNum + 1}`;

      const subtotal = orderData.items.reduce((s, i) => s + i.price * i.quantity, 0);
      const deliveryFee = Number(orderData.deliveryFee) || 4.99;
      const tax = parseFloat((subtotal * 0.0825).toFixed(2));
      const totalAmount = parseFloat((subtotal + deliveryFee + tax).toFixed(2));

      const newOrder = {
        ...orderData,
        id: customId,
        customId,
        subtotal,
        deliveryFee,
        tax,
        totalAmount,
        createdAt: new Date().toISOString()
      };
      saveLocalOrders([newOrder, ...local]);
      return { success: true, data: newOrder };
    }
  },

  // Update order
  updateOrder: async (id, updateData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      });
      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.message || 'Failed to update order.');
      }
      const data = await res.json();
      const local = loadLocalOrders();
      const updated = local.map((o) => (o.id === id || o.customId === id ? data.data : o));
      saveLocalOrders(updated);
      return data;
    } catch (err) {
      console.warn('[API] Fallback updating order locally:', err.message);
      const local = loadLocalOrders();
      const updated = local.map((o) => {
        if (o.id === id || o.customId === id) {
          return { ...o, ...updateData };
        }
        return o;
      });
      saveLocalOrders(updated);
      const matched = updated.find((o) => o.id === id || o.customId === id);
      return { success: true, data: matched };
    }
  },

  // Patch status
  updateOrderStatus: async (id, status) => {
    try {
      const res = await fetch(`${API_BASE_URL}/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error('Failed to update status.');
      const data = await res.json();
      const local = loadLocalOrders();
      saveLocalOrders(local.map((o) => (o.id === id || o.customId === id ? data.data : o)));
      return data;
    } catch (err) {
      const local = loadLocalOrders();
      const updated = local.map((o) => {
        if (o.id === id || o.customId === id) {
          return {
            ...o,
            status,
            paymentStatus: status === 'Delivered' ? 'Paid' : o.paymentStatus,
            estimatedDeliveryTime: status === 'Delivered' ? 'Completed' : o.estimatedDeliveryTime
          };
        }
        return o;
      });
      saveLocalOrders(updated);
      const matched = updated.find((o) => o.id === id || o.customId === id);
      return { success: true, data: matched };
    }
  },

  // Delete order
  deleteOrder: async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete order.');
      const local = loadLocalOrders();
      saveLocalOrders(local.filter((o) => o.id !== id && o.customId !== id));
      return await res.json();
    } catch (err) {
      const local = loadLocalOrders();
      saveLocalOrders(local.filter((o) => o.id !== id && o.customId !== id));
      return { success: true, message: `Order ${id} deleted.` };
    }
  },

  // Reset to default demo data
  resetToDefault: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/seed`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        saveLocalOrders(data.data);
        return data;
      }
    } catch (e) {
      // ignore
    }
    saveLocalOrders(INITIAL_ORDERS);
    return { success: true, data: INITIAL_ORDERS };
  }
};

export default api;
