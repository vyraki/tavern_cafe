/**
 * Tavern Cafe — LocalStorage State & Persistence Store
 */
window.Tavern = window.Tavern || {};

(function () {
  const STORAGE_KEY = 'tavern_cafe_state_v1';

  const DEFAULT_STATE = {
    users: [
      {
        id: 'usr-demo-1',
        name: 'Raka Pratama',
        email: 'demo@tavern.id',
        phone: '081234567890',
        password: 'tavern123',
        createdAt: '2026-10-01T09:00:00.000Z',
        ewallets: [
          {
            id: 'ew-demo-1',
            provider: 'gopay',
            phone: '081234567890',
            accountName: 'Raka Pratama'
          }
        ],
        orders: [
          {
            id: 'ORD-2612-8841',
            createdAt: '2026-12-10T14:25:00.000Z',
            orderType: 'dinein',
            tableNumber: 5,
            deliveryAddress: '',
            deliveryNotes: '',
            items: [
              { id: 'cof-02', name: 'Es Kopi Susu Gula Aren', variant: 'Es', price: 18000, qty: 2, note: 'Less sugar' },
              { id: 'snk-01', name: 'Kentang Goreng Ori', variant: 'Original', price: 16000, qty: 1, note: '' }
            ],
            subtotal: 52000,
            discountCode: 'TAVERN20',
            discountAmount: 10400,
            deliveryFee: 0,
            total: 41600,
            status: 'Selesai',
            paymentMethod: 'qris',
            paymentLabel: 'QRIS Tavern'
          }
        ],
        payments: [
          {
            id: 'PAY-2612-9041',
            orderId: 'ORD-2612-8841',
            createdAt: '2026-12-10T14:25:12.000Z',
            method: 'qris',
            methodName: 'QRIS',
            detail: 'Tavern Cafe QRIS • NMID ID1020304050',
            amount: 41600,
            status: 'Lunas'
          }
        ],
        reservations: [
          {
            id: 'RSV-7721',
            date: '2026-12-18',
            time: '19:00',
            guests: 4,
            zone: 'Garden Patio',
            tableNumber: 10,
            notes: 'Meja dekat lampu taman untuk ngopi santai',
            status: 'Terkonfirmasi',
            createdAt: '2026-12-11T10:00:00.000Z'
          }
        ]
      }
    ],
    currentUserId: null,
    carts: {}, // { [userId]: [{ key, id, name, variant, price, qty, note, accent, category }] }
    draftReservation: null,
    appliedPromo: null,
    prefs: {
      theme: 'dark',
      animations: true
    }
  };

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = JSON.parse(JSON.stringify(DEFAULT_STATE));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      const parsed = JSON.parse(raw);
      return {
        ...JSON.parse(JSON.stringify(DEFAULT_STATE)),
        ...parsed,
        prefs: { ...DEFAULT_STATE.prefs, ...(parsed.prefs || {}) }
      };
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function getCurrentUser() {
    if (!state.currentUserId) return null;
    return state.users.find((u) => u.id === state.currentUserId) || null;
  }

  function register({ name, email, phone, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!name || !cleanEmail || !phone || !password) {
      return { ok: false, message: 'Semua kolom wajib diisi.' };
    }
    if (password.length < 6) {
      return { ok: false, message: 'Kata sandi minimal 6 karakter.' };
    }
    if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, message: 'Email sudah terdaftar. Silakan login.' };
    }
    const newUser = {
      id: 'usr-' + Date.now(),
      name: name.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      password,
      createdAt: new Date().toISOString(),
      ewallets: [],
      orders: [],
      payments: [],
      reservations: []
    };
    state.users.push(newUser);
    state.currentUserId = newUser.id;
    saveState();
    return { ok: true, user: newUser };
  }

  function login({ email, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const user = state.users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === password
    );
    if (!user) {
      return { ok: false, message: 'Email atau kata sandi tidak sesuai.' };
    }
    state.currentUserId = user.id;
    saveState();
    return { ok: true, user };
  }

  function logout() {
    state.currentUserId = null;
    saveState();
  }

  function getCart() {
    const user = getCurrentUser();
    if (!user) return [];
    return state.carts[user.id] || [];
  }

  function addToCart(item, variant, qty = 1, note = '') {
    const user = getCurrentUser();
    if (!user) return { ok: false, reason: 'auth_required' };
    if (!state.carts[user.id]) state.carts[user.id] = [];
    const cart = state.carts[user.id];
    const chosenVariant = variant || (item.variants && item.variants[0]) || 'Regular';
    const key = `${item.id}::${chosenVariant}`;
    const existing = cart.find((c) => c.key === key);
    if (existing) {
      existing.qty += qty;
      if (note) existing.note = note;
    } else {
      cart.push({
        key,
        id: item.id,
        name: item.name,
        category: item.category,
        variant: chosenVariant,
        price: item.price,
        qty,
        note,
        accent: item.accent
      });
    }
    saveState();
    return { ok: true, cart };
  }

  function updateCartQty(key, delta) {
    const user = getCurrentUser();
    if (!user || !state.carts[user.id]) return [];
    const cart = state.carts[user.id];
    const idx = cart.findIndex((c) => c.key === key);
    if (idx === -1) return cart;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) {
      cart.splice(idx, 1);
    }
    saveState();
    return cart;
  }

  function updateCartNote(key, note) {
    const user = getCurrentUser();
    if (!user || !state.carts[user.id]) return;
    const item = state.carts[user.id].find((c) => c.key === key);
    if (item) {
      item.note = note;
      saveState();
    }
  }

  function clearCart() {
    const user = getCurrentUser();
    if (!user) return;
    state.carts[user.id] = [];
    state.appliedPromo = null;
    saveState();
  }

  function addEwallet({ provider, phone, accountName }) {
    const user = getCurrentUser();
    if (!user) return { ok: false, message: 'Harus login terlebih dahulu.' };
    const cleanPhone = String(phone || '').replace(/\s+/g, '');
    if (cleanPhone.length < 9) {
      return { ok: false, message: 'Nomor E-Wallet tidak valid (minimal 9 digit).' };
    }
    const existing = user.ewallets.find(
      (w) => w.provider === provider && w.phone === cleanPhone
    );
    if (existing) {
      return { ok: false, message: 'Nomor E-Wallet ini sudah tersimpan di akun Anda.' };
    }
    const wallet = {
      id: 'ew-' + Date.now(),
      provider,
      phone: cleanPhone,
      accountName: (accountName || user.name).trim()
    };
    user.ewallets.push(wallet);
    saveState();
    return { ok: true, wallet };
  }

  function removeEwallet(walletId) {
    const user = getCurrentUser();
    if (!user) return;
    user.ewallets = user.ewallets.filter((w) => w.id !== walletId);
    saveState();
  }

  function setAppliedPromo(code) {
    if (!code) {
      state.appliedPromo = null;
      saveState();
      return { ok: true };
    }
    const promo = window.Tavern.DISCOUNTS.find(
      (d) => d.code.toUpperCase() === String(code).trim().toUpperCase()
    );
    if (!promo) {
      return { ok: false, message: 'Kode promo tidak ditemukan.' };
    }
    state.appliedPromo = promo.code;
    saveState();
    return { ok: true, promo };
  }

  function getAppliedPromo() {
    if (!state.appliedPromo) return null;
    return window.Tavern.DISCOUNTS.find((d) => d.code === state.appliedPromo) || null;
  }

  function calculateTotals(orderType = 'dinein') {
    const cart = getCart();
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    let deliveryFee = orderType === 'delivery' && subtotal > 0 ? (subtotal >= 75000 ? 0 : 8000) : 0;

    const promo = getAppliedPromo();
    let discountAmount = 0;
    let promoError = '';

    if (promo && subtotal > 0) {
      if (subtotal < promo.minOrder) {
        promoError = `Minimal belanja Rp ${promo.minOrder.toLocaleString('id-ID')} untuk kode ${promo.code}`;
      } else if (promo.type === 'percent') {
        discountAmount = Math.min(Math.round((subtotal * promo.value) / 100), promo.maxDiscount);
      } else if (promo.type === 'flat') {
        discountAmount = Math.min(promo.value, subtotal);
      } else if (promo.type === 'delivery') {
        if (orderType === 'delivery') {
          discountAmount = deliveryFee;
        } else {
          promoError = 'Kode FREEDELIV hanya berlaku untuk pesan antar (Delivery).';
        }
      }
    }

    const total = Math.max(0, subtotal + deliveryFee - discountAmount);
    return { subtotal, deliveryFee, discountAmount, total, promo, promoError };
  }

  function checkoutOrder({
    orderType,
    tableNumber,
    deliveryAddress,
    deliveryNotes,
    paymentMethod,
    paymentLabel,
    paymentDetail
  }) {
    const user = getCurrentUser();
    if (!user) return { ok: false, message: 'Silakan login terlebih dahulu.' };
    const cart = getCart();
    if (cart.length === 0) return { ok: false, message: 'Keranjang masih kosong.' };

    const { subtotal, deliveryFee, discountAmount, total, promo } = calculateTotals(orderType);
    const now = new Date().toISOString();
    const rand = Math.floor(1000 + Math.random() * 9000);
    const orderId = `ORD-${new Date().getFullYear().toString().slice(-2)}${String(
      new Date().getMonth() + 1
    ).padStart(2, '0')}-${rand}`;
    const paymentId = `PAY-${new Date().getFullYear().toString().slice(-2)}${String(
      new Date().getMonth() + 1
    ).padStart(2, '0')}-${rand + 111}`;

    const newOrder = {
      id: orderId,
      createdAt: now,
      orderType,
      tableNumber: orderType === 'dinein' ? Number(tableNumber) : null,
      deliveryAddress: orderType === 'delivery' ? deliveryAddress : '',
      deliveryNotes: orderType === 'delivery' ? deliveryNotes : '',
      items: cart.map((c) => ({ ...c })),
      subtotal,
      discountCode: discountAmount > 0 && promo ? promo.code : null,
      discountAmount,
      deliveryFee,
      total,
      status: 'Diproses',
      paymentMethod,
      paymentLabel
    };

    const methodNameMap = {
      ewallet: 'E-Wallet',
      card: 'Kartu Debit/Kredit',
      cash: 'Tunai',
      qris: 'QRIS'
    };

    const newPayment = {
      id: paymentId,
      orderId,
      createdAt: now,
      method: paymentMethod,
      methodName: methodNameMap[paymentMethod] || paymentMethod,
      detail: paymentDetail,
      amount: total,
      status: paymentMethod === 'cash' ? 'Bayar Tunai' : 'Lunas'
    };

    user.orders.unshift(newOrder);
    user.payments.unshift(newPayment);
    clearCart();
    saveState();

    return { ok: true, order: newOrder, payment: newPayment };
  }

  function advanceOrderStatus(orderId) {
    const user = getCurrentUser();
    if (!user) return null;
    const order = user.orders.find((o) => o.id === orderId);
    if (!order) return null;
    const flow =
      order.orderType === 'delivery'
        ? ['Diproses', 'Dalam Pengantaran', 'Selesai']
        : ['Diproses', 'Siap Disajikan', 'Selesai'];
    const idx = flow.indexOf(order.status);
    if (idx >= 0 && idx < flow.length - 1) {
      order.status = flow[idx + 1];
      saveState();
    }
    return order;
  }

  function reorderItems(orderId) {
    const user = getCurrentUser();
    if (!user) return false;
    const order = user.orders.find((o) => o.id === orderId);
    if (!order) return false;
    order.items.forEach((it) => {
      const master = window.Tavern.MENU_ITEMS.find((m) => m.id === it.id);
      if (master) {
        addToCart(master, it.variant, it.qty, it.note || '');
      }
    });
    return true;
  }

  function addReservation({ date, time, guests, zone, tableNumber, notes }) {
    const user = getCurrentUser();
    if (!user) {
      state.draftReservation = { date, time, guests, zone, tableNumber, notes };
      saveState();
      return { ok: false, reason: 'auth_required' };
    }
    const rsv = {
      id: 'RSV-' + Math.floor(1000 + Math.random() * 9000),
      date,
      time,
      guests: Number(guests),
      zone,
      tableNumber: tableNumber ? Number(tableNumber) : null,
      notes: notes || '',
      status: 'Terkonfirmasi',
      createdAt: new Date().toISOString()
    };
    user.reservations.unshift(rsv);
    state.draftReservation = null;
    saveState();
    return { ok: true, reservation: rsv };
  }

  function cancelReservation(rsvId) {
    const user = getCurrentUser();
    if (!user) return;
    const rsv = user.reservations.find((r) => r.id === rsvId);
    if (rsv) {
      rsv.status = 'Dibatalkan';
      saveState();
    }
  }

  function getDraftReservation() {
    return state.draftReservation;
  }

  function getPrefs() {
    return state.prefs;
  }

  function toggleTheme() {
    state.prefs.theme = state.prefs.theme === 'dark' ? 'light' : 'dark';
    saveState();
    return state.prefs.theme;
  }

  function toggleAnimations() {
    state.prefs.animations = !state.prefs.animations;
    saveState();
    return state.prefs.animations;
  }

  window.Tavern.Store = {
    getCurrentUser,
    register,
    login,
    logout,
    getCart,
    addToCart,
    updateCartQty,
    updateCartNote,
    clearCart,
    addEwallet,
    removeEwallet,
    setAppliedPromo,
    getAppliedPromo,
    calculateTotals,
    checkoutOrder,
    advanceOrderStatus,
    reorderItems,
    addReservation,
    cancelReservation,
    getDraftReservation,
    getPrefs,
    toggleTheme,
    toggleAnimations
  };
})();
