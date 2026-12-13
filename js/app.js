/**
 * Tavern Cafe & Roastery — Main Interactive Controller
 */
(function () {
  const { MENU_ITEMS, DISCOUNTS, SERVICES, TABLES, EWALLET_PROVIDERS } = window.Tavern;
  const Store = window.Tavern.Store;
  const UI = window.Tavern.UI;

  const state = {
    guestCat: 'best',
    memberCat: 'all',
    memberSearch: '',
    memberBestOnly: false,
    memberSort: 'default',
    memberView: 'menu',
    orderType: 'dinein',
    paymentMethod: 'ewallet',
    selectedEwalletId: null,
    ordersFilter: 'all',
    pendingOrderPayload: null,
    pendingQrisPayload: null,
    qrisTimerId: null
  };

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    hydrateStaticIcons();
    applyPreferences();
    initGlobalControls();
    initGuestSections();
    initAuthModal();
    initMemberWorkspace();
    initModals();
    renderAppShell();
  }

  function hydrateStaticIcons() {
    document.querySelectorAll('[data-icon]').forEach((el) => {
      el.innerHTML = UI.icon(el.getAttribute('data-icon'), 'icon');
    });
  }

  function applyPreferences() {
    const prefs = Store.getPrefs();
    document.documentElement.setAttribute('data-theme', prefs.theme);
    document.documentElement.setAttribute('data-anim', prefs.animations ? 'on' : 'off');
    updateThemeIcons(prefs.theme);
    updateAnimButtons(prefs.animations);
  }

  function updateThemeIcons(theme) {
    const html = theme === 'dark' ? UI.icon('sun', 'icon') : UI.icon('moon', 'icon');
    document.querySelectorAll('.theme-icon').forEach((el) => {
      el.innerHTML = html;
    });
  }

  function updateAnimButtons(on) {
    ['guest-anim-toggle', 'member-anim-toggle'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3400);
  }

  function initGlobalControls() {
    document.querySelectorAll('.theme-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = Store.toggleTheme();
        document.documentElement.setAttribute('data-theme', next);
        updateThemeIcons(next);
        showToast(next === 'dark' ? 'Tema Espresso Gelap aktif' : 'Tema Cream Terang aktif');
      });
    });

    ['guest-anim-toggle', 'member-anim-toggle'].forEach((id) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener('click', () => {
        const on = Store.toggleAnimations();
        document.documentElement.setAttribute('data-anim', on ? 'on' : 'off');
        updateAnimButtons(on);
        showToast(on ? 'Animasi interaktif diaktifkan' : 'Mode hemat gerak (animasi dimatikan)');
      });
    });
  }

  /* =========================================================
     GUEST LANDING VIEW
     ========================================================= */
  function initGuestSections() {
    // Mobile drawer
    const drawer = document.getElementById('mobile-drawer');
    document.getElementById('hamburger-btn').addEventListener('click', () => {
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
    });
    const closeDrawer = () => {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
    };
    document.getElementById('close-drawer-btn').addEventListener('click', closeDrawer);
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer || e.target.classList.contains('drawer-link')) closeDrawer();
    });

    // Hero Order CTA -> requires login/register
    document.getElementById('hero-order-btn').addEventListener('click', () => {
      if (Store.getCurrentUser()) {
        renderAppShell();
      } else {
        showToast('Silakan login atau daftar terlebih dahulu untuk memesan.');
        openAuthModal('login');
      }
    });

    // Hero Vibe Switch
    const vibeCaptions = {
      morning: {
        title: 'Es Kopi Susu Gula Aren',
        sub: 'Favorit Harian • Rp 18.000 • 4.9 ★'
      },
      night: {
        title: 'Kopi Tarik & Akustik Malam',
        sub: 'Suasana Hangat Malam Tavern • Rp 17.000 • 4.9 ★'
      }
    };
    document.querySelectorAll('.vibe-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.vibe-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const vibe = btn.dataset.vibe;
        const stage = document.getElementById('hero-vibe-stage');
        stage.classList.toggle('night-mode', vibe === 'night');
        const cap = vibeCaptions[vibe];
        document.getElementById('hero-vibe-caption').innerHTML = `<strong>${cap.title}</strong><span>${cap.sub}</span>`;
      });
    });

    // About Us Interactive Tabs
    const aboutData = {
      story: {
        title: 'Berawal dari Kecintaan pada Kopi & Percakapan Hangat',
        body: 'Didirikan sebagai tempat singgah modern di Jakarta Selatan, Tavern menghadirkan keseimbangan antara seduhan kopi presisi tinggi dan sajian bistro rumahan yang menggugah selera.',
        points: [
          'Biji kopi dipanggang dalam batch kecil setiap hari Selasa & Jumat.',
          'Dapur terbuka dengan bahan segar bebas pengawet & 100% halal.',
          'Sistem pemesanan digital pintar langsung dari meja maupun antar ke rumah.'
        ]
      },
      craft: {
        title: 'Roastery & Kalibrasi Barista Tersertifikasi',
        body: 'Setiap espresso di Tavern dikalibrasi setiap pagi dengan rasio ekstraksi terukur untuk menghasilkan rasa manis alami cokelat, karamel, dan buah.',
        points: [
          '20 kreasi minuman kopi dari Classic Espresso hingga Nitro Cold Brew.',
          '12 varian Non-Coffee premium seperti Uji Matcha & Belgian Chocolate.',
          'Kontrol suhu & tekanan air terstandarisasi di setiap cangkir.'
        ]
      },
      space: {
        title: '4 Zona Tempat Duduk untuk Setiap Momen Anda',
        body: 'Baik untuk bekerja fokus di pagi hari, makan siang bersama tim, atau malam akustik akhir pekan, Tavern menyediakan sudut yang tepat.',
        points: [
          'Indoor Cozy & Window Bar dengan colokan di setiap kursi.',
          'Garden Patio asri & Rooftop Lounge terbuka di sore hingga malam.',
          'VIP Booth & VIP Room privat berkapasitas hingga 12 tamu.'
        ]
      }
    };

    function renderAboutTab(key) {
      const d = aboutData[key];
      document.getElementById('about-tab-body').innerHTML = `
        <h3>${d.title}</h3>
        <p class="muted">${d.body}</p>
        <ul class="about-highlights">
          ${d.points.map((p) => `<li>${p}</li>`).join('')}
        </ul>
      `;
    }
    renderAboutTab('story');

    document.querySelectorAll('#about-tabs .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#about-tabs .seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderAboutTab(btn.dataset.about);
      });
    });

    // Best Menu Filters & Grid
    renderGuestBestMenu();
    document.querySelectorAll('#guest-menu-filters .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#guest-menu-filters .filter-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.guestCat = btn.dataset.cat;
        renderGuestBestMenu();
      });
    });

    // Discount Section
    document.getElementById('guest-discount-grid').innerHTML = DISCOUNTS.map(
      (d) => `
      <div class="discount-card">
        <div class="discount-top">
          <span class="discount-badge">${UI.escapeHtml(d.badge)}</span>
          <small class="muted">${UI.escapeHtml(d.expiry)}</small>
        </div>
        <h3>${UI.escapeHtml(d.title)}</h3>
        <p class="muted">${UI.escapeHtml(d.desc)}</p>
        <div class="discount-code-box">
          <code>${UI.escapeHtml(d.code)}</code>
          <button type="button" class="btn btn-primary btn-sm claim-promo-btn" data-code="${d.code}">Klaim Promo</button>
        </div>
      </div>`
    ).join('');

    document.getElementById('guest-discount-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('.claim-promo-btn');
      if (!btn) return;
      const code = btn.dataset.code;
      Store.setAppliedPromo(code);
      if (navigator.clipboard) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      showToast(`Kode promo ${code} disalin & disimpan! Login untuk memakai saat memesan.`);
      openAuthModal('login');
    });

    // Service Section
    document.getElementById('guest-service-grid').innerHTML = SERVICES.map(
      (s) => `
      <div class="service-card">
        <div class="service-icon-box">${UI.icon(s.icon, 'icon')}</div>
        <h3>${UI.escapeHtml(s.title)}</h3>
        <small class="muted">${UI.escapeHtml(s.subtitle)}</small>
        <p class="muted">${UI.escapeHtml(s.desc)}</p>
        <span class="service-highlight">${UI.escapeHtml(s.highlight)}</span>
      </div>`
    ).join('');

    // Guest Reservation Preview
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    document.getElementById('gr-date').value = tomorrow;
    document.getElementById('guest-table-preview').innerHTML = UI.renderTableMap(null, 'preview');

    document.getElementById('guest-reservation-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = Store.addReservation({
        date: document.getElementById('gr-date').value,
        time: document.getElementById('gr-time').value,
        guests: document.getElementById('gr-guests').value,
        zone: document.getElementById('gr-zone').value,
        tableNumber: null,
        notes: document.getElementById('gr-notes').value
      });
      if (!res.ok && res.reason === 'auth_required') {
        showToast('Draft reservasi disimpan! Silakan login atau daftar untuk konfirmasi.');
        openAuthModal('register');
      }
    });

    // Location Interactive Pins
    const locDetails = {
      tavern: {
        title: 'Tavern Cafe & Roastery — Flagship Store',
        desc: 'Jl. Kemang Raya No. 48, Jakarta Selatan 12730 • Parkir mobil & motor tersedia gratis untuk member.'
      },
      mrt: {
        title: 'Akses Mudah dari Stasiun MRT Cipete Raya',
        desc: 'Hanya 6 menit berkendara atau 12 menit dengan shuttle lokal menuju Jalan Kemang Raya.'
      },
      park: {
        title: 'Area Parkir Valet & EV Charging',
        desc: 'Tersedia 35 slot parkir mobil, 60 slot motor, serta 2 titik pengisian daya kendaraan listrik.'
      },
      garden: {
        title: 'Dekat Taman Hijau Kemang Selatan',
        desc: 'Area teduh dan tenang, ideal untuk duduk sore di Garden Patio kami.'
      }
    };
    document.querySelectorAll('.map-pin').forEach((pin) => {
      pin.addEventListener('click', () => {
        document.querySelectorAll('.map-pin').forEach((p) => p.classList.remove('active'));
        pin.classList.add('active');
        const info = locDetails[pin.dataset.loc];
        document.getElementById('map-detail-box').innerHTML = `<strong>${info.title}</strong><p>${info.desc}</p>`;
      });
    });

    document.getElementById('copy-address-btn').addEventListener('click', () => {
      const addr = 'Tavern Cafe & Roastery, Jl. Kemang Raya No. 48, Jakarta Selatan 12730';
      if (navigator.clipboard) navigator.clipboard.writeText(addr).catch(() => {});
      showToast('Alamat Tavern Cafe berhasil disalin!');
    });

    // Contact Form & FAQ
    document.getElementById('contact-form').addEventListener('submit', (e) => {
      e.preventDefault();
      e.target.reset();
      showToast('Pesan Anda telah terkirim! Tim Tavern akan membalas via email/WhatsApp.');
    });

    document.querySelectorAll('.faq-q').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        item.classList.toggle('open');
      });
    });

    // Scroll reveal & active section highlight
    setupScrollObserver();
  }

  function renderGuestBestMenu() {
    const grid = document.getElementById('guest-best-menu-grid');
    let items = [];
    if (state.guestCat === 'best') {
      items = MENU_ITEMS.filter((m) => m.bestSeller).slice(0, 8);
    } else {
      items = MENU_ITEMS.filter((m) => m.category === state.guestCat).slice(0, 8);
    }
    grid.innerHTML = items.map((item) => UI.renderMenuCard(item, { showOrderAction: true })).join('');
    observeReveals(grid);
  }

  function setupScrollObserver() {
    const navLinks = document.querySelectorAll('.guest-nav-links .nav-link');
    const sections = document.querySelectorAll('#guest-app section[id]');

    const sectionObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((l) => {
              l.classList.toggle('active', l.getAttribute('href') === '#' + id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((s) => sectionObs.observe(s));
    observeReveals(document);
  }

  function observeReveals(scope) {
    const targets = scope.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('visible'));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    targets.forEach((el) => obs.observe(el));
  }

  /* =========================================================
     AUTH MODAL (LOGIN & REGISTER)
     ========================================================= */
  function openAuthModal(tab = 'login') {
    const modal = document.getElementById('auth-modal');
    modal.classList.remove('hidden');
    switchAuthTab(tab);
  }

  function switchAuthTab(tab) {
    document.querySelectorAll('#auth-tabs .seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.authtab === tab);
    });
    document.getElementById('login-form').classList.toggle('hidden', tab !== 'login');
    document.getElementById('register-form').classList.toggle('hidden', tab !== 'register');
    document.getElementById('auth-modal-title').textContent =
      tab === 'login' ? 'Login Member Tavern' : 'Daftar Akun Member Tavern';
    document.getElementById('auth-modal-sub').textContent =
      tab === 'login'
        ? 'Masuk untuk memesan 68 menu, pakai promo & reservasi meja.'
        : 'Buat akun gratis untuk memesan kopi, makanan, snack & simpan E-Wallet.';
    document.getElementById('login-error').textContent = '';
    document.getElementById('register-error').textContent = '';
  }

  function initAuthModal() {
    document.addEventListener('click', (e) => {
      const openBtn = e.target.closest('[data-open-auth]');
      if (openBtn) {
        document.getElementById('mobile-drawer').classList.remove('open');
        openAuthModal(openBtn.dataset.openAuth);
      }

      // Guest menu card click -> requires login
      const addBtn = e.target.closest('.add-cart-btn');
      if (addBtn && !Store.getCurrentUser()) {
        showToast('Harap login atau register dahulu untuk memesan menu!');
        openAuthModal('login');
        return;
      }

      // Variant pill selection on any menu card
      const varBtn = e.target.closest('.variant-pill');
      if (varBtn) {
        const row = varBtn.closest('.variant-row');
        row.querySelectorAll('.variant-pill').forEach((p) => p.classList.remove('active'));
        varBtn.classList.add('active');
      }
    });

    document.querySelectorAll('#auth-tabs .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchAuthTab(btn.dataset.authtab));
    });

    document.getElementById('fill-demo-btn').addEventListener('click', () => {
      document.getElementById('login-email').value = 'demo@tavern.id';
      document.getElementById('login-password').value = 'tavern123';
    });

    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = Store.login({
        email: document.getElementById('login-email').value,
        password: document.getElementById('login-password').value
      });
      if (!res.ok) {
        document.getElementById('login-error').textContent = res.message;
        return;
      }
      onAuthSuccess(res.user, 'Berhasil masuk ke Tavern Member Dashboard!');
    });

    document.getElementById('register-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = Store.register({
        name: document.getElementById('reg-name').value,
        email: document.getElementById('reg-email').value,
        phone: document.getElementById('reg-phone').value,
        password: document.getElementById('reg-password').value
      });
      if (!res.ok) {
        document.getElementById('register-error').textContent = res.message;
        return;
      }
      onAuthSuccess(res.user, 'Akun berhasil dibuat! Selamat datang di Tavern.');
    });
  }

  function onAuthSuccess(user, message) {
    document.getElementById('auth-modal').classList.add('hidden');
    showToast(message);

    // Check if there was a draft reservation from guest landing page
    const draft = Store.getDraftReservation();
    if (draft) {
      Store.addReservation(draft);
      state.memberView = 'reservations';
      showToast('Reservasi meja dari halaman awal otomatis dikonfirmasi!');
    } else {
      state.memberView = 'menu';
    }
    renderAppShell();
  }

  /* =========================================================
     APP SHELL SWITCHER (GUEST vs MEMBER)
     ========================================================= */
  function renderAppShell() {
    const user = Store.getCurrentUser();
    const guestEl = document.getElementById('guest-app');
    const memberEl = document.getElementById('member-app');

    if (!user) {
      guestEl.classList.remove('hidden');
      memberEl.classList.add('hidden');
      return;
    }

    guestEl.classList.add('hidden');
    memberEl.classList.remove('hidden');

    document.getElementById('member-avatar').textContent = user.name.charAt(0).toUpperCase();
    document.getElementById('member-name-side').textContent = user.name;
    document.getElementById('member-email-side').textContent = user.email;

    if (!document.getElementById('deliv-phone').value) {
      document.getElementById('deliv-phone').value = user.phone || '';
    }

    switchMemberView(state.memberView);
    updateCartBadges();
  }

  /* =========================================================
     LOGGED-IN MEMBER DASHBOARD
     ========================================================= */
  function initMemberWorkspace() {
    // Logout
    ['logout-btn-side', 'logout-btn-top'].forEach((id) => {
      document.getElementById(id).addEventListener('click', () => {
        Store.logout();
        showToast('Anda telah keluar dari akun member.');
        renderAppShell();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    // Navigation clicks (Sidebar + Mobile Bottom Bar + Quick Cart button + Jump buttons)
    document.addEventListener('click', (e) => {
      const navTarget = e.target.closest('[data-mview]');
      if (navTarget && Store.getCurrentUser()) {
        switchMemberView(navTarget.dataset.mview);
      }
      const jumpTarget = e.target.closest('[data-jump-view]');
      if (jumpTarget && Store.getCurrentUser()) {
        switchMemberView(jumpTarget.dataset.jumpView);
      }
    });

    document.getElementById('topbar-cart-btn').addEventListener('click', () => {
      switchMemberView('cart');
    });

    // Menu Filters & Search
    document.querySelectorAll('#member-cat-tabs .cat-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#member-cat-tabs .cat-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.memberCat = btn.dataset.cat;
        renderMemberMenu();
      });
    });

    document.getElementById('menu-search-input').addEventListener('input', (e) => {
      state.memberSearch = e.target.value.trim().toLowerCase();
      renderMemberMenu();
    });

    document.getElementById('menu-best-only').addEventListener('change', (e) => {
      state.memberBestOnly = e.target.checked;
      renderMemberMenu();
    });

    document.getElementById('menu-sort-select').addEventListener('change', (e) => {
      state.memberSort = e.target.value;
      renderMemberMenu();
    });

    // Add to Cart & Inline Qty Controls inside Member Menu (GoFood style)
    document.getElementById('member-menu-grid').addEventListener('click', (e) => {
      const addBtn = e.target.closest('.add-cart-btn');
      if (addBtn) {
        const itemId = addBtn.dataset.addId;
        const item = MENU_ITEMS.find((m) => m.id === itemId);
        if (!item) return;

        const card = addBtn.closest('.menu-card');
        const activeVar = card.querySelector('.variant-pill.active');
        const variant = activeVar ? activeVar.dataset.variant : item.variants[0];

        Store.addToCart(item, variant, 1);
        updateCartBadges(true);
        renderMemberMenu();
        showToast(`${item.name} (${variant}) ditambahkan! Cek ringkasan di bawah.`);
        return;
      }

      const qtyBtn = e.target.closest('.card-qty-btn');
      if (qtyBtn) {
        const itemId = qtyBtn.dataset.itemId;
        const delta = Number(qtyBtn.dataset.cardDelta);
        const item = MENU_ITEMS.find((m) => m.id === itemId);
        if (!item) return;

        const card = qtyBtn.closest('.menu-card');
        const activeVar = card.querySelector('.variant-pill.active');
        const preferredVar = activeVar ? activeVar.dataset.variant : item.variants[0];

        if (delta > 0) {
          Store.addToCart(item, preferredVar, 1);
        } else {
          const cart = Store.getCart();
          const match = cart.find((c) => c.id === itemId && c.variant === preferredVar) || cart.find((c) => c.id === itemId);
          if (match) Store.updateCartQty(match.key, -1);
        }
        updateCartBadges(true);
        renderMemberMenu();
      }
    });

    // GoFood-style Floating Bar & Expandable Sheet Listeners
    initGoFoodBar();

    // Cart & Checkout Controls
    initCartAndPaymentHandlers();

    // Orders History Filter & Actions
    document.querySelectorAll('#orders-filter-toggle .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#orders-filter-toggle .seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.ordersFilter = btn.dataset.of;
        renderOrdersHistory();
      });
    });

    document.getElementById('orders-history-list').addEventListener('click', (e) => {
      const advBtn = e.target.closest('[data-advance-order]');
      if (advBtn) {
        const updated = Store.advanceOrderStatus(advBtn.dataset.advanceOrder);
        if (updated) {
          showToast(`Status pesanan ${updated.id}: ${updated.status}`);
          renderOrdersHistory();
        }
      }
      const reorderBtn = e.target.closest('[data-reorder]');
      if (reorderBtn) {
        Store.reorderItems(reorderBtn.dataset.reorder);
        updateCartBadges(true);
        showToast('Item pesanan ditambahkan kembali ke keranjang!');
        switchMemberView('cart');
      }
    });

    // Payment History -> Receipt Modal
    document.getElementById('payments-history-list').addEventListener('click', (e) => {
      const recBtn = e.target.closest('[data-receipt-id]');
      if (recBtn) {
        openReceiptModal(recBtn.dataset.receiptId);
      }
    });

    // Member Reservations
    initMemberReservations();
  }

  function switchMemberView(view) {
    state.memberView = view;

    const meta = {
      menu: ['Menu Lengkap Tavern', '20 Minuman Kopi • 12 Non-Coffee • 16 Makanan • 20 Snack'],
      cart: ['Keranjang & Pembayaran', 'Pilih Dine-in (Nomor Meja) atau Pesan Antar ke Rumah.'],
      orders: ['History Pemesanan', 'Pantau status pesanan dapur & barista secara real-time.'],
      payments: ['History Pembayaran', 'Catatan transaksi QRIS, E-Wallet, Kartu & Tunai Anda.'],
      reservations: ['Pemesanan Reservasi', 'Atur jadwal kunjungan dan pilih meja favorit di Tavern.']
    };

    const [title, sub] = meta[view] || meta.menu;
    document.getElementById('member-view-title').textContent = title;
    document.getElementById('member-greeting-sub').textContent = sub;

    document.querySelectorAll('.member-view').forEach((sec) => {
      sec.classList.toggle('active', sec.id === 'view-' + view);
    });

    document.querySelectorAll('.side-link, .mb-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mview === view);
    });

    if (view === 'menu') renderMemberMenu();
    if (view === 'cart') renderCartView();
    if (view === 'orders') renderOrdersHistory();
    if (view === 'payments') renderPaymentsHistory();
    if (view === 'reservations') renderMemberReservations();
    renderGoFoodBar();
  }

  function updateCartBadges(bump = false) {
    const count = Store.getCart().reduce((sum, item) => sum + item.qty, 0);
    ['side-cart-count', 'topbar-cart-count', 'mb-cart-count'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = count;
      if (bump) {
        el.classList.remove('cart-bump');
        void el.offsetWidth;
        el.classList.add('cart-bump');
      }
    });
    renderGoFoodBar();
  }

  function renderMemberMenu() {
    const grid = document.getElementById('member-menu-grid');
    let list = MENU_ITEMS.slice();

    if (state.memberCat !== 'all') {
      list = list.filter((m) => m.category === state.memberCat);
    }
    if (state.memberBestOnly) {
      list = list.filter((m) => m.bestSeller);
    }
    if (state.memberSearch) {
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(state.memberSearch) ||
          m.desc.toLowerCase().includes(state.memberSearch)
      );
    }
    if (state.memberSort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (state.memberSort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (state.memberSort === 'rating') list.sort((a, b) => b.rating - a.rating);

    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><h3>Menu tidak ditemukan</h3><p>Coba kata kunci atau filter kategori lain.</p></div>`;
      return;
    }

    const cart = Store.getCart();
    grid.innerHTML = list.map((item) => UI.renderMenuCard(item, { showOrderAction: true, cartItems: cart })).join('');
    grid.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
  }

  /* =========================================================
     GOFOOD-STYLE FLOATING BAR & POP-UP MINI CART SHEET
     ========================================================= */
  function initGoFoodBar() {
    const sheet = document.getElementById('gofood-cart-sheet');
    document.getElementById('toggle-gofood-sheet').addEventListener('click', () => {
      renderGoFoodSheet();
      sheet.classList.remove('hidden');
      sheet.setAttribute('aria-hidden', 'false');
    });

    const closeSheet = () => {
      sheet.classList.add('hidden');
      sheet.setAttribute('aria-hidden', 'true');
    };
    document.getElementById('close-gofood-sheet').addEventListener('click', closeSheet);
    sheet.addEventListener('click', (e) => {
      if (e.target === sheet) closeSheet();
    });

    document.getElementById('gofood-sheet-items').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-gf-key]');
      if (!btn) return;
      Store.updateCartQty(btn.dataset.gfKey, Number(btn.dataset.delta));
      updateCartBadges();
      renderGoFoodSheet();
      if (state.memberView === 'menu') renderMemberMenu();
      if (Store.getCart().length === 0) closeSheet();
    });

    document.getElementById('gofood-pay-now-btn').addEventListener('click', () => {
      closeSheet();
      switchMemberView('cart');
    });

    document.getElementById('gofood-go-checkout').addEventListener('click', () => {
      closeSheet();
      switchMemberView('cart');
    });
  }

  function renderGoFoodBar() {
    const bar = document.getElementById('gofood-floating-bar');
    if (!bar) return;
    const user = Store.getCurrentUser();
    const cart = Store.getCart();

    if (!user || cart.length === 0 || state.memberView === 'cart') {
      bar.classList.add('hidden');
      return;
    }

    const totalQty = cart.reduce((s, c) => s + c.qty, 0);
    const totalPrice = cart.reduce((s, c) => s + c.price * c.qty, 0);
    const summaryText = cart.map((c) => `${c.qty}x ${c.name}`).join(', ');

    document.getElementById('gofood-bar-count').textContent = totalQty;
    document.getElementById('gofood-bar-title').textContent = `${totalQty} Item Dipesan`;
    document.getElementById('gofood-bar-items').textContent = summaryText;
    document.getElementById('gofood-bar-price').textContent = UI.formatIDR(totalPrice);
    bar.classList.remove('hidden');
  }

  function renderGoFoodSheet() {
    const cart = Store.getCart();
    const totalQty = cart.reduce((s, c) => s + c.qty, 0);
    const totalPrice = cart.reduce((s, c) => s + c.price * c.qty, 0);

    document.getElementById('gofood-sheet-sub').textContent = `${totalQty} menu dalam pesanan Anda`;
    document.getElementById('gofood-sheet-total').textContent = UI.formatIDR(totalPrice);
    document.getElementById('gofood-sheet-items').innerHTML = cart
      .map(
        (c) => `
      <div class="gofood-sheet-row">
        <div>
          <strong>${UI.escapeHtml(c.name)}</strong>
          <div class="muted" style="font-size:0.78rem;">${UI.escapeHtml(c.variant)} • ${UI.formatIDR(c.price)} / porsi</div>
        </div>
        <div style="display:flex;align-items:center;gap:0.75rem;">
          <strong>${UI.formatIDR(c.price * c.qty)}</strong>
          <div class="qty-stepper">
            <button type="button" class="qty-btn" data-gf-key="${UI.escapeHtml(c.key)}" data-delta="-1">−</button>
            <strong>${c.qty}</strong>
            <button type="button" class="qty-btn" data-gf-key="${UI.escapeHtml(c.key)}" data-delta="1">+</button>
          </div>
        </div>
      </div>`
      )
      .join('');
  }

  /* =========================================================
     CART, DINE-IN/DELIVERY, E-WALLET SAVE & PAYMENT
     ========================================================= */
  function initCartAndPaymentHandlers() {
    // Cart items +/- and note
    document.getElementById('cart-items-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-qty-key]');
      if (!btn) return;
      const key = btn.dataset.qtyKey;
      const delta = Number(btn.dataset.delta);
      Store.updateCartQty(key, delta);
      updateCartBadges();
      renderCartView();
    });

    document.getElementById('cart-items-list').addEventListener('input', (e) => {
      if (e.target.classList.contains('cart-note-input')) {
        Store.updateCartNote(e.target.dataset.noteKey, e.target.value);
      }
    });

    document.getElementById('clear-cart-btn').addEventListener('click', () => {
      Store.clearCart();
      updateCartBadges();
      renderCartView();
      showToast('Keranjang dikosongkan.');
    });

    // Order Type Toggle (Dine-in vs Delivery)
    document.querySelectorAll('#order-type-toggle .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#order-type-toggle .seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.orderType = btn.dataset.otype;
        document.getElementById('dinein-panel').classList.toggle('hidden', state.orderType !== 'dinein');
        document.getElementById('delivery-panel').classList.toggle('hidden', state.orderType !== 'delivery');
        document.getElementById('cash-mode-desc').textContent =
          state.orderType === 'dinein'
            ? 'Bayar langsung di kasir Tavern saat pesanan disajikan di meja Anda.'
            : 'Bayar tunai (COD) langsung kepada kurir pengantar Tavern saat tiba di rumah Anda.';
        renderTotalsSummary();
      });
    });

    // Dine-in Table Number Input & Map Click
    const tableInput = document.getElementById('dinein-table-input');
    tableInput.addEventListener('input', () => {
      syncSelectedTableLabel(tableInput.value);
    });

    document.getElementById('checkout-table-map').addEventListener('click', (e) => {
      const seat = e.target.closest('.table-seat-btn');
      if (!seat) return;
      const num = Number(seat.dataset.table);
      tableInput.value = num;
      syncSelectedTableLabel(num);
      document.getElementById('checkout-table-map').innerHTML = UI.renderTableMap(num, 'select');
    });

    // Promo Code Apply & Quick Chips
    document.getElementById('apply-promo-btn').addEventListener('click', () => {
      const code = document.getElementById('promo-code-input').value;
      const res = Store.setAppliedPromo(code);
      const fb = document.getElementById('promo-feedback');
      if (!res.ok) {
        fb.textContent = res.message;
        fb.classList.add('error');
      } else {
        fb.classList.remove('error');
        showToast(`Kode promo ${res.promo.code} diterapkan!`);
      }
      renderTotalsSummary();
    });

    document.getElementById('promo-quick-chips').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-promo-code]');
      if (!chip) return;
      document.getElementById('promo-code-input').value = chip.dataset.promoCode;
      Store.setAppliedPromo(chip.dataset.promoCode);
      renderTotalsSummary();
      showToast(`Promo ${chip.dataset.promoCode} aktif!`);
    });

    // Payment Method Tabs
    document.querySelectorAll('#payment-method-tabs .pay-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#payment-method-tabs .pay-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.paymentMethod = btn.dataset.pay;
        ['ewallet', 'qris', 'card', 'cash'].forEach((m) => {
          document.getElementById('pay-panel-' + m).classList.toggle('hidden', m !== state.paymentMethod);
        });
      });
    });

    // E-Wallet Add & Save Form
    const ewForm = document.getElementById('add-ewallet-form');
    document.getElementById('toggle-add-ewallet-btn').addEventListener('click', () => {
      ewForm.classList.toggle('hidden');
    });
    document.getElementById('cancel-add-ewallet-btn').addEventListener('click', () => {
      ewForm.classList.add('hidden');
    });

    ewForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = Store.addEwallet({
        provider: document.getElementById('ew-provider').value,
        phone: document.getElementById('ew-phone').value,
        accountName: document.getElementById('ew-name').value
      });
      if (!res.ok) {
        showToast(res.message);
        return;
      }
      state.selectedEwalletId = res.wallet.id;
      ewForm.reset();
      ewForm.classList.add('hidden');
      renderSavedEwallets();
      showToast('Info E-Wallet berhasil disimpan ke akun Anda!');
    });

    document.getElementById('saved-ewallets-list').addEventListener('click', (e) => {
      const del = e.target.closest('[data-del-ew]');
      if (del) {
        e.stopPropagation();
        Store.removeEwallet(del.dataset.delEw);
        renderSavedEwallets();
        showToast('E-Wallet dihapus dari daftar tersimpan.');
        return;
      }
      const item = e.target.closest('[data-select-ew]');
      if (item) {
        state.selectedEwalletId = item.dataset.selectEw;
        renderSavedEwallets();
      }
    });

    // Live Virtual Credit Card Preview
    document.getElementById('card-number').addEventListener('input', (e) => {
      const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
      const formatted = digits.replace(/(.{4})/g, '$1 ').trim();
      e.target.value = formatted;
      document.getElementById('vcard-num-disp').textContent = formatted || '•••• •••• •••• ••••';
    });
    document.getElementById('card-holder').addEventListener('input', (e) => {
      document.getElementById('vcard-name-disp').textContent = e.target.value.toUpperCase() || 'NAMA PEMEGANG';
    });
    document.getElementById('card-exp').addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '').slice(0, 4);
      if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
      e.target.value = v;
      document.getElementById('vcard-exp-disp').textContent = v || 'MM/YY';
    });

    // Submit Checkout / Payment -> Opens Confirmation Pop-up First!
    document.getElementById('checkout-submit-btn').addEventListener('click', handleCheckoutSubmit);
    document.getElementById('confirm-pay-proceed-btn').addEventListener('click', proceedAfterConfirm);
    document.getElementById('confirm-qris-paid-btn').addEventListener('click', finalizeQrisPayment);

    // Order Success Pop-up Actions (Ask to Order Again)
    document.getElementById('success-order-again-btn').addEventListener('click', () => {
      document.getElementById('order-success-modal').classList.add('hidden');
      switchMemberView('menu');
    });
    document.getElementById('success-view-orders-btn').addEventListener('click', () => {
      document.getElementById('order-success-modal').classList.add('hidden');
      switchMemberView('orders');
    });
  }

  function syncSelectedTableLabel(val) {
    const num = Math.max(1, Math.min(20, Number(val) || 1));
    const tableObj = TABLES.find((t) => t.number === num);
    const zone = tableObj ? tableObj.zone : 'Area Cafe';
    document.getElementById('selected-zone-box').textContent = `Meja ${String(num).padStart(2, '0')} • ${zone}`;
  }

  function renderCartView() {
    const cart = Store.getCart();
    const emptyEl = document.getElementById('cart-empty-state');
    const filledEl = document.getElementById('cart-filled-layout');

    if (cart.length === 0) {
      emptyEl.classList.remove('hidden');
      filledEl.classList.add('hidden');
      return;
    }

    emptyEl.classList.add('hidden');
    filledEl.classList.remove('hidden');

    document.getElementById('cart-items-list').innerHTML = cart
      .map(
        (c) => `
      <div class="cart-item-row">
        <div class="cart-item-info">
          <strong>${UI.escapeHtml(c.name)}</strong>
          <div class="cart-item-meta">${UI.escapeHtml(c.variant)} • ${UI.formatIDR(c.price)}</div>
          <input type="text" class="cart-note-input" data-note-key="${UI.escapeHtml(c.key)}"
            value="${UI.escapeHtml(c.note || '')}" placeholder="Catatan (misal: less sugar, tanpa es)..." />
        </div>
        <div class="qty-stepper">
          <button type="button" class="qty-btn" data-qty-key="${UI.escapeHtml(c.key)}" data-delta="-1">−</button>
          <strong>${c.qty}</strong>
          <button type="button" class="qty-btn" data-qty-key="${UI.escapeHtml(c.key)}" data-delta="1">+</button>
        </div>
      </div>`
      )
      .join('');

    const currentTable = Number(document.getElementById('dinein-table-input').value) || 1;
    syncSelectedTableLabel(currentTable);
    document.getElementById('checkout-table-map').innerHTML = UI.renderTableMap(currentTable, 'select');

    document.getElementById('promo-quick-chips').innerHTML = DISCOUNTS.map(
      (d) => `<button type="button" class="promo-chip" data-promo-code="${d.code}">${d.code}</button>`
    ).join('');

    const applied = Store.getAppliedPromo();
    document.getElementById('promo-code-input').value = applied ? applied.code : '';

    renderSavedEwallets();
    renderTotalsSummary();
  }

  function renderSavedEwallets() {
    const user = Store.getCurrentUser();
    const listEl = document.getElementById('saved-ewallets-list');
    if (!user || user.ewallets.length === 0) {
      listEl.innerHTML = `<p class="muted" style="font-size:0.84rem;">Belum ada E-Wallet tersimpan. Klik <strong>+ Tambah E-Wallet</strong> untuk menyimpan nomor Anda.</p>`;
      state.selectedEwalletId = null;
      return;
    }

    if (!state.selectedEwalletId || !user.ewallets.some((w) => w.id === state.selectedEwalletId)) {
      state.selectedEwalletId = user.ewallets[0].id;
    }

    listEl.innerHTML = user.ewallets
      .map((w) => {
        const prov = EWALLET_PROVIDERS.find((p) => p.id === w.provider) || { name: w.provider, color: '#d99b52' };
        const isSel = w.id === state.selectedEwalletId;
        return `
        <div class="ewallet-item ${isSel ? 'selected' : ''}" data-select-ew="${w.id}">
          <div class="ewallet-left">
            <span class="ew-badge" style="background:${prov.color}">${UI.escapeHtml(prov.name)}</span>
            <div>
              <strong>${UI.escapeHtml(w.phone)}</strong>
              <div class="muted" style="font-size:0.75rem;">a.n. ${UI.escapeHtml(w.accountName)}</div>
            </div>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-del-ew="${w.id}" title="Hapus E-Wallet">&times;</button>
        </div>`;
      })
      .join('');
  }

  function renderTotalsSummary() {
    const { subtotal, deliveryFee, discountAmount, total, promo, promoError } = Store.calculateTotals(state.orderType);
    document.getElementById('sum-subtotal').textContent = UI.formatIDR(subtotal);
    document.getElementById('sum-delivery').textContent = deliveryFee === 0 ? 'Gratis' : UI.formatIDR(deliveryFee);
    document.getElementById('sum-discount').textContent = '- ' + UI.formatIDR(discountAmount);
    document.getElementById('sum-total').textContent = UI.formatIDR(total);

    const fb = document.getElementById('promo-feedback');
    if (promoError) {
      fb.textContent = promoError;
      fb.classList.add('error');
    } else if (promo && discountAmount > 0) {
      fb.textContent = `Promo ${promo.code} aktif: Hemat ${UI.formatIDR(discountAmount)}!`;
      fb.classList.remove('error');
    } else {
      fb.textContent = '';
    }
  }

  function handleCheckoutSubmit() {
    const user = Store.getCurrentUser();
    if (!user) return;

    // Validate Order Type
    let tableNumber = null;
    let deliveryAddress = '';
    let deliveryNotes = '';

    if (state.orderType === 'dinein') {
      tableNumber = Number(document.getElementById('dinein-table-input').value);
      if (!tableNumber || tableNumber < 1 || tableNumber > 20) {
        showToast('Masukkan nomor meja yang valid (1 – 20).');
        return;
      }
    } else {
      deliveryAddress = document.getElementById('deliv-address').value.trim();
      const phone = document.getElementById('deliv-phone').value.trim();
      deliveryNotes = document.getElementById('deliv-notes').value.trim();
      if (deliveryAddress.length < 8 || phone.length < 9) {
        showToast('Lengkapi alamat pengantaran dan nomor HP penerima.');
        return;
      }
    }

    // Validate Payment Method
    const { total } = Store.calculateTotals(state.orderType);
    let paymentLabel = '';
    let paymentDetail = '';

    if (state.paymentMethod === 'ewallet') {
      const wallet = user.ewallets.find((w) => w.id === state.selectedEwalletId);
      if (!wallet) {
        showToast('Pilih atau tambahkan E-Wallet terlebih dahulu.');
        document.getElementById('add-ewallet-form').classList.remove('hidden');
        return;
      }
      const prov = EWALLET_PROVIDERS.find((p) => p.id === wallet.provider) || { name: wallet.provider };
      paymentLabel = `${prov.name} (${wallet.phone})`;
      paymentDetail = `${prov.name} • ${wallet.phone} a.n. ${wallet.accountName}`;
    } else if (state.paymentMethod === 'card') {
      const num = document.getElementById('card-number').value.replace(/\s+/g, '');
      const holder = document.getElementById('card-holder').value.trim();
      const exp = document.getElementById('card-exp').value.trim();
      const cvv = document.getElementById('card-cvv').value.trim();
      if (num.length < 12 || !holder || exp.length < 4 || cvv.length < 3) {
        showToast('Lengkapi detail Kartu Debit/Kredit dengan benar.');
        return;
      }
      paymentLabel = `Kartu •••• ${num.slice(-4)}`;
      paymentDetail = `Kartu ${holder.toUpperCase()} (•••• ${num.slice(-4)})`;
    } else if (state.paymentMethod === 'cash') {
      const note = document.getElementById('cash-note').value;
      paymentLabel = state.orderType === 'dinein' ? 'Tunai (Kasir)' : 'Tunai (COD Kurir)';
      paymentDetail = `${paymentLabel} • ${note}`;
    } else if (state.paymentMethod === 'qris') {
      paymentLabel = 'QRIS Tavern';
      paymentDetail = 'Tavern Cafe QRIS • NMID ID1020304050';
    }

    // Store pending payload and always show Payment Confirmation Pop-up!
    state.pendingOrderPayload = {
      orderType: state.orderType,
      tableNumber,
      deliveryAddress,
      deliveryNotes,
      paymentMethod: state.paymentMethod,
      paymentLabel,
      paymentDetail,
      total
    };
    openPaymentConfirmModal(state.pendingOrderPayload);
  }

  function openPaymentConfirmModal(payload) {
    const cart = Store.getCart();
    const qtyTotal = cart.reduce((s, c) => s + c.qty, 0);
    const serviceDesc =
      payload.orderType === 'dinein'
        ? `Dine-in • Meja ${String(payload.tableNumber).padStart(2, '0')}`
        : `Pesan Antar • ${payload.deliveryAddress}`;

    document.getElementById('pay-confirm-details').innerHTML = `
      <div class="confirm-line"><span>Total Menu</span><strong>${qtyTotal} Item</strong></div>
      <div class="confirm-line"><span>Layanan</span><strong>${UI.escapeHtml(serviceDesc)}</strong></div>
      <div class="confirm-line"><span>Metode Bayar</span><strong>${UI.escapeHtml(payload.paymentLabel)}</strong></div>
      <div class="confirm-line"><span>Rincian</span><span class="muted">${UI.escapeHtml(payload.paymentDetail)}</span></div>
      <div class="sum-divider"></div>
      <div class="confirm-line total-row"><span>Total Pembayaran</span><strong>${UI.formatIDR(payload.total)}</strong></div>
    `;
    document.getElementById('confirm-pay-proceed-btn').textContent =
      payload.paymentMethod === 'qris' ? 'Lanjut Tampilkan QRIS' : 'Ya, Konfirmasi & Bayar';
    document.getElementById('payment-confirm-modal').classList.remove('hidden');
  }

  function proceedAfterConfirm() {
    const payload = state.pendingOrderPayload;
    if (!payload) return;
    document.getElementById('payment-confirm-modal').classList.add('hidden');

    if (payload.paymentMethod === 'qris') {
      state.pendingQrisPayload = payload;
      openQrisModal(payload.total);
      return;
    }

    const res = Store.checkoutOrder(payload);
    state.pendingOrderPayload = null;
    if (res.ok) {
      updateCartBadges();
      renderCartView();
      openOrderSuccessModal(res.order);
    }
  }

  function openOrderSuccessModal(order) {
    document.getElementById('order-success-meta').textContent =
      `Nomor Pesanan ${order.id} • Total ${UI.formatIDR(order.total)} (${order.paymentLabel}).`;
    document.getElementById('order-success-modal').classList.remove('hidden');
  }

  function openQrisModal(amount) {
    const modal = document.getElementById('qris-modal');
    document.getElementById('qris-svg-mount').innerHTML = UI.renderQrisSvg('TAVERN-' + Date.now(), amount);
    document.getElementById('qris-amount-text').textContent = UI.formatIDR(amount);
    modal.classList.remove('hidden');

    if (state.qrisTimerId) clearInterval(state.qrisTimerId);
    let seconds = 300;
    const timerEl = document.getElementById('qris-timer-text');
    const renderTimer = () => {
      const m = String(Math.floor(seconds / 60)).padStart(2, '0');
      const s = String(seconds % 60).padStart(2, '0');
      timerEl.textContent = `${m}:${s}`;
    };
    renderTimer();
    state.qrisTimerId = setInterval(() => {
      seconds = Math.max(0, seconds - 1);
      renderTimer();
      if (seconds === 0) clearInterval(state.qrisTimerId);
    }, 1000);
  }

  function finalizeQrisPayment() {
    if (!state.pendingQrisPayload) return;
    if (state.qrisTimerId) clearInterval(state.qrisTimerId);
    const res = Store.checkoutOrder(state.pendingQrisPayload);
    state.pendingQrisPayload = null;
    state.pendingOrderPayload = null;
    document.getElementById('qris-modal').classList.add('hidden');
    if (res.ok) {
      updateCartBadges();
      renderCartView();
      openOrderSuccessModal(res.order);
    }
  }

  /* =========================================================
     HISTORY PEMESANAN & PEMBAYARAN
     ========================================================= */
  function renderOrdersHistory() {
    const user = Store.getCurrentUser();
    const listEl = document.getElementById('orders-history-list');
    let orders = user ? user.orders : [];

    if (state.ordersFilter === 'active') orders = orders.filter((o) => o.status !== 'Selesai');
    if (state.ordersFilter === 'done') orders = orders.filter((o) => o.status === 'Selesai');

    if (orders.length === 0) {
      listEl.innerHTML = `<div class="empty-state"><h3>Belum Ada Riwayat Pesanan</h3><p>Pesanan Anda akan muncul di sini lengkap dengan pelacakan status.</p></div>`;
      return;
    }

    listEl.innerHTML = orders
      .map((o) => {
        const steps =
          o.orderType === 'delivery'
            ? ['Diproses', 'Dalam Pengantaran', 'Selesai']
            : ['Diproses', 'Siap Disajikan', 'Selesai'];
        const curIdx = steps.indexOf(o.status);
        const locationText =
          o.orderType === 'dinein'
            ? `Dine-in • Meja ${String(o.tableNumber).padStart(2, '0')}`
            : `Delivery • ${UI.escapeHtml(o.deliveryAddress)}`;

        return `
        <article class="history-card">
          <div class="history-top">
            <div>
              <strong>${UI.escapeHtml(o.id)}</strong>
              <div class="muted" style="font-size:0.8rem;">${UI.formatDate(o.createdAt)} • ${locationText}</div>
            </div>
            <span class="status-pill ${o.status === 'Selesai' ? 'done' : ''}">${UI.escapeHtml(o.status)}</span>
          </div>
          <div class="order-progress">
            ${steps
              .map(
                (st, idx) =>
                  `<div class="prog-step ${idx <= curIdx ? 'active' : ''}">${UI.escapeHtml(st)}</div>`
              )
              .join('')}
          </div>
          <div class="history-items-mini">
            ${o.items.map((it) => `${it.qty}x ${UI.escapeHtml(it.name)} (${UI.escapeHtml(it.variant)})`).join(', ')}
          </div>
          <div class="history-foot">
            <div>
              <span class="muted" style="font-size:0.82rem;">Metode: ${UI.escapeHtml(o.paymentLabel)}</span>
              <div><strong>Total: ${UI.formatIDR(o.total)}</strong></div>
            </div>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
              ${
                o.status !== 'Selesai'
                  ? `<button type="button" class="btn btn-outline btn-sm" data-advance-order="${o.id}">Simulasi Lanjut Status</button>`
                  : ''
              }
              <button type="button" class="btn btn-primary btn-sm" data-reorder="${o.id}">Pesan Lagi</button>
            </div>
          </div>
        </article>`;
      })
      .join('');
  }

  function renderPaymentsHistory() {
    const user = Store.getCurrentUser();
    const payments = user ? user.payments : [];
    const totalSpent = payments.reduce((sum, p) => sum + p.amount, 0);

    document.getElementById('payment-summary-strip').innerHTML = `
      <div class="glass-stat"><span class="stat-num">${payments.length}</span><h4>Total Transaksi</h4><p>Seluruh pembayaran tercatat aman.</p></div>
      <div class="glass-stat"><span class="stat-num">${UI.formatIDR(totalSpent)}</span><h4>Total Pembayaran</h4><p>Akumulasi pesanan member.</p></div>
      <div class="glass-stat"><span class="stat-num">${user.ewallets.length}</span><h4>E-Wallet Tersimpan</h4><p>Siap digunakan untuk bayar 1-klik.</p></div>
    `;

    const listEl = document.getElementById('payments-history-list');
    if (payments.length === 0) {
      listEl.innerHTML = `<div class="empty-state"><h3>Belum Ada Transaksi Pembayaran</h3><p>Selesaikan pesanan pertama Anda untuk melihat bukti pembayaran.</p></div>`;
      return;
    }

    listEl.innerHTML = payments
      .map(
        (p) => `
      <article class="history-card">
        <div class="history-top">
          <div>
            <strong>${UI.escapeHtml(p.id)}</strong>
            <div class="muted" style="font-size:0.8rem;">Pesanan ${UI.escapeHtml(p.orderId)} • ${UI.formatDate(p.createdAt)}</div>
          </div>
          <span class="status-pill done">${UI.escapeHtml(p.status)}</span>
        </div>
        <div class="history-foot">
          <div>
            <div style="font-weight:700;">${UI.escapeHtml(p.methodName)}</div>
            <small class="muted">${UI.escapeHtml(p.detail)}</small>
          </div>
          <div style="display:flex;align-items:center;gap:0.75rem;">
            <strong>${UI.formatIDR(p.amount)}</strong>
            <button type="button" class="btn btn-outline btn-sm" data-receipt-id="${p.id}">Lihat Struk</button>
          </div>
        </div>
      </article>`
      )
      .join('');
  }

  function openReceiptModal(paymentId) {
    const user = Store.getCurrentUser();
    if (!user) return;
    const pay = user.payments.find((p) => p.id === paymentId);
    const order = pay ? user.orders.find((o) => o.id === pay.orderId) : null;
    if (!pay) return;

    document.getElementById('receipt-content').innerHTML = `
      <div class="receipt-box">
        <div class="receipt-head">
          <img src="assets/tavern-logo.svg" alt="Logo Tavern Cafe" class="brand-logo-img" style="margin:0 auto 0.45rem;" />
          <h3 id="receipt-modal-title">Struk Digital Tavern Cafe</h3>
          <small class="muted">${UI.escapeHtml(pay.id)} • ${UI.formatDate(pay.createdAt)}</small>
        </div>
        <div class="receipt-line"><span>Nama Member</span><strong>${UI.escapeHtml(user.name)}</strong></div>
        <div class="receipt-line"><span>Order ID</span><strong>${UI.escapeHtml(pay.orderId)}</strong></div>
        <div class="receipt-line"><span>Metode</span><strong>${UI.escapeHtml(pay.methodName)}</strong></div>
        <div class="receipt-line"><span>Detail</span><strong>${UI.escapeHtml(pay.detail)}</strong></div>
        <div class="sum-divider"></div>
        ${
          order
            ? order.items
                .map(
                  (it) =>
                    `<div class="receipt-line"><span>${it.qty}x ${UI.escapeHtml(it.name)}</span><span>${UI.formatIDR(
                      it.price * it.qty
                    )}</span></div>`
                )
                .join('')
            : ''
        }
        <div class="sum-divider"></div>
        <div class="receipt-line total-row"><span>Total Dibayar</span><strong>${UI.formatIDR(pay.amount)}</strong></div>
      </div>
    `;
    document.getElementById('receipt-modal').classList.remove('hidden');
  }

  /* =========================================================
     MEMBER RESERVATIONS
     ========================================================= */
  function initMemberReservations() {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    document.getElementById('mr-date').value = tomorrow;

    document.getElementById('member-table-picker').addEventListener('click', (e) => {
      const btn = e.target.closest('.table-seat-btn');
      if (!btn || btn.disabled) return;
      const tableNum = Number(btn.dataset.table);
      const zone = btn.dataset.zone;
      document.getElementById('mr-table-number').value = tableNum;
      document.getElementById('mr-zone').value = zone;
      document.getElementById('member-table-picker').innerHTML = UI.renderTableMap(tableNum, 'reserve');
    });

    document.getElementById('member-reservation-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = Store.addReservation({
        date: document.getElementById('mr-date').value,
        time: document.getElementById('mr-time').value,
        guests: document.getElementById('mr-guests').value,
        zone: document.getElementById('mr-zone').value,
        tableNumber: document.getElementById('mr-table-number').value || null,
        notes: document.getElementById('mr-notes').value
      });
      if (res.ok) {
        e.target.reset();
        document.getElementById('mr-date').value = tomorrow;
        document.getElementById('mr-table-number').value = '';
        renderMemberReservations();
        showToast(`Reservasi ${res.reservation.id} berhasil dikonfirmasi!`);
      }
    });

    document.getElementById('member-reservations-list').addEventListener('click', (e) => {
      const cancelBtn = e.target.closest('[data-cancel-rsv]');
      if (!cancelBtn) return;
      Store.cancelReservation(cancelBtn.dataset.cancelRsv);
      renderMemberReservations();
      showToast('Reservasi dibatalkan.');
    });
  }

  function renderMemberReservations() {
    const selectedTable = Number(document.getElementById('mr-table-number').value) || null;
    document.getElementById('member-table-picker').innerHTML = UI.renderTableMap(selectedTable, 'reserve');

    const user = Store.getCurrentUser();
    const list = user ? user.reservations : [];
    const el = document.getElementById('member-reservations-list');

    if (list.length === 0) {
      el.innerHTML = `<div class="empty-state"><h3>Belum Ada Reservasi</h3><p>Pilih tanggal dan meja untuk membuat reservasi pertama Anda.</p></div>`;
      return;
    }

    el.innerHTML = list
      .map(
        (r) => `
      <article class="history-card">
        <div class="history-top">
          <div>
            <strong>${UI.escapeHtml(r.id)} • ${UI.escapeHtml(r.zone)}</strong>
            <div class="muted" style="font-size:0.82rem;">${UI.escapeHtml(r.date)} pukul ${UI.escapeHtml(r.time)} WIB • ${
          r.guests
        } Tamu ${r.tableNumber ? '• Meja ' + String(r.tableNumber).padStart(2, '0') : ''}</div>
          </div>
          <span class="status-pill ${
            r.status === 'Dibatalkan' ? 'cancelled' : 'done'
          }">${UI.escapeHtml(r.status)}</span>
        </div>
        ${r.notes ? `<p class="muted" style="font-size:0.84rem;margin:0;">Catatan: ${UI.escapeHtml(r.notes)}</p>` : ''}
        ${
          r.status !== 'Dibatalkan'
            ? `<div class="history-foot"><span></span><button type="button" class="btn btn-ghost btn-sm" data-cancel-rsv="${r.id}">Batalkan Reservasi</button></div>`
            : ''
        }
      </article>`
      )
      .join('');
  }

  /* =========================================================
     MODAL CLOSING
     ========================================================= */
  function initModals() {
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.closeModal;
        document.getElementById(id).classList.add('hidden');
        if (id === 'qris-modal' && state.qrisTimerId) {
          clearInterval(state.qrisTimerId);
        }
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          backdrop.classList.add('hidden');
          if (backdrop.id === 'qris-modal' && state.qrisTimerId) {
            clearInterval(state.qrisTimerId);
          }
        }
      });
    });
  }
})();
