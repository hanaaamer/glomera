(function () {
  const PRODUCTS = window.GLOMERA_PRODUCTS || [];
  const BRANDS = window.GLOMERA_BRANDS || [];
  const I18N = window.GLOMERA_I18N || {};
  const VISUALS = window.GLOMERA_VISUALS;

  const state = {
    lang: localStorage.getItem('glomera_lang') || 'ar',
    brand: 'all',
    collection: 'all',
    gender: 'all',
    type: 'all',
    badge: 'all',
    sort: 'featured',
    search: '',
    visibleLimit: 24,
    cart: JSON.parse(localStorage.getItem('glomera_cart') || '[]'),
    wishlist: JSON.parse(localStorage.getItem('glomera_wishlist') || '[]'),
    giftWrap: false,
    selectedSizes: {}
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || key;
  }

  const BRAND_AR_MAP = {
    'ibraq': 'إبراق',
    'assaf': 'عساف',
    'dkhoni': 'دخوني',
    'lavern': 'لافيرن',
    'gissah': 'قصة',
    'lattafa': 'لطافة',
    'almajed for oud': 'الماجد للعود',
    'rasasi': 'رصاصي',
    'reef': 'ريف',
    'frensh avenue': 'فرينش أفينيو',
    'alezz': 'العز',
    'arabiyat prestige': 'عربيات برستيج',
    'arabian oud': 'العربية للعود',
    'afnan': 'أفنان',
    'zimaya': 'زيمايا',
    'abdul samad al qurashi': 'عبد الصمد القرشي',
    'ajmal': 'أجمل',
    'wadi alkhaleej': 'وادي الخليج',
    'al mas': 'الماس',
    'glomera': 'جلوميرا',
    'tirhalperfumes': 'جلوميرا'
  };

  function brandName(b) {
    const clean = (b || '').toLowerCase() === 'tirhalperfumes' ? 'GLOMERA' : b;
    if (state.lang === 'ar') {
      return BRAND_AR_MAP[(clean || '').toLowerCase()] || clean;
    }
    return clean;
  }

  function formatSize(sz) {
    if (state.lang === 'ar') {
      return (sz || '').replace(/\bml\b/gi, 'مل').replace(/Default Title/gi, 'قياسي');
    }
    return (sz || '').replace(/Default Title/gi, 'Standard');
  }

  function productName(p) {
    return state.lang === 'ar' ? p.nameAr : p.nameEn;
  }

  function formatPrice(val) {
    return `${val.toLocaleString(state.lang === 'ar' ? 'ar-EG' : 'en-US')} ${t('currency')}`;
  }

  function showToast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function applyLanguage() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    $('#langLabel').textContent = state.lang === 'ar' ? 'EN' : 'عربي';

    $$('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    $$('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });

    renderBrandCircles();
    renderHomeShelves();
    renderProducts();
    renderCart();
    renderWishlist();
  }

  function renderBrandCircles() {
    const row = $('#brandCirclesRow');
    if (row && BRANDS.length) {
      row.innerHTML = BRANDS.map((b) => `
        <a href="shop.html?brand=${encodeURIComponent(b.name)}" class="brand-circle-item">
          <div class="brand-circle-ring">
            <img src="${b.img}" alt="${brandName(b.name)}" loading="lazy" />
          </div>
          <span class="brand-circle-label">${brandName(b.name)}</span>
        </a>
      `).join('');
    }
    const ddMenu = $('#brandsDropdownMenu');
    if (ddMenu && BRANDS.length) {
      ddMenu.innerHTML = BRANDS.map((b) => `
        <a href="shop.html?brand=${encodeURIComponent(b.name)}" class="nav-dropdown-item">${brandName(b.name)}</a>
      `).join('');
    }
  }

  function buildProductCard(p) {
    const price = getProductPrice(p);
    const sizeLbl = getProductSizeLabel(p);
    const isWish = state.wishlist.includes(p.id);
    const badgeHtml = p.badge ? `<span class="badge badge-${p.badge}">${t('badge_' + p.badge)}</span>` : '';
    const sizeChips = p.sizes
      ? `<div class="size-variant-row">${p.sizes.map((s, idx) =>
          `<button type="button" class="size-chip ${(state.selectedSizes[p.id] || 0) === idx ? 'active' : ''}" data-size-id="${p.id}" data-size-idx="${idx}">${s.label}</button>`
        ).join('')}</div>`
      : '';
    const imgSrc = VISUALS.getProductImage(p);
    const fallbackSrc = VISUALS.getFallbackImage(p);

    return `
      <article class="product-card">
        <div class="product-media" data-quick-view="${p.id}">
          <div class="card-badges">${badgeHtml}</div>
          <button type="button" class="card-wishlist-btn ${isWish ? 'active' : ''}" data-wish="${p.id}" aria-label="Wishlist">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="${isWish ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </button>
          <img src="${imgSrc}" onerror="this.onerror=null;this.src='${fallbackSrc}'" alt="${productName(p)}" class="product-photo" loading="lazy" />
        </div>
        <div class="product-body">
          <div class="product-meta-row">
            <span class="product-brand">${brandName(p.brand)}</span>
            <span class="product-size-tag">${formatSize(sizeLbl)}</span>
          </div>
          <h3 class="product-title" data-quick-view="${p.id}">${productName(p)}</h3>
          ${sizeChips}
          <div class="product-footer">
            <div class="product-price-wrap">
              <span class="price-current">${formatPrice(price)}</span>
              ${p.oldPrice ? `<span class="price-old">${formatPrice(p.oldPrice)}</span>` : ''}
            </div>
            <button type="button" class="btn-add-inline" data-add-cart="${p.id}">+ ${t('add_to_cart')}</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderHomeShelves() {
    const container = $('#homeShelves');
    if (!container) return;

    const shelves = [
      { kicker: 'shelf_latest_kicker', title: 'shelf_latest_title', token: 'badge:new', items: PRODUCTS.filter(p => p.badge === 'new').slice(0, 4) },
      { kicker: 'shelf_best_kicker', title: 'shelf_best_title', token: 'badge:hot', items: PRODUCTS.filter(p => p.badge === 'hot').slice(0, 4) },
      { kicker: 'shelf_diamond_kicker', title: 'shelf_diamond_title', token: 'collection:diamond', items: PRODUCTS.filter(p => p.collection === 'diamond').slice(0, 4) },
      { kicker: 'shelf_tobacco_kicker', title: 'shelf_tobacco_title', token: 'collection:tobacco', items: PRODUCTS.filter(p => p.collection === 'tobacco').slice(0, 4) },
      { kicker: 'shelf_musk_kicker', title: 'shelf_musk_title', token: 'collection:musk', items: PRODUCTS.filter(p => p.collection === 'musk').slice(0, 4) },
      { kicker: 'shelf_assaf_kicker', title: 'shelf_assaf_title', token: 'brand:ASSAF', items: PRODUCTS.filter(p => p.brand.toLowerCase() === 'assaf' && !p.isBox).slice(0, 4) },
      { kicker: 'shelf_boxes_kicker', title: 'shelf_boxes_title', token: 'collection:boxes', items: PRODUCTS.filter(p => p.collection === 'boxes').slice(0, 4) }
    ];

    container.innerHTML = shelves.map((s, idx) => {
      const [tk, tv] = s.token.split(':');
      const shopUrl = `shop.html?${encodeURIComponent(tk)}=${encodeURIComponent(tv)}`;
      const shelfHtml = `
        <div class="shelf-section">
          <div class="shelf-header">
            <div class="shelf-title-wrap">
              <small>${t(s.kicker)}</small>
              <h2 class="display-font">${t(s.title)}</h2>
            </div>
            <div class="shelf-actions">
              <a href="${shopUrl}" class="shelf-view-all">${t('view_all')}</a>
            </div>
          </div>
          <div class="shelf-row">
            ${s.items.map(buildProductCard).join('')}
          </div>
        </div>
      `;

      if (idx === 1) {
        const diamondImg = (PRODUCTS.find(p => p.brand.toLowerCase() === 'ibraq' && p.collection === 'diamond' && p.image) || {}).image || 'assets/images/cat-diamond.jpg';
        const tobaccoImg = (PRODUCTS.find(p => p.brand.toLowerCase() === 'ibraq' && p.collection === 'tobacco' && p.image) || {}).image || 'assets/images/cat-tobacco.jpg';
        return shelfHtml + `
          <div class="dual-promo-grid">
            <div class="promo-block-card" data-quick="collection:diamond">
              <div class="promo-block-info">
                <small>${t('promo1_tag')}</small>
                <h3 class="display-font">${t('promo1_title')}</h3>
                <p>${t('promo1_desc')}</p>
                <span class="promo-link-pill">${t('promo_btn')}</span>
              </div>
              <div class="promo-block-thumb">
                <img src="${diamondImg}" alt="Diamond 150ml" loading="lazy" />
              </div>
            </div>
            <div class="promo-block-card promo-block-card--light" data-quick="collection:tobacco">
              <div class="promo-block-info">
                <small>${t('promo2_tag')}</small>
                <h3 class="display-font">${t('promo2_title')}</h3>
                <p>${t('promo2_desc')}</p>
                <span class="promo-link-pill">${t('promo_btn')}</span>
              </div>
              <div class="promo-block-thumb">
                <img src="${tobaccoImg}" alt="Tobacco 100ml" loading="lazy" />
              </div>
            </div>
          </div>
        `;
      }

      if (idx === 4) {
        return shelfHtml + `
          <div class="mid-promo-banner">
            <div class="mid-promo-text">
              <span class="hero-eyebrow" style="margin-bottom:8px;">${t('mid_banner_tag')}</span>
              <h3 class="display-font">${t('mid_banner_title')}</h3>
              <p>${t('mid_banner_desc')}</p>
              <button type="button" class="btn-gold" data-quick="brand:ASSAF">${t('promo_btn')}</button>
            </div>
          </div>
        `;
      }

      return shelfHtml;
    }).join('');
  }

  function getProductPrice(p) {
    if (p.sizes && p.sizes.length) {
      const idx = state.selectedSizes[p.id] || 0;
      return p.sizes[idx].price;
    }
    return p.price;
  }

  function getProductSizeLabel(p) {
    if (p.sizes && p.sizes.length) {
      const idx = state.selectedSizes[p.id] || 0;
      return p.sizes[idx].label;
    }
    return p.sizeLabel;
  }

  function getFilteredProducts() {
    const q = state.search.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (state.brand !== 'all' && p.brand.toLowerCase() !== state.brand.toLowerCase()) return false;
      if (state.collection !== 'all' && p.collection !== state.collection) return false;
      if (state.gender !== 'all' && p.gender !== state.gender) return false;
      if (state.type !== 'all' && p.type !== state.type) return false;
      if (state.badge !== 'all' && p.badge !== state.badge) return false;
      if (q) {
        const hay = `${p.nameEn} ${p.nameAr} ${p.brand} ${p.collection} ${p.sizeLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderProducts() {
    const list = getFilteredProducts();
    const visible = list.slice(0, state.visibleLimit);
    const grid = $('#productsGrid');
    const empty = $('#emptyState');
    const loadMore = $('#loadMoreWrap');

    $('#resultsMeta').textContent = `${t('showing')} ${visible.length} ${t('of')} ${list.length} ${t('items')}`;

    if (list.length === 0) {
      grid.innerHTML = '';
      empty.style.display = 'block';
      loadMore.style.display = 'none';
      return;
    }

    empty.style.display = 'none';
    loadMore.style.display = list.length > state.visibleLimit ? 'block' : 'none';

    grid.innerHTML = visible.map(buildProductCard).join('');
  }

  function saveCart() {
    localStorage.setItem('glomera_cart', JSON.stringify(state.cart));
    renderCart();
  }

  function addToCart(id) {
    const p = PRODUCTS.find((item) => item.id === id);
    if (!p) return;
    const sizeLbl = getProductSizeLabel(p);
    const price = getProductPrice(p);
    const existing = state.cart.find((c) => c.id === id && c.size === sizeLbl);
    if (existing) existing.qty += 1;
    else state.cart.push({ id, size: sizeLbl, price, qty: 1 });
    saveCart();
    showToast(t('toast_added'));
  }

  function renderCart() {
    const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const badge = $('#cartBadge');
    badge.textContent = totalCount;
    badge.dataset.count = totalCount;

    const body = $('#cartBody');
    const footer = $('#cartFooter');

    if (state.cart.length === 0) {
      body.innerHTML = `<p style="color:var(--ink-600);text-align:center;margin-top:40px;">${t('cart_empty')}</p>`;
      footer.style.display = 'none';
      return;
    }

    footer.style.display = 'block';
    body.innerHTML = state.cart.map((item, idx) => {
      const p = PRODUCTS.find((x) => x.id === item.id);
      if (!p) return '';
      return `
        <div class="cart-item">
          <div class="cart-item-thumb"><img src="${VISUALS.getProductImage(p)}" alt="${productName(p)}" /></div>
          <div class="cart-item-info">
            <div class="cart-item-title">${productName(p)}</div>
            <div class="cart-item-meta">${brandName(p.brand)} • ${formatSize(item.size)} • ${formatPrice(item.price)}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <div class="qty-controls">
                <button type="button" data-cart-dec="${idx}">-</button>
                <span>${item.qty}</span>
                <button type="button" data-cart-inc="${idx}">+</button>
              </div>
              <button type="button" data-cart-rem="${idx}" style="font-size:0.85rem;color:var(--badge-hot);">&times;</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    const subtotal = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0) + (state.giftWrap ? 50 : 0);
    $('#cartSubtotal').textContent = formatPrice(subtotal);
  }

  function toggleWishlist(id) {
    const idx = state.wishlist.indexOf(id);
    if (idx >= 0) {
      state.wishlist.splice(idx, 1);
      showToast(t('toast_wish_rem'));
    } else {
      state.wishlist.push(id);
      showToast(t('toast_wish_add'));
    }
    localStorage.setItem('glomera_wishlist', JSON.stringify(state.wishlist));
    renderProducts();
    renderWishlist();
  }

  function renderWishlist() {
    const badge = $('#wishlistBadge');
    badge.textContent = state.wishlist.length;
    badge.dataset.count = state.wishlist.length;

    const body = $('#wishlistBody');
    if (state.wishlist.length === 0) {
      body.innerHTML = `<p style="color:var(--ink-600);text-align:center;margin-top:40px;">${t('wishlist_empty')}</p>`;
      return;
    }

    body.innerHTML = state.wishlist.map((id) => {
      const p = PRODUCTS.find((x) => x.id === id);
      if (!p) return '';
      return `
        <div class="cart-item">
          <div class="cart-item-thumb"><img src="${VISUALS.getProductImage(p)}" alt="${productName(p)}" /></div>
          <div class="cart-item-info">
            <div class="cart-item-title">${productName(p)}</div>
            <div class="cart-item-meta">${brandName(p.brand)} • ${formatSize(getProductSizeLabel(p))} • ${formatPrice(getProductPrice(p))}</div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn-modern" style="padding:6px 14px;font-size:0.75rem;" data-add-cart="${p.id}">${t('add_to_cart')}</button>
              <button type="button" data-wish="${p.id}" style="font-size:0.9rem;color:var(--badge-hot);">&times;</button>
            </div>
          </div>
        </div>
      `;
    }).join('') + `<a href="wishlist.html" class="shelf-view-all" style="display:block;text-align:center;margin-top:14px;">${t('nav_wishlist')}</a>`;
  }

  function openQuickView(id) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return;
    $('#modalVisual').innerHTML = `<img src="${VISUALS.getProductImage(p)}" alt="${productName(p)}" />`;
    const n = p.notes;
    const notesHtml = n ? `
      <div class="notes-box">
        <strong style="display:block;margin-bottom:6px;color:var(--emerald-900);">${t('quick_view_notes')}</strong>
        <div><strong>${t('notes_top')}:</strong> ${state.lang === 'ar' ? n.topAr : n.topEn}</div>
        <div><strong>${t('notes_heart')}:</strong> ${state.lang === 'ar' ? n.heartAr : n.heartEn}</div>
        <div><strong>${t('notes_base')}:</strong> ${state.lang === 'ar' ? n.baseAr : n.baseEn}</div>
      </div>
    ` : '';

    $('#modalContent').innerHTML = `
      <span class="product-brand">${brandName(p.brand)} • ${formatSize(getProductSizeLabel(p))}</span>
      <h2 class="display-font" style="font-size:1.75rem;color:var(--accent-noir);">${productName(p)}</h2>
      <div class="price-current" style="font-size:1.35rem;">${formatPrice(getProductPrice(p))}</div>
      ${notesHtml}
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;">
        <button type="button" class="btn-gold" data-add-cart="${p.id}">${t('add_to_cart')}</button>
        <a href="product.html?id=${p.id}" class="shelf-view-all">${t('view_details')}</a>
      </div>
    `;
    $('#quickViewModal').classList.add('open');
  }

  function openDrawer(drawerId) {
    closeAllDrawers();
    $('#drawerBackdrop').classList.add('open');
    $(drawerId).classList.add('open');
  }

  function closeAllDrawers() {
    $('#drawerBackdrop').classList.remove('open');
    $$('.drawer').forEach((d) => d.classList.remove('open'));
  }

  function syncSegmentedButtons() {
    $$('[data-seg-brand]').forEach((b) => b.classList.toggle('active', b.dataset.segBrand === state.brand));
    $$('[data-seg-gender]').forEach((b) => b.classList.toggle('active', b.dataset.segGender === state.gender));
  }

  function resetAllFilters() {
    state.brand = 'all';
    state.collection = 'all';
    state.gender = 'all';
    state.type = 'all';
    state.badge = 'all';
    state.search = '';
    state.visibleLimit = 24;
    $('#searchInput').value = '';
    $('#clearSearchBtn').classList.remove('visible');
    syncActivePills('all');
    syncSegmentedButtons();
    renderProducts();
  }

  function applyQuickToken(token) {
    resetAllFilters();
    if (token !== 'all') {
      const [key, val] = token.split(':');
      state[key] = val;
    }
    syncActivePills(token);
    syncSegmentedButtons();
    renderProducts();
    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
  }

  function syncActivePills(token = 'all') {
    $$('#collectionPills .filter-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.pill === token);
    });
  }

  document.addEventListener('click', (e) => {
    const tEl = e.target;

    if (tEl.closest('[data-close-drawer]') || tEl === $('#drawerBackdrop')) {
      closeAllDrawers();
      return;
    }

    const segBrand = tEl.closest('[data-seg-brand]');
    if (segBrand) {
      state.brand = segBrand.dataset.segBrand;
      state.visibleLimit = 24;
      syncSegmentedButtons();
      renderProducts();
      return;
    }

    const segGender = tEl.closest('[data-seg-gender]');
    if (segGender) {
      state.gender = segGender.dataset.segGender;
      state.visibleLimit = 24;
      syncSegmentedButtons();
      renderProducts();
      return;
    }

    const sizeBtn = tEl.closest('[data-size-id]');
    if (sizeBtn) {
      state.selectedSizes[Number(sizeBtn.dataset.sizeId)] = Number(sizeBtn.dataset.sizeIdx);
      renderProducts();
      return;
    }

    const addBtn = tEl.closest('[data-add-cart]');
    if (addBtn) {
      e.stopPropagation();
      addToCart(Number(addBtn.dataset.addCart));
      return;
    }

    const wishBtn = tEl.closest('[data-wish]');
    if (wishBtn) {
      e.stopPropagation();
      toggleWishlist(Number(wishBtn.dataset.wish));
      return;
    }

    const qvEl = tEl.closest('[data-quick-view]');
    if (qvEl) {
      openQuickView(Number(qvEl.dataset.quickView));
      return;
    }

    const pill = tEl.closest('[data-pill]');
    if (pill) { applyQuickToken(pill.dataset.pill); return; }

    const quick = tEl.closest('[data-quick]');
    if (quick) {
      $$('.header-nav .nav-link').forEach((n) => n.classList.remove('active'));
      if (quick.classList.contains('nav-link')) quick.classList.add('active');
      applyQuickToken(quick.dataset.quick);
      return;
    }

    const dFilter = tEl.closest('[data-drawer-filter]');
    if (dFilter) {
      closeAllDrawers();
      applyQuickToken(dFilter.dataset.drawerFilter);
      return;
    }

    const inc = tEl.closest('[data-cart-inc]');
    if (inc) { state.cart[Number(inc.dataset.cartInc)].qty += 1; saveCart(); return; }
    const dec = tEl.closest('[data-cart-dec]');
    if (dec) {
      const i = Number(dec.dataset.cartDec);
      if (state.cart[i].qty > 1) state.cart[i].qty -= 1;
      else state.cart.splice(i, 1);
      saveCart();
      return;
    }
    const rem = tEl.closest('[data-cart-rem]');
    if (rem) { state.cart.splice(Number(rem.dataset.cartRem), 1); saveCart(); return; }
  });

  $('#openMenuBtn').addEventListener('click', () => openDrawer('#menuDrawer'));
  $('#toggleSearchBtn').addEventListener('click', () => {
    const wrap = $('#searchBarWrap');
    wrap.classList.toggle('open');
    if (wrap.classList.contains('open')) $('#searchInput').focus();
  });
  $('#openCartBtn').addEventListener('click', () => openDrawer('#cartDrawer'));
  $('#openWishlistBtn').addEventListener('click', () => openDrawer('#wishlistDrawer'));
  $('#closeModalBtn').addEventListener('click', () => $('#quickViewModal').classList.remove('open'));
  $('#quickViewModal').addEventListener('click', (e) => {
    if (e.target === $('#quickViewModal')) $('#quickViewModal').classList.remove('open');
  });

  $('#langToggleBtn').addEventListener('click', () => {
    state.lang = state.lang === 'ar' ? 'en' : 'ar';
    localStorage.setItem('glomera_lang', state.lang);
    $('#brandPrevBtn').addEventListener('click', () => {
    const row = $('#brandCirclesRow');
    const dir = document.documentElement.dir === 'rtl' ? 1 : -1;
    row.scrollBy({ left: dir * 320, behavior: 'smooth' });
  });

  $('#brandNextBtn').addEventListener('click', () => {
    const row = $('#brandCirclesRow');
    const dir = document.documentElement.dir === 'rtl' ? -1 : 1;
    row.scrollBy({ left: dir * 320, behavior: 'smooth' });
  });

  // Gentle back-and-forth (ping-pong) auto-carousel that pauses on hover
  (function initBrandAutoScroll() {
    const row = $('#brandCirclesRow');
    const wrap = $('#brandCarouselWrap');
    if (!row || !wrap) return;
    let paused = false;
    let stepDir = 1;
    wrap.addEventListener('mouseenter', () => { paused = true; });
    wrap.addEventListener('mouseleave', () => { paused = false; });
    wrap.addEventListener('touchstart', () => { paused = true; }, { passive: true });
    wrap.addEventListener('touchend', () => { paused = false; });

    setInterval(() => {
      if (paused) return;
      const maxScroll = row.scrollWidth - row.clientWidth;
      if (maxScroll <= 10) return;
      const isRtl = document.documentElement.dir === 'rtl';
      const current = Math.abs(row.scrollLeft);
      if (current >= maxScroll - 4) stepDir = -1;
      else if (current <= 4) stepDir = 1;
      const delta = (isRtl ? -1 : 1) * stepDir * 1.1;
      row.scrollLeft += delta;
    }, 24);
  })();

  applyLanguage();
  });

  $('#searchInput').addEventListener('input', (e) => {
    state.search = e.target.value;
    state.visibleLimit = 24;
    $('#clearSearchBtn').classList.toggle('visible', state.search.length > 0);
    renderProducts();
  });

  $('#clearSearchBtn').addEventListener('click', () => {
    state.search = '';
    $('#searchInput').value = '';
    $('#clearSearchBtn').classList.remove('visible');
    renderProducts();
  });

  $('#loadMoreBtn').addEventListener('click', () => { state.visibleLimit += 24; renderProducts(); });
  $('#resetFiltersBtn').addEventListener('click', resetAllFilters);
  $('#heroBoxesBtn').addEventListener('click', () => applyQuickToken('collection:boxes'));

  $('#giftWrapCheckbox').addEventListener('change', (e) => {
    state.giftWrap = e.target.checked;
    renderCart();
  });

  function showConfirmModal(message, onConfirm) {
    let modal = $('#glConfirmModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.className = 'modal-backdrop';
      modal.id = 'glConfirmModal';
      modal.style.zIndex = '220';
      document.body.appendChild(modal);
    }
    modal.innerHTML = `
      <div class="confirm-modal-card">
        <div class="confirm-modal-icon">&#9888;</div>
        <h3 class="display-font" style="font-size:1.3rem;color:var(--accent-noir);margin-bottom:8px;">${t('clear_cart')}</h3>
        <p style="font-size:0.9rem;color:var(--ink-muted);line-height:1.6;">${message}</p>
        <div class="confirm-modal-actions">
          <button type="button" class="btn-confirm-danger" id="glConfirmYes">${t('confirm_yes')}</button>
          <button type="button" class="btn-confirm-cancel" id="glConfirmNo">${t('confirm_cancel')}</button>
        </div>
      </div>
    `;
    modal.classList.add('open');
    const close = () => modal.classList.remove('open');
    modal.querySelector('#glConfirmNo').addEventListener('click', close);
    modal.addEventListener('click', (ev) => { if (ev.target === modal) close(); });
    modal.querySelector('#glConfirmYes').addEventListener('click', () => { close(); onConfirm(); });
  }

  $('#clearCartBtn').addEventListener('click', () => {
    showConfirmModal(t('confirm_clear_cart'), () => {
      state.cart = [];
      saveCart();
    });
  });

  if ($('#checkoutWhatsappBtn')) {
    $('#checkoutWhatsappBtn').addEventListener('click', () => {
      window.location.href = 'checkout.html';
    });
  }

  $('#brandPrevBtn').addEventListener('click', () => {
    const row = $('#brandCirclesRow');
    const dir = document.documentElement.dir === 'rtl' ? 1 : -1;
    row.scrollBy({ left: dir * 320, behavior: 'smooth' });
  });

  $('#brandNextBtn').addEventListener('click', () => {
    const row = $('#brandCirclesRow');
    const dir = document.documentElement.dir === 'rtl' ? -1 : 1;
    row.scrollBy({ left: dir * 320, behavior: 'smooth' });
  });

  // Gentle back-and-forth (ping-pong) auto-carousel that pauses on hover
  (function initBrandAutoScroll() {
    const row = $('#brandCirclesRow');
    const wrap = $('#brandCarouselWrap');
    if (!row || !wrap) return;
    let paused = false;
    let stepDir = 1;
    wrap.addEventListener('mouseenter', () => { paused = true; });
    wrap.addEventListener('mouseleave', () => { paused = false; });
    wrap.addEventListener('touchstart', () => { paused = true; }, { passive: true });
    wrap.addEventListener('touchend', () => { paused = false; });

    setInterval(() => {
      if (paused) return;
      const maxScroll = row.scrollWidth - row.clientWidth;
      if (maxScroll <= 10) return;
      const isRtl = document.documentElement.dir === 'rtl';
      const current = Math.abs(row.scrollLeft);
      if (current >= maxScroll - 4) stepDir = -1;
      else if (current <= 4) stepDir = 1;
      const delta = (isRtl ? -1 : 1) * stepDir * 1.1;
      row.scrollLeft += delta;
    }, 24);
  })();

  applyLanguage();
})();
