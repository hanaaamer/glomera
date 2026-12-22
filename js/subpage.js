(function () {
  const PRODUCTS = window.GLOMERA_PRODUCTS || [];
  const BRANDS = window.GLOMERA_BRANDS || [];
  const I18N = window.GLOMERA_I18N || {};
  const VISUALS = window.GLOMERA_VISUALS;

  let lang = localStorage.getItem('glomera_lang') || 'ar';
  let cart = JSON.parse(localStorage.getItem('glomera_cart') || '[]');
  let wishlist = JSON.parse(localStorage.getItem('glomera_wishlist') || '[]');
  let giftWrap = localStorage.getItem('glomera_giftwrap') === '1';
  let discountPct = Number(localStorage.getItem('glomera_discount') || 0);
  let selectedSizeIdx = 0;

  const BRAND_AR_MAP = {
    'ibraq': 'إبراق', 'assaf': 'عساف', 'dkhoni': 'دخوني', 'lavern': 'لافيرن',
    'gissah': 'قصة', 'lattafa': 'لطافة', 'almajed for oud': 'الماجد للعود', 'rasasi': 'رصاصي',
    'reef': 'ريف', 'frensh avenue': 'فرينش أفينيو', 'alezz': 'العز',
    'arabiyat prestige': 'عربيات برستيج', 'arabian oud': 'العربية للعود', 'afnan': 'أفنان',
    'zimaya': 'زيمايا', 'abdul samad al qurashi': 'عبد الصمد القرشي', 'ajmal': 'أجمل',
    'wadi alkhaleej': 'وادي الخليج', 'al mas': 'الماس', 'glomera': 'جلوميرا', 'tirhalperfumes': 'جلوميرا'
  };

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  function t(k) { return (I18N[lang] && I18N[lang][k]) || k; }
  function matchesBrand(p, targetBrand) {
    if (!targetBrand || targetBrand === 'all') return true;
    const tb = targetBrand.toLowerCase();
    if ((p.brand || '').toLowerCase() === tb) return true;
    const aliases = {
      'lavern': ['laverne', 'lavern'],
      'dkhoni': ['dkhoon', 'dkhoni'],
      'frensh avenue': ['french avenue', 'frensh avenue'],
      'almajed for oud': ['almajed', 'majed'],
      'abdul samad al qurashi': ['qurashi', 'abdul samad'],
      'arabiyat prestige': ['arabiyat']
    };
    const hay = `${p.nameEn} ${p.nameAr} ${p.brand}`.toLowerCase();
    if (hay.includes(tb)) return true;
    if (aliases[tb]) return aliases[tb].some((a) => hay.includes(a));
    return false;
  }
  function renderBrandsDropdown() {
    const ddMenu = $('#brandsDropdownMenu');
    if (ddMenu && BRANDS.length) {
      ddMenu.innerHTML = BRANDS.map((b) => `
        <a href="shop.html?brand=${encodeURIComponent(b.name)}" class="nav-dropdown-item">${brandName(b.name)}</a>
      `).join('');
    }
  }
  function brandName(b) {
    const clean = (b || '').toLowerCase() === 'tirhalperfumes' ? 'GLOMERA' : b;
    return lang === 'ar' ? (BRAND_AR_MAP[(clean || '').toLowerCase()] || clean) : clean;
  }
  function productName(p) { return lang === 'ar' ? p.nameAr : p.nameEn; }
  function formatSize(sz) { return lang === 'ar' ? (sz || '').replace(/\bml\b/gi, 'مل').replace(/Default Title/gi, 'قياسي') : (sz || '').replace(/Default Title/gi, 'Standard'); }
  function formatPrice(val) { return `${Number(val).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')} ${t('currency')}`; }

  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function updateBadges() {
    const cCount = cart.reduce((s, i) => s + i.qty, 0);
    const cb = $('#cartBadge');
    if (cb) { cb.textContent = cCount; cb.dataset.count = cCount; }
    const wb = $('#wishlistBadge');
    if (wb) { wb.textContent = wishlist.length; wb.dataset.count = wishlist.length; }
  }

  function saveCart() {
    localStorage.setItem('glomera_cart', JSON.stringify(cart));
    updateBadges();
  }

  function addToCart(id, customSize, customPrice) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return;
    const size = customSize || (p.sizes && p.sizes.length ? p.sizes[0].label : p.sizeLabel);
    const price = customPrice || (p.sizes && p.sizes.length ? p.sizes[0].price : p.price);
    const existing = cart.find((c) => c.id === id && c.size === size);
    if (existing) existing.qty += 1;
    else cart.push({ id, size, price, qty: 1 });
    saveCart();
    showToast(t('toast_added'));
  }

  function toggleWishlist(id) {
    const idx = wishlist.indexOf(id);
    if (idx >= 0) { wishlist.splice(idx, 1); showToast(t('toast_wish_rem')); }
    else { wishlist.push(id); showToast(t('toast_wish_add')); }
    localStorage.setItem('glomera_wishlist', JSON.stringify(wishlist));
    updateBadges();
  }

  function buildCard(p) {
    const isWish = wishlist.includes(p.id);
    const imgSrc = VISUALS ? VISUALS.getProductImage(p) : (p.image || 'assets/images/cat-diamond.jpg');
    const fallbackSrc = VISUALS ? VISUALS.getFallbackImage(p) : 'assets/images/cat-diamond.jpg';
    const badgeHtml = p.badge ? `<span class="badge badge-${p.badge}">${t('badge_' + p.badge)}</span>` : '';
    return `
      <article class="product-card">
        <div class="product-media">
          <div class="card-badges">${badgeHtml}</div>
          <button type="button" class="card-wishlist-btn ${isWish ? 'active' : ''}" data-sp-wish="${p.id}" aria-label="Wishlist">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="${isWish ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </button>
          <a href="product.html?id=${p.id}" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;">
            <img src="${imgSrc}" onerror="this.onerror=null;this.src='${fallbackSrc}'" alt="${productName(p)}" class="product-photo" loading="lazy" />
          </a>
        </div>
        <div class="product-body">
          <div class="product-meta-row">
            <span class="product-brand">${brandName(p.brand)}</span>
            <span class="product-size-tag">${formatSize(p.sizeLabel)}</span>
          </div>
          <a href="product.html?id=${p.id}" class="product-title">${productName(p)}</a>
          <div class="product-footer">
            <div class="product-price-wrap">
              <span class="price-current">${formatPrice(p.price)}</span>
              ${p.oldPrice ? `<span class="price-old">${formatPrice(p.oldPrice)}</span>` : ''}
            </div>
            <button type="button" class="btn-add-inline" data-sp-add="${p.id}">+ ${t('add_to_cart')}</button>
          </div>
        </div>
      </article>
    `;
  }

  // ---------- 1. SHOP PAGE (shop.html) ----------
  const shopState = { brand: 'all', collection: 'all', gender: 'all', badge: 'all', search: '', maxPrice: 6000, sort: 'featured', limit: 24 };
  function initShopParams() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('brand')) shopState.brand = params.get('brand');
    if (params.get('collection')) shopState.collection = params.get('collection');
    if (params.get('gender')) shopState.gender = params.get('gender');
    if (params.get('badge')) shopState.badge = params.get('badge');
    if (params.get('q')) shopState.search = params.get('q');
  }

  function renderShopPage() {
    if (!$('#shopProductsGrid')) return;
    const brandList = $('#shopBrandFilters');
    const colList = $('#shopCollectionFilters');
    const genList = $('#shopGenderFilters');

    const uniqueBrands = ['all', ...BRANDS.map((b) => b.name)];
    brandList.innerHTML = uniqueBrands.map((b) =>
      `<button type="button" class="filter-chip-btn ${shopState.brand.toLowerCase() === b.toLowerCase() ? 'active' : ''}" data-shop-brand="${b}">${b === 'all' ? t('filter_brand_all') : brandName(b)}</button>`
    ).join('');

    const cols = [
      { id: 'all', label: t('pill_all') },
      { id: 'diamond', label: t('pill_diamond') },
      { id: 'tobacco', label: t('pill_tobacco') },
      { id: 'musk', label: t('pill_musk') },
      { id: 'boxes', label: t('pill_boxes') }
    ];
    colList.innerHTML = cols.map((c) =>
      `<button type="button" class="filter-chip-btn ${shopState.collection === c.id ? 'active' : ''}" data-shop-col="${c.id}">${c.label}</button>`
    ).join('');

    const gens = [
      { id: 'all', label: t('filter_gender_all') },
      { id: 'men', label: t('gender_men') },
      { id: 'women', label: t('gender_women') },
      { id: 'unisex', label: t('gender_unisex') }
    ];
    genList.innerHTML = gens.map((g) =>
      `<button type="button" class="filter-chip-btn ${shopState.gender === g.id ? 'active' : ''}" data-shop-gen="${g.id}">${g.label}</button>`
    ).join('');

    const q = shopState.search.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      if (shopState.brand !== 'all' && !matchesBrand(p, shopState.brand)) return false;
      if (shopState.collection !== 'all' && p.collection !== shopState.collection) return false;
      if (shopState.gender !== 'all' && p.gender !== shopState.gender) return false;
      if (shopState.badge !== 'all' && p.badge !== shopState.badge) return false;
      if (p.price > shopState.maxPrice) return false;
      if (q && !`${p.nameEn} ${p.nameAr} ${p.brand} ${p.sizeLabel}`.toLowerCase().includes(q)) return false;
      return true;
    });

    if (shopState.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (shopState.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (shopState.sort === 'name') list.sort((a, b) => productName(a).localeCompare(productName(b), lang));

    const visible = list.slice(0, shopState.limit);
    $('#shopResultsMeta').textContent = `${t('showing')} ${visible.length} ${t('of')} ${list.length} ${t('items')}`;
    $('#shopMaxPriceVal').textContent = formatPrice(shopState.maxPrice);

    const grid = $('#shopProductsGrid');
    const empty = $('#shopEmptyState');
    const more = $('#shopLoadMoreWrap');
    if (list.length === 0) {
      grid.innerHTML = '';
      empty.style.display = 'block';
      more.style.display = 'none';
    } else {
      empty.style.display = 'none';
      grid.innerHTML = visible.map(buildCard).join('');
      more.style.display = list.length > shopState.limit ? 'block' : 'none';
    }
  }

  // ---------- 2. BRANDS PAGE (brands.html) ----------
  function renderBrandsPage() {
    const root = $('#brandsDirectoryRoot');
    if (!root) return;
    root.innerHTML = BRANDS.map((b) => {
      const cnt = PRODUCTS.filter((p) => matchesBrand(p, b.name)).length;
      const subText = cnt > 0 ? `${cnt} ${t('products_count')}` : t('promo_btn');
      return `
        <a href="shop.html?brand=${encodeURIComponent(b.name)}" class="brand-dir-card">
          <div class="brand-dir-logo"><img src="${b.img}" alt="${brandName(b.name)}" loading="lazy" /></div>
          <h3 class="display-font" style="font-size:1.2rem;color:var(--accent-noir);">${brandName(b.name)}</h3>
          <span style="font-size:0.82rem;color:var(--gold-500);font-weight:700;">${subText}</span>
        </a>
      `;
    }).join('');
  }

  // ---------- 3. CATEGORIES PAGE (categories.html) ----------
  function renderCategoriesPage() {
    const root = $('#categoriesDirectoryRoot');
    if (!root) return;
    const cats = [
      { title: t('pill_diamond'), sub: 'IBRAQ • 150 ML', href: 'shop.html?collection=diamond' },
      { title: t('pill_tobacco'), sub: 'IBRAQ • 100 ML', href: 'shop.html?collection=tobacco' },
      { title: t('pill_musk'), sub: 'IBRAQ • 75 ML', href: 'shop.html?collection=musk' },
      { title: t('pill_boxes'), sub: 'GLOMERA', href: 'shop.html?collection=boxes' },
      { title: t('gender_men'), sub: 'FOR MEN', href: 'shop.html?gender=men' },
      { title: t('gender_women'), sub: 'FOR WOMEN', href: 'shop.html?gender=women' },
      { title: t('gender_unisex'), sub: 'UNISEX', href: 'shop.html?gender=unisex' },
      { title: t('pill_hot'), sub: 'BEST SELLERS', href: 'shop.html?badge=hot' },
      { title: t('pill_sale'), sub: 'SPECIAL OFFERS', href: 'shop.html?badge=sale' }
    ];
    root.innerHTML = cats.map((c) => `
      <a href="${c.href}" class="info-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
        <div>
          <span class="product-brand">${c.sub}</span>
          <h3 class="display-font" style="font-size:1.5rem;margin-top:6px;">${c.title}</h3>
        </div>
        <span class="shelf-view-all" style="align-self:flex-start;">${t('view_all')}</span>
      </a>
    `).join('');
  }

  function renderStepper(activeStep) {
    return `
      <div class="checkout-stepper">
        <span class="step-pill ${activeStep === 1 ? 'active' : ''}">${t('step_cart')}</span>
        <span class="step-sep">&rsaquo;</span>
        <span class="step-pill ${activeStep === 2 ? 'active' : ''}">${t('step_checkout')}</span>
        <span class="step-sep">&rsaquo;</span>
        <span class="step-pill ${activeStep === 3 ? 'active' : ''}">${t('step_done')}</span>
      </div>
    `;
  }

  // ---------- 4. CART PAGE (cart.html) ----------
  function renderCartPage() {
    const root = $('#cartPageRoot');
    if (!root) return;
    if (cart.length === 0) {
      root.innerHTML = `
        <div class="empty-state">
          <h3>${t('cart_empty')}</h3>
          <a href="shop.html" class="btn-gold" style="margin-top:18px;">${t('continue_shopping')}</a>
        </div>
      `;
      return;
    }
    const itemsSubtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const discountAmt = discountPct ? Math.round(itemsSubtotal * (discountPct / 100)) : 0;
    const total = itemsSubtotal - discountAmt + (giftWrap ? 50 : 0);
    const shipPct = Math.min(100, Math.round((itemsSubtotal / 3000) * 100));
    root.innerHTML = `
      ${renderStepper(1)}
      <div class="cart-page-grid">
        <div>
          <div class="free-ship-banner">
            <div>${itemsSubtotal >= 3000 ? '&#10024; ' + t('free_ship_unlocked') : t('free_ship_away')}</div>
            <div class="free-ship-bar"><div class="free-ship-fill" style="width:${shipPct}%;"></div></div>
          </div>
          <div class="cart-page-list">
            ${cart.map((item, idx) => {
              const p = PRODUCTS.find((x) => x.id === item.id);
              if (!p) return '';
              const imgSrc = VISUALS ? VISUALS.getProductImage(p) : (p.image || 'assets/images/cat-diamond.jpg');
              return `
                <div class="cart-page-row">
                  <div class="cart-page-thumb"><img src="${imgSrc}" alt="${productName(p)}" /></div>
                  <div style="flex:1;min-width:140px;">
                    <div class="product-brand">${brandName(p.brand)} • ${formatSize(item.size)}</div>
                    <a href="product.html?id=${p.id}" style="font-weight:700;font-size:1.02rem;color:var(--accent-noir);">${productName(p)}</a>
                    <div style="font-size:0.84rem;color:var(--ink-muted);margin-top:2px;">${formatPrice(item.price)}</div>
                  </div>
                  <div class="qty-controls">
                    <button type="button" data-cp-dec="${idx}">-</button>
                    <span>${item.qty}</span>
                    <button type="button" data-cp-inc="${idx}">+</button>
                  </div>
                  <div style="font-weight:800;color:var(--accent-noir);min-width:84px;text-align:end;">${formatPrice(item.price * item.qty)}</div>
                  <button type="button" data-cp-rem="${idx}" style="font-size:1.3rem;color:var(--badge-hot);padding:4px 6px;">&times;</button>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="summary-box">
          <h3 class="display-font" style="font-size:1.5rem;color:var(--accent-noir);">${t('order_summary')}</h3>
          <label class="gift-wrap-toggle">
            <input type="checkbox" id="pageGiftWrap" ${giftWrap ? 'checked' : ''} />
            <span>${t('gift_wrap_option')}</span>
          </label>
          <div class="promo-input-row">
            <input type="text" id="cartPromoInput" class="form-input" placeholder="${t('discount_placeholder')}" />
            <button type="button" id="cartPromoBtn" class="promo-apply-btn">${t('apply_btn')}</button>
          </div>
          <div class="summary-line"><span>${t('subtotal')}</span><span>${formatPrice(itemsSubtotal)}</span></div>
          ${discountAmt ? `<div class="summary-line" style="color:#15733e;"><span>${t('discount_label')}</span><span>-${formatPrice(discountAmt)}</span></div>` : ''}
          <div class="summary-line"><span>${t('shipping_fee')}</span><span>${itemsSubtotal >= 3000 ? '&#10003;' : t('shipping_free')}</span></div>
          <div class="summary-total"><span>${t('total_label')}</span><span>${formatPrice(total)}</span></div>
          <a href="checkout.html" class="btn-gold" style="width:100%;margin-top:4px;">${t('proceed_checkout')}</a>
          <a href="shop.html" class="shelf-view-all" style="text-align:center;">${t('continue_shopping')}</a>
        </div>
      </div>
    `;
    $('#pageGiftWrap').addEventListener('change', (e) => {
      giftWrap = e.target.checked;
      localStorage.setItem('glomera_giftwrap', giftWrap ? '1' : '0');
      renderCartPage();
    });
    $('#cartPromoBtn').addEventListener('click', () => {
      const code = ($('#cartPromoInput').value || '').trim().toUpperCase();
      if (code === 'GLOMERA10') { discountPct = 10; localStorage.setItem('glomera_discount', '10'); showToast(t('discount_applied')); renderCartPage(); }
      else { showToast(t('discount_invalid')); }
    });
  }

  // ---------- 5. CHECKOUT PAGE (checkout.html) ----------
  function renderCheckoutPage() {
    const root = $('#checkoutPageRoot');
    if (!root) return;
    if (cart.length === 0) {
      root.innerHTML = `
        <div class="empty-state">
          <h3>${t('cart_empty')}</h3>
          <a href="shop.html" class="btn-gold" style="margin-top:18px;">${t('continue_shopping')}</a>
        </div>
      `;
      return;
    }
    const itemsSubtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const discountAmt = discountPct ? Math.round(itemsSubtotal * (discountPct / 100)) : 0;
    const total = itemsSubtotal - discountAmt + (giftWrap ? 50 : 0);
    root.innerHTML = `
      ${renderStepper(2)}
      <div class="cart-page-grid">
        <form id="checkoutForm" style="display:flex;flex-direction:column;gap:20px;">
          <div class="checkout-card-block">
            <h3 class="display-font" style="font-size:1.35rem;color:var(--accent-noir);">${t('step_01_shipping')}</h3>
            <div class="form-row-2">
              <input type="text" id="coName" class="form-input" placeholder="${t('form_name')}" required />
              <input type="tel" id="coPhone" class="form-input" placeholder="${t('form_phone')}" required />
            </div>
            <div class="form-row-2">
              <input type="text" id="coCity" class="form-input" placeholder="${t('form_city')}" required />
              <input type="text" id="coAddress" class="form-input" placeholder="${t('form_address')}" required />
            </div>
            <textarea id="coNotes" rows="2" class="form-input" placeholder="${t('form_notes')}"></textarea>
          </div>

          <div class="checkout-card-block">
            <h3 class="display-font" style="font-size:1.35rem;color:var(--accent-noir);">${t('step_02_payment')}</h3>
            <div class="payment-accordion" id="paymentAccordion">
              <div class="payment-acc-item">
                <label class="payment-acc-header active">
                  <input type="radio" name="pay" value="cod" checked />
                  <span>${t('pay_cod')}</span>
                </label>
              </div>
              <div class="payment-acc-item">
                <label class="payment-acc-header">
                  <input type="radio" name="pay" value="instapay" />
                  <span>${t('pay_instapay')}</span>
                </label>
                <div class="payment-acc-body" id="accBodyInstapay">
                  <div style="margin-bottom:10px;font-weight:700;color:#15733e;">&#9989; ${t('pay_instapay_free')}</div>
                  <div style="margin-bottom:10px;">
                    <div>&#128204; ${t('pay_transfer_to')}</div>
                    <div style="font-weight:800;font-size:1rem;direction:ltr;display:inline-block;">01000000000</div>
                    <button type="button" class="copy-num-btn" data-copy-num="01000000000">${t('copy_btn')}</button>
                  </div>
                  <div style="border-top:1px dashed rgba(11,38,41,0.18);padding-top:10px;">
                    <div>&#9888;&#65039; ${t('pay_send_receipt')}</div>
                    <div style="font-weight:800;direction:ltr;display:inline-block;">01000000000</div>
                  </div>
                </div>
              </div>
              <div class="payment-acc-item">
                <label class="payment-acc-header">
                  <input type="radio" name="pay" value="wallet" />
                  <span>${t('pay_wallet')}</span>
                </label>
                <div class="payment-acc-body" id="accBodyWallet">
                  <div style="margin-bottom:10px;font-weight:700;color:#15733e;">&#9989; ${t('pay_wallet_free')}</div>
                  <div style="margin-bottom:10px;">
                    <div>&#128204; ${t('pay_transfer_to')}</div>
                    <div style="font-weight:800;font-size:1rem;direction:ltr;display:inline-block;">01000000000</div>
                    <button type="button" class="copy-num-btn" data-copy-num="01000000000">${t('copy_btn')}</button>
                  </div>
                  <div style="border-top:1px dashed rgba(11,38,41,0.18);padding-top:10px;">
                    <div>&#9888;&#65039; ${t('pay_send_receipt')}</div>
                    <div style="font-weight:800;direction:ltr;display:inline-block;">01000000000</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="checkout-card-block">
            <h3 class="display-font" style="font-size:1.35rem;color:var(--accent-noir);">${t('step_03_billing')}</h3>
            <div class="payment-accordion" id="billingAccordion">
              <div class="payment-acc-item">
                <label class="payment-acc-header active">
                  <input type="radio" name="billing" value="same" checked />
                  <span>${t('billing_same')}</span>
                </label>
              </div>
              <div class="payment-acc-item">
                <label class="payment-acc-header">
                  <input type="radio" name="billing" value="diff" />
                  <span>${t('billing_diff')}</span>
                </label>
                <div class="payment-acc-body" id="accBodyBilling">
                  <input type="text" class="form-input" placeholder="${t('form_address')}" />
                </div>
              </div>
            </div>
            <button type="submit" class="btn-gold" style="width:100%;margin-top:6px;padding:16px;font-size:1rem;">${t('place_order_wa')}</button>
          </div>
        </form>

        <div class="summary-box">
          <h3 class="display-font" style="font-size:1.5rem;color:var(--accent-noir);">${t('order_summary')}</h3>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${cart.map((item) => {
              const p = PRODUCTS.find((x) => x.id === item.id);
              if (!p) return '';
              const imgSrc = VISUALS ? VISUALS.getProductImage(p) : (p.image || 'assets/images/cat-diamond.jpg');
              return `
                <div class="co-mini-item">
                  <div class="co-mini-thumb">
                    <img src="${imgSrc}" alt="${productName(p)}" />
                    <span class="co-mini-qty">${item.qty}</span>
                  </div>
                  <div style="flex:1;min-width:0;">
                    <div style="font-weight:700;font-size:0.88rem;color:var(--accent-noir);">${productName(p)}</div>
                    <div style="font-size:0.76rem;color:var(--ink-muted);">${brandName(p.brand)} • ${formatSize(item.size)}</div>
                  </div>
                  <div style="font-weight:800;font-size:0.9rem;color:var(--accent-noir);">${formatPrice(item.price * item.qty)}</div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="promo-input-row">
            <input type="text" id="coPromoInput" class="form-input" placeholder="${t('discount_placeholder')}" />
            <button type="button" id="coPromoBtn" class="promo-apply-btn">${t('apply_btn')}</button>
          </div>
          <div class="summary-line"><span>${t('subtotal')}</span><span>${formatPrice(itemsSubtotal)}</span></div>
          ${giftWrap ? `<div class="summary-line"><span>${t('gift_wrap_option')}</span><span>${formatPrice(50)}</span></div>` : ''}
          ${discountAmt ? `<div class="summary-line" style="color:#15733e;"><span>${t('discount_label')}</span><span>-${formatPrice(discountAmt)}</span></div>` : ''}
          <div class="summary-total"><span>${t('total_label')}</span><span>${formatPrice(total)}</span></div>
        </div>
      </div>
    `;
    $('#coPromoBtn').addEventListener('click', () => {
      const code = ($('#coPromoInput').value || '').trim().toUpperCase();
      if (code === 'GLOMERA10') { discountPct = 10; localStorage.setItem('glomera_discount', '10'); showToast(t('discount_applied')); renderCheckoutPage(); }
      else { showToast(t('discount_invalid')); }
    });
    $$('input[name="pay"]').forEach((r) => {
      r.addEventListener('change', () => {
        $$('#paymentAccordion .payment-acc-header').forEach((h) => h.classList.remove('active'));
        r.closest('.payment-acc-header').classList.add('active');
        $('#accBodyInstapay').classList.toggle('open', r.value === 'instapay');
        $('#accBodyWallet').classList.toggle('open', r.value === 'wallet');
      });
    });

    $$('input[name="billing"]').forEach((r) => {
      r.addEventListener('change', () => {
        $$('#billingAccordion .payment-acc-header').forEach((h) => h.classList.remove('active'));
        r.closest('.payment-acc-header').classList.add('active');
        $('#accBodyBilling').classList.toggle('open', r.value === 'diff');
      });
    });

    $$('[data-copy-num]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (navigator.clipboard) navigator.clipboard.writeText(btn.dataset.copyNum);
        showToast(t('copied_toast'));
      });
    });

    $('#checkoutForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const orderNum = 'GLM-' + Math.floor(100000 + Math.random() * 900000);
      const customerName = $('#coName').value.trim();
      cart = [];
      saveCart();
      root.innerHTML = `
        ${renderStepper(3)}
        <div class="empty-state" style="max-width:620px;margin-inline:auto;">
          <div style="width:68px;height:68px;border-radius:50%;background:#0b2629;color:#e7ce7c;border:2px solid #c29642;display:inline-flex;align-items:center;justify-content:center;font-size:1.8rem;margin-bottom:18px;box-shadow:0 8px 22px rgba(11,38,41,0.18);">&#10003;</div>
          <h2 class="display-font" style="color:var(--accent-noir);margin-bottom:10px;font-size:1.85rem;">${t('order_success_title')}</h2>
          <div style="display:inline-block;padding:6px 18px;border-radius:999px;background:rgba(11,38,41,0.08);font-weight:800;color:var(--accent-noir);margin-bottom:14px;font-size:0.92rem;">${t('order_number_label')}: #${orderNum}</div>
          <p style="color:var(--ink-muted);margin-bottom:26px;max-width:460px;margin-inline:auto;">${customerName ? customerName + ' — ' : ''}${t('order_success_desc')}</p>
          <a href="index.html" class="btn-gold">${t('back_to_shop')}</a>
        </div>
      `;
    });
  }

  // ---------- 6. WISHLIST PAGE (wishlist.html) ----------
  function renderWishlistPage() {
    const root = $('#wishlistPageRoot');
    if (!root) return;
    if (wishlist.length === 0) {
      root.innerHTML = `
        <div class="empty-state">
          <h3>${t('wishlist_empty')}</h3>
          <a href="shop.html" class="btn-gold" style="margin-top:18px;">${t('continue_shopping')}</a>
        </div>
      `;
      return;
    }
    const items = PRODUCTS.filter((p) => wishlist.includes(p.id));
    root.innerHTML = `<div class="products-grid">${items.map(buildCard).join('')}</div>`;
  }

  // ---------- 7. PRODUCT DETAIL PAGE (product.html) ----------
  function renderProductDetail() {
    const root = $('#productDetailRoot');
    if (!root) return;
    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get('id')) || 1;
    const p = PRODUCTS.find((x) => x.id === id) || PRODUCTS[0];
    if (!p) return;

    const price = p.sizes && p.sizes.length ? p.sizes[selectedSizeIdx].price : p.price;
    const sizeLbl = p.sizes && p.sizes.length ? p.sizes[selectedSizeIdx].label : p.sizeLabel;
    const isWish = wishlist.includes(p.id);
    const imgSrc = VISUALS ? VISUALS.getProductImage(p) : (p.image || 'assets/images/cat-diamond.jpg');
    const fallbackSrc = VISUALS ? VISUALS.getFallbackImage(p) : 'assets/images/cat-diamond.jpg';

    const sizeHtml = p.sizes
      ? `<div class="size-variant-row">${p.sizes.map((s, idx) =>
          `<button type="button" class="size-chip ${selectedSizeIdx === idx ? 'active' : ''}" data-detail-size="${idx}">${formatSize(s.label)}</button>`
        ).join('')}</div>`
      : '';

    const notesHtml = p.notes
      ? `<div class="notes-box" style="background:#f8f5ef;border-color:rgba(11,38,41,0.1);color:var(--ink-dark);">
          <strong style="display:block;margin-bottom:6px;">${t('quick_view_notes')}</strong>
          <div><strong>${t('notes_top')}:</strong> ${lang === 'ar' ? p.notes.topAr : p.notes.topEn}</div>
          <div><strong>${t('notes_heart')}:</strong> ${lang === 'ar' ? p.notes.heartAr : p.notes.heartEn}</div>
          <div><strong>${t('notes_base')}:</strong> ${lang === 'ar' ? p.notes.baseAr : p.notes.baseEn}</div>
        </div>`
      : '';

    root.innerHTML = `
      <div class="product-detail-stage">
        <img src="${imgSrc}" onerror="this.onerror=null;this.src='${fallbackSrc}'" alt="${productName(p)}" />
      </div>
      <div class="product-detail-info">
        <span class="product-brand">${brandName(p.brand)} • ${formatSize(sizeLbl)}</span>
        <h1 class="product-detail-title display-font">${productName(p)}</h1>
        <div class="detail-stock-pill">● ${t('in_stock')}</div>
        <div class="product-price-row">
          <span class="price-current" style="font-size:1.5rem;">${formatPrice(price)}</span>
          ${p.oldPrice ? `<span class="price-old">${formatPrice(p.oldPrice)}</span>` : ''}
        </div>
        ${sizeHtml}
        ${notesHtml}
        <div class="detail-actions-row">
          <button type="button" class="btn-gold" id="detailAddBtn">+ ${t('add_to_cart')}</button>
          <button type="button" class="shelf-view-all" id="detailWishBtn">${isWish ? '♥' : '♡'}</button>
        </div>
        <div class="info-card" style="padding:18px;margin-top:8px;">
          <p style="margin:0;">✦ ${t('policy_authentic')} &nbsp;•&nbsp; ${t('policy_shipping')}</p>
        </div>
      </div>
    `;

    $('#detailAddBtn').addEventListener('click', () => addToCart(p.id, sizeLbl, price));
    $('#detailWishBtn').addEventListener('click', () => { toggleWishlist(p.id); renderProductDetail(); });
    $$('[data-detail-size]').forEach((b) => {
      b.addEventListener('click', () => { selectedSizeIdx = Number(b.dataset.detailSize); renderProductDetail(); });
    });

    const relRoot = $('#relatedGrid');
    if (relRoot) {
      const related = PRODUCTS.filter((x) => x.id !== p.id && (x.brand === p.brand || x.collection === p.collection)).slice(0, 4);
      relRoot.innerHTML = related.map(buildCard).join('');
    }
  }

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    const lbl = $('#langLabel');
    if (lbl) lbl.textContent = lang === 'ar' ? 'EN' : 'عربي';
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    updateBadges();
    renderBrandsDropdown();
    renderShopPage();
    renderBrandsPage();
    renderCategoriesPage();
    renderCartPage();
    renderCheckoutPage();
    renderWishlistPage();
    renderProductDetail();
  }

  function ensureSideDrawers() {
    if ($('#spEndBackdrop')) return;
    const backdrop = document.createElement('div');
    backdrop.className = 'drawer-backdrop';
    backdrop.id = 'spEndBackdrop';

    const cartD = document.createElement('aside');
    cartD.className = 'drawer drawer-end';
    cartD.id = 'spCartDrawer';
    cartD.innerHTML = `
      <div class="drawer-header">
        <h3 id="spCartDrawerTitle"></h3>
        <button type="button" class="drawer-close" data-sp-close-end>&times;</button>
      </div>
      <div class="drawer-body" id="spCartDrawerBody"></div>
      <div class="drawer-footer" id="spCartDrawerFooter" style="display:none;">
        <label class="gift-wrap-toggle">
          <input type="checkbox" id="spDrawerGiftWrap" />
          <span id="spDrawerGiftText"></span>
        </label>
        <div class="cart-summary-row">
          <span id="spDrawerSubLabel"></span>
          <span id="spDrawerSubtotal"></span>
        </div>
        <a href="checkout.html" class="btn-gold" style="width:100%;" id="spDrawerCheckoutBtn"></a>
        <a href="cart.html" class="shelf-view-all" style="display:block;text-align:center;margin-top:10px;padding:10px;" id="spDrawerCartBtn"></a>
        <button type="button" style="width:100%;margin-top:18px;padding-top:14px;border-top:1px dashed rgba(11,38,41,0.14);font-size:0.82rem;font-weight:600;color:var(--badge-hot);" id="spDrawerClearBtn"></button>
      </div>
    `;

    const wishD = document.createElement('aside');
    wishD.className = 'drawer drawer-end';
    wishD.id = 'spWishDrawer';
    wishD.innerHTML = `
      <div class="drawer-header">
        <h3 id="spWishDrawerTitle"></h3>
        <button type="button" class="drawer-close" data-sp-close-end>&times;</button>
      </div>
      <div class="drawer-body" id="spWishDrawerBody"></div>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(cartD);
    document.body.appendChild(wishD);

    const closeAll = () => {
      backdrop.classList.remove('open');
      cartD.classList.remove('open');
      wishD.classList.remove('open');
    };
    backdrop.addEventListener('click', closeAll);
    document.addEventListener('click', (ev) => {
      if (ev.target.closest('[data-sp-close-end]')) closeAll();
    });

    $('#spDrawerGiftWrap').addEventListener('change', (ev) => {
      giftWrap = ev.target.checked;
      localStorage.setItem('glomera_giftwrap', giftWrap ? '1' : '0');
      renderSideDrawers();
      renderCartPage();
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

    $('#spDrawerClearBtn').addEventListener('click', () => {
      showConfirmModal(t('confirm_clear_cart'), () => {
        cart = [];
        saveCart();
        renderSideDrawers();
        renderCartPage();
      });
    });
  }

  function renderSideDrawers() {
    if (!$('#spCartDrawer')) return;
    $('#spCartDrawerTitle').textContent = t('drawer_cart_title');
    $('#spDrawerGiftText').textContent = t('gift_wrap_option');
    $('#spDrawerGiftWrap').checked = giftWrap;
    $('#spDrawerSubLabel').textContent = t('subtotal');
    $('#spDrawerCheckoutBtn').textContent = t('proceed_checkout');
    $('#spDrawerCartBtn').textContent = t('nav_cart');
    $('#spDrawerClearBtn').textContent = t('clear_cart');
    $('#spWishDrawerTitle').textContent = t('drawer_wishlist_title');

    const cBody = $('#spCartDrawerBody');
    const cFoot = $('#spCartDrawerFooter');
    if (cart.length === 0) {
      cBody.innerHTML = `<p style="color:var(--text-muted);text-align:center;margin-top:40px;">${t('cart_empty')}</p>`;
      cFoot.style.display = 'none';
    } else {
      cFoot.style.display = 'block';
      cBody.innerHTML = cart.map((item, idx) => {
        const p = PRODUCTS.find((x) => x.id === item.id);
        if (!p) return '';
        const imgSrc = VISUALS ? VISUALS.getProductImage(p) : (p.image || 'assets/images/cat-diamond.jpg');
        return `
          <div class="cart-item">
            <div class="cart-item-thumb"><img src="${imgSrc}" alt="${productName(p)}" /></div>
            <div class="cart-item-info">
              <div class="cart-item-title">${productName(p)}</div>
              <div class="cart-item-meta">${brandName(p.brand)} • ${formatSize(item.size)} • ${formatPrice(item.price)}</div>
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <div class="qty-controls">
                  <button type="button" data-cp-dec="${idx}">-</button>
                  <span>${item.qty}</span>
                  <button type="button" data-cp-inc="${idx}">+</button>
                </div>
                <button type="button" data-cp-rem="${idx}" style="font-size:0.85rem;color:var(--badge-hot);">&times;</button>
              </div>
            </div>
          </div>
        `;
      }).join('');
      const sub = cart.reduce((s, i) => s + i.price * i.qty, 0) + (giftWrap ? 50 : 0);
      $('#spDrawerSubtotal').textContent = formatPrice(sub);
    }

    const wBody = $('#spWishDrawerBody');
    if (wishlist.length === 0) {
      wBody.innerHTML = `<p style="color:var(--text-muted);text-align:center;margin-top:40px;">${t('wishlist_empty')}</p>`;
    } else {
      wBody.innerHTML = wishlist.map((id) => {
        const p = PRODUCTS.find((x) => x.id === id);
        if (!p) return '';
        const imgSrc = VISUALS ? VISUALS.getProductImage(p) : (p.image || 'assets/images/cat-diamond.jpg');
        return `
          <div class="cart-item">
            <div class="cart-item-thumb"><img src="${imgSrc}" alt="${productName(p)}" /></div>
            <div class="cart-item-info">
              <div class="cart-item-title">${productName(p)}</div>
              <div class="cart-item-meta">${brandName(p.brand)} • ${formatSize(p.sizeLabel)} • ${formatPrice(p.price)}</div>
              <div style="display:flex;gap:8px;align-items:center;">
                <button type="button" class="btn-add-inline" data-sp-add="${p.id}">+ ${t('add_to_cart')}</button>
                <button type="button" data-sp-wish="${p.id}" style="font-size:1rem;color:var(--badge-hot);">&times;</button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // Event Delegation
  document.addEventListener('click', (e) => {
    const cartLink = e.target.closest('.header-right a[href="cart.html"]');
    if (cartLink) {
      e.preventDefault();
      ensureSideDrawers();
      renderSideDrawers();
      $('#spEndBackdrop').classList.add('open');
      $('#spWishDrawer').classList.remove('open');
      $('#spCartDrawer').classList.add('open');
      return;
    }

    const wishLink = e.target.closest('.header-right a[href="wishlist.html"]');
    if (wishLink) {
      e.preventDefault();
      ensureSideDrawers();
      renderSideDrawers();
      $('#spEndBackdrop').classList.add('open');
      $('#spCartDrawer').classList.remove('open');
      $('#spWishDrawer').classList.add('open');
      return;
    }

    const addBtn = e.target.closest('[data-sp-add]');
    if (addBtn) { addToCart(Number(addBtn.dataset.spAdd)); renderSideDrawers(); return; }
    const wishBtn = e.target.closest('[data-sp-wish]');
    if (wishBtn) { toggleWishlist(Number(wishBtn.dataset.spWish)); renderShopPage(); renderWishlistPage(); renderSideDrawers(); return; }

    const sb = e.target.closest('[data-shop-brand]');
    if (sb) { shopState.brand = sb.dataset.shopBrand; shopState.limit = 24; renderShopPage(); return; }
    const sc = e.target.closest('[data-shop-col]');
    if (sc) { shopState.collection = sc.dataset.shopCol; shopState.limit = 24; renderShopPage(); return; }
    const sg = e.target.closest('[data-shop-gen]');
    if (sg) { shopState.gender = sg.dataset.shopGen; shopState.limit = 24; renderShopPage(); return; }

    const inc = e.target.closest('[data-cp-inc]');
    if (inc) { cart[Number(inc.dataset.cpInc)].qty += 1; saveCart(); renderCartPage(); renderSideDrawers(); return; }
    const dec = e.target.closest('[data-cp-dec]');
    if (dec) {
      const i = Number(dec.dataset.cpDec);
      if (cart[i].qty > 1) cart[i].qty -= 1; else cart.splice(i, 1);
      saveCart(); renderCartPage(); renderSideDrawers(); return;
    }
    const rem = e.target.closest('[data-cp-rem]');
    if (rem) { cart.splice(Number(rem.dataset.cpRem), 1); saveCart(); renderCartPage(); renderSideDrawers(); return; }

    const faq = e.target.closest('[data-faq-toggle]');
    if (faq) { faq.closest('.faq-item').classList.toggle('open'); return; }
  });

  if ($('#shopSearchInput')) {
    if ($('#mobileFilterToggleBtn') && $('#shopFilterSidebar')) {
      $('#mobileFilterToggleBtn').addEventListener('click', () => {
        $('#shopFilterSidebar').classList.toggle('open');
      });
    }
    $('#shopSearchInput').addEventListener('input', (e) => { shopState.search = e.target.value; shopState.limit = 24; renderShopPage(); });
    $('#shopPriceRange').addEventListener('input', (e) => { shopState.maxPrice = Number(e.target.value); renderShopPage(); });
    $('#shopSortSelect').addEventListener('change', (e) => { shopState.sort = e.target.value; renderShopPage(); });
    $('#shopLoadMoreBtn').addEventListener('click', () => { shopState.limit += 24; renderShopPage(); });
    const resetShop = () => {
      Object.assign(shopState, { brand: 'all', collection: 'all', gender: 'all', badge: 'all', search: '', maxPrice: 6000, sort: 'featured', limit: 24 });
      $('#shopSearchInput').value = '';
      $('#shopPriceRange').value = 6000;
      renderShopPage();
    };
    $('#shopResetBtn').addEventListener('click', resetShop);
    $('#shopEmptyResetBtn').addEventListener('click', resetShop);
  }

  if ($('#langToggleBtn')) {
    $('#langToggleBtn').addEventListener('click', () => {
      lang = lang === 'ar' ? 'en' : 'ar';
      localStorage.setItem('glomera_lang', lang);
      applyLang();
    });
  }

  if ($('#contactForm')) {
    $('#contactForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const text = `${$('#cName').value} (${$('#cPhone').value})\n${$('#cSubject').value}\n${$('#cMessage').value}`;
      window.open(`https://wa.me/201000000000?text=${encodeURIComponent(text)}`, '_blank');
    });
  }

  function ensureMobileDrawer() {
    if ($('#spMobileDrawer')) return;
    const backdrop = document.createElement('div');
    backdrop.className = 'drawer-backdrop';
    backdrop.id = 'spDrawerBackdrop';
    const drawer = document.createElement('aside');
    drawer.className = 'drawer drawer-start';
    drawer.id = 'spMobileDrawer';
    drawer.innerHTML = `
      <div class="drawer-header">
        <h3>${t('drawer_menu_title')}</h3>
        <button type="button" class="drawer-close" id="spCloseMenuBtn">&times;</button>
      </div>
      <div class="drawer-body">
        <div class="nav-drawer-group">
          <a href="index.html" class="nav-drawer-item"><span>${t('nav_home')}</span><span>&rsaquo;</span></a>
          <a href="shop.html" class="nav-drawer-item"><span>${t('nav_all')}</span><span>&rsaquo;</span></a>
          <a href="brands.html" class="nav-drawer-item"><span>${t('nav_brands')}</span><span>&rsaquo;</span></a>
          <a href="categories.html" class="nav-drawer-item"><span>${t('nav_categories')}</span><span>&rsaquo;</span></a>
        </div>
        <div class="nav-drawer-group">
          <div class="nav-drawer-label">${t('drawer_for')}</div>
          <a href="shop.html?gender=women" class="nav-drawer-item"><span>${t('gender_women')}</span><span>&rsaquo;</span></a>
          <a href="shop.html?gender=men" class="nav-drawer-item"><span>${t('gender_men')}</span><span>&rsaquo;</span></a>
          <a href="shop.html?gender=unisex" class="nav-drawer-item"><span>${t('gender_unisex')}</span><span>&rsaquo;</span></a>
          <a href="shop.html?collection=boxes" class="nav-drawer-item"><span>${t('nav_boxes')}</span><span>&rsaquo;</span></a>
        </div>
        <div class="nav-drawer-group">
          <a href="about.html" class="nav-drawer-item"><span>${t('nav_about')}</span><span>&rsaquo;</span></a>
          <a href="policies.html" class="nav-drawer-item"><span>${t('nav_policies')}</span><span>&rsaquo;</span></a>
          <a href="contact.html" class="nav-drawer-item"><span>${t('nav_contact')}</span><span>&rsaquo;</span></a>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);
    const close = () => { backdrop.classList.remove('open'); drawer.classList.remove('open'); };
    backdrop.addEventListener('click', close);
    drawer.querySelector('#spCloseMenuBtn').addEventListener('click', close);
  }

  if ($('#openMenuBtn')) {
    $('#openMenuBtn').addEventListener('click', () => {
      ensureMobileDrawer();
      $('#spDrawerBackdrop').classList.add('open');
      $('#spMobileDrawer').classList.add('open');
    });
  }

  initShopParams();
  applyLang();
})();
