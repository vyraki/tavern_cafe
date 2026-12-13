/**
 * Tavern Cafe — Reusable UI Renderers, SVG Artworks & QRIS Generator
 */
window.Tavern = window.Tavern || {};

(function () {
  function formatIDR(num) {
    return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
  }

  function formatDate(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    return d.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const ICONS = {
    coffee: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>`,
    cup: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1.5 12a2 2 0 0 1-2 1.8h-5a2 2 0 0 1-2-1.8Z"/><path d="M5 8h14"/><path d="M12 2v6"/><path d="M12 2l3 2"/></svg>`,
    utensils: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`,
    croissant: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.6 13.11 5.79 9.7c.4-1.15 1.49-1.92 2.71-1.92h7c1.22 0 2.31.77 2.71 1.92l1.19 3.41a3 3 0 0 1-1.53 3.71l-1.52.76a2 2 0 0 1-2.25-.41l-1.1-1.1a1.4 1.4 0 0 0-2 0l-1.1 1.1a2 2 0 0 1-2.25.41l-1.52-.76a3 3 0 0 1-1.53-3.71Z"/><path d="M9.5 8v8"/><path d="M14.5 8v8"/></svg>`,
    sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>`,
    cart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>`,
    history: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>`,
    receipt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    wallet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
    table: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h18"/><path d="M5 7v11"/><path d="M19 7v11"/><path d="M12 7v11"/><path d="M2 13h4"/><path d="M18 13h4"/></svg>`,
    bike: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>`,
    wifi: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13a10 10 0 0 1 14 0"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M2 8.82a15 15 0 0 1 20 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>`,
    music: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    card: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`,
    cash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>`,
    qris: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    mapPin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`
  };

  function icon(name, cls = 'icon') {
    return `<span class="${cls}">${ICONS[name] || ICONS.sparkles}</span>`;
  }

  function renderDishArtwork(item) {
    const color = item.accent || '#C88A4B';
    if (item.category === 'coffee') {
      return `
        <svg viewBox="0 0 160 110" class="dish-svg" aria-hidden="true">
          <defs>
            <radialGradient id="g-${item.id}" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stop-color="${color}" stop-opacity="0.45"/>
              <stop offset="100%" stop-color="${color}" stop-opacity="0.05"/>
            </radialGradient>
          </defs>
          <circle cx="80" cy="58" r="46" fill="url(#g-${item.id})"/>
          <path class="steam-line steam-1" d="M68 32 Q64 22 70 14" stroke="#F6E6D0" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.7"/>
          <path class="steam-line steam-2" d="M80 30 Q84 20 79 11" stroke="#F6E6D0" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.8"/>
          <path class="steam-line steam-3" d="M92 32 Q96 23 90 15" stroke="#F6E6D0" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.65"/>
          <ellipse cx="80" cy="84" rx="34" ry="7" fill="rgba(0,0,0,0.28)"/>
          <path d="M54 42 H104 L98 76 C97 82 90 86 79 86 C68 86 61 82 60 76 Z" fill="${color}" stroke="#F6E6D0" stroke-width="2"/>
          <path d="M103 48 C115 48 116 66 101 68" fill="none" stroke="#F6E6D0" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="79" cy="42" rx="25" ry="6" fill="#EAD2B5"/>
          <path d="M71 42 Q79 37 87 42 Q79 46 71 42 Z" fill="#6F4E37" opacity="0.75"/>
        </svg>`;
    }
    if (item.category === 'non-coffee') {
      return `
        <svg viewBox="0 0 160 110" class="dish-svg" aria-hidden="true">
          <defs>
            <linearGradient id="ng-${item.id}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${color}" stop-opacity="0.9"/>
              <stop offset="100%" stop-color="#1E1815" stop-opacity="0.85"/>
            </linearGradient>
          </defs>
          <circle cx="80" cy="56" r="44" fill="${color}" opacity="0.18"/>
          <line x1="92" y1="14" x2="82" y2="62" stroke="#F7D794" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M58 34 H102 L95 86 C94 90 89 92 80 92 C71 92 66 90 65 86 Z" fill="url(#ng-${item.id})" stroke="rgba(255,255,255,0.65)" stroke-width="2"/>
          <ellipse cx="80" cy="34" rx="22" ry="5" fill="rgba(255,255,255,0.45)"/>
          <rect x="68" y="42" width="10" height="10" rx="2" fill="rgba(255,255,255,0.45)" transform="rotate(14 73 47)"/>
          <rect x="81" y="50" width="9" height="9" rx="2" fill="rgba(255,255,255,0.4)" transform="rotate(-12 85 54)"/>
          <circle cx="72" cy="70" r="3" fill="rgba(255,255,255,0.55)"/>
          <circle cx="88" cy="64" r="2.2" fill="rgba(255,255,255,0.6)"/>
        </svg>`;
    }
    if (item.category === 'food') {
      return `
        <svg viewBox="0 0 160 110" class="dish-svg" aria-hidden="true">
          <circle cx="80" cy="58" r="45" fill="${color}" opacity="0.18"/>
          <ellipse cx="80" cy="64" rx="44" ry="26" fill="#F4EDE4" stroke="#D8C3A5" stroke-width="2.5"/>
          <ellipse cx="80" cy="64" rx="34" ry="18" fill="#E6D7C3"/>
          <circle cx="72" cy="60" r="12" fill="${color}"/>
          <circle cx="90" cy="62" r="10" fill="#588157"/>
          <path d="M62 67 Q80 56 98 67" stroke="#F4A261" stroke-width="4" fill="none" stroke-linecap="round"/>
          <circle cx="80" cy="54" r="4" fill="#E9C46A"/>
        </svg>`;
    }
    return `
      <svg viewBox="0 0 160 110" class="dish-svg" aria-hidden="true">
        <circle cx="80" cy="56" r="44" fill="${color}" opacity="0.18"/>
        <path d="M48 72 L112 72 L104 86 L56 86 Z" fill="#EAD2B5" stroke="#C88A4B" stroke-width="2"/>
        <path d="M54 66 Q65 40 80 42 Q95 40 106 66 Z" fill="${color}" stroke="#F6E6D0" stroke-width="2"/>
        <path d="M68 48 Q74 60 66 68" stroke="#F6E6D0" stroke-width="1.8" fill="none" opacity="0.7"/>
        <path d="M80 44 Q85 58 80 68" stroke="#F6E6D0" stroke-width="1.8" fill="none" opacity="0.7"/>
        <path d="M92 48 Q88 60 94 68" stroke="#F6E6D0" stroke-width="1.8" fill="none" opacity="0.7"/>
      </svg>`;
  }

  function renderMenuCard(item, options = {}) {
    const showOrderAction = options.showOrderAction !== false;
    const cartItems = options.cartItems || [];
    const categoryLabel =
      item.category === 'coffee'
        ? 'Minuman Kopi'
        : item.category === 'non-coffee'
        ? 'Non-Coffee'
        : item.category === 'food'
        ? 'Makanan'
        : 'Snack';

    const variantsHtml = (item.variants || ['Regular'])
      .map(
        (v, idx) =>
          `<button type="button" class="variant-pill ${idx === 0 ? 'active' : ''}" data-variant="${escapeHtml(
            v
          )}">${escapeHtml(v)}</button>`
      )
      .join('');

    const itemTotalInCart = cartItems
      .filter((c) => c.id === item.id)
      .reduce((sum, c) => sum + c.qty, 0);

    const mediaHtml = item.photo
      ? `<img src="${escapeHtml(item.photo)}" alt="${escapeHtml(item.name)}" class="menu-photo" loading="lazy"
           onerror="this.style.display='none';this.nextElementSibling.style.display='block';" />
         <div class="dish-fallback" style="display:none;">${renderDishArtwork(item)}</div>`
      : renderDishArtwork(item);

    return `
      <article class="menu-card reveal" data-id="${item.id}" data-category="${item.category}">
        <div class="menu-card-media" style="--card-accent:${item.accent}">
          ${mediaHtml}
          <div class="media-scrim"></div>
          ${item.badge ? `<span class="menu-badge">${escapeHtml(item.badge)}</span>` : ''}
          <span class="menu-rating">${icon('star', 'icon-xs')} ${item.rating.toFixed(1)}</span>
          ${itemTotalInCart > 0 ? `<span class="in-cart-chip">${itemTotalInCart} di keranjang</span>` : ''}
        </div>
        <div class="menu-card-body">
          <div class="menu-meta-row">
            <span class="menu-cat-tag">${categoryLabel}</span>
            <span class="menu-cal">${escapeHtml(item.calories)}</span>
          </div>
          <h3 class="menu-title">${escapeHtml(item.name)}</h3>
          <p class="menu-desc">${escapeHtml(item.desc)}</p>
          <div class="variant-row" role="group" aria-label="Pilihan varian">
            ${variantsHtml}
          </div>
          <div class="menu-footer">
            <div class="menu-price">${formatIDR(item.price)}</div>
            ${
              showOrderAction
                ? itemTotalInCart > 0
                  ? `<div class="card-qty-ctrl">
                       <button type="button" class="card-qty-btn" data-card-delta="-1" data-item-id="${item.id}" aria-label="Kurangi">−</button>
                       <span class="card-qty-val">${itemTotalInCart}</span>
                       <button type="button" class="card-qty-btn" data-card-delta="1" data-item-id="${item.id}" aria-label="Tambah">+</button>
                     </div>`
                  : `<button type="button" class="btn btn-primary btn-sm add-cart-btn" data-add-id="${item.id}">
                      ${icon('plus', 'icon-xs')} Pesan
                     </button>`
                : ''
            }
          </div>
        </div>
      </article>
    `;
  }

  /**
   * Generates a crisp deterministic QRIS-style SVG matrix
   */
  function renderQrisSvg(seedText, amount) {
    const size = 25;
    let hash = 2166136261;
    const seed = `${seedText}-${amount}-TAVERN`;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    function isFinder(r, c, fr, fc) {
      return r >= fr && r < fr + 7 && c >= fc && c < fc + 7;
    }

    function finderVal(r, c, fr, fc) {
      const dr = r - fr;
      const dc = c - fc;
      if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return 1;
      if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return 1;
      return 0;
    }

    let rects = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        // Leave center 5x5 open for Tavern QRIS emblem
        if (r >= 10 && r <= 14 && c >= 10 && c <= 14) continue;

        let filled = 0;
        if (isFinder(r, c, 0, 0)) filled = finderVal(r, c, 0, 0);
        else if (isFinder(r, c, 0, size - 7)) filled = finderVal(r, c, 0, size - 7);
        else if (isFinder(r, c, size - 7, 0)) filled = finderVal(r, c, size - 7, 0);
        else if ((r === 7 && c < 8) || (c === 7 && r < 8)) filled = 0;
        else if ((r === 7 && c >= size - 8) || (c === size - 8 && r < 8)) filled = 0;
        else if ((r === size - 8 && c < 8) || (c === 7 && r >= size - 8)) filled = 0;
        else {
          hash = Math.imul(hash ^ (r * 31 + c * 17), 16777619);
          filled = ((hash >>> 0) % 10) < 5 ? 1 : 0;
        }
        if (filled) {
          rects += `<rect x="${c * 8 + 12}" y="${r * 8 + 12}" width="7" height="7" rx="1.2" fill="#18120E"/>`;
        }
      }
    }

    return `
      <svg viewBox="0 0 224 224" class="qris-svg" role="img" aria-label="Kode QRIS Tavern Cafe">
        <rect x="0" y="0" width="224" height="224" rx="14" fill="#FFFFFF"/>
        ${rects}
        <rect x="92" y="92" width="40" height="40" rx="8" fill="#18120E"/>
        <text x="112" y="117" text-anchor="middle" fill="#D99B52" font-family="Georgia, serif" font-weight="bold" font-size="16">T</text>
      </svg>
    `;
  }

  function renderTableMap(selectedTable, mode = 'select') {
    const tables = window.Tavern.TABLES || [];
    return `
      <div class="table-map-grid">
        ${tables
          .map((t) => {
            const isOccupied = t.status === 'occupied';
            const isSelected = Number(selectedTable) === t.number;
            return `
              <button type="button"
                class="table-seat-btn ${isOccupied ? 'occupied' : 'available'} ${isSelected ? 'selected' : ''}"
                data-table="${t.number}"
                data-zone="${escapeHtml(t.zone)}"
                ${isOccupied && mode === 'reserve' ? 'disabled' : ''}>
                <span class="table-num">Meja ${String(t.number).padStart(2, '0')}</span>
                <span class="table-zone">${escapeHtml(t.zone)}</span>
                <span class="table-cap">${t.seats} Kursi</span>
              </button>
            `;
          })
          .join('')}
      </div>
    `;
  }

  window.Tavern.UI = {
    formatIDR,
    formatDate,
    escapeHtml,
    icon,
    renderMenuCard,
    renderQrisSvg,
    renderTableMap
  };
})();
