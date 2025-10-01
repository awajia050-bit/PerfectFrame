/* Perfect Frame Demo Storefront — no backend required.
   - Catalog, users, cart, orders saved in localStorage
   - Page scripts hydrate UI based on current location
*/
const App = (()=>{
  const key = {
    products: 'pf.products',
    users: 'pf.users',
    session: 'pf.session',
    cart: 'pf.cart',
    messages: 'pf.messages',
    reviews: 'pf.reviews' // map: productId -> [{userId, rating, title, body, date}]
  };

  // ---------- Storage helpers ----------
  const read = (k, fallback) => {
    try{ return JSON.parse(localStorage.getItem(k)) ?? fallback; }catch{ return fallback; }
  };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  // Seed on first run
  const init = () => {
    if(!read(key.products)) write(key.products, Seed.products);
    if(!read(key.users)) write(key.users, Seed.users);
    if(!read(key.cart)) write(key.cart, []);
    if(!read(key.reviews)) write(key.reviews, {});
    // year in footer
    const y = document.getElementById('year'); if(y) y.textContent = new Date().getFullYear();
    // cart count
    updateCartBadge();
    // auth nav
    const s = session();
    const navLogin = document.getElementById('nav-login');
    const navProfile = document.getElementById('nav-profile');
    if(navLogin && navProfile){
      if(s){ navLogin.classList.add('hidden'); navProfile.classList.remove('hidden'); }
      else{ navLogin.classList.remove('hidden'); navProfile.classList.add('hidden'); }
    }

    // page routers
    const path = location.pathname.split('/').pop();
    if(path === '' || path === 'index.html') hydrateHome();
    if(path === 'shop.html') hydrateShop();
    if(path === 'product.html') hydrateProduct();
    if(path === 'cart.html') hydrateCart();
    if(path === 'profile.html') hydrateProfile();
    if(path === 'admin.html') hydrateAdmin();
  };

  const products = () => read(key.products, []);
  const users = () => read(key.users, []);
  const session = () => read(key.session, null);
  const setSession = (user) => write(key.session, user);
  const cart = () => read(key.cart, []);
  const setCart = (items) => { write(key.cart, items); updateCartBadge(); };
  const reviews = () => read(key.reviews, {});
  const setReviews = (map) => write(key.reviews, map);

  const updateCartBadge = () => {
    const badge = document.getElementById('nav-cart-count');
    if(!badge) return;
    const c = cart().reduce((n,i)=>n+i.qty,0);
    badge.textContent = c;
  };

  // ---------- Search / Filters ----------
  const getParam = (name) => new URLSearchParams(location.search).get(name) || '';
  const searchRedirect = (form) => {
    const q = form.q.value.trim();
    if(!q) return false;
    location.href = `shop.html?q=${encodeURIComponent(q)}`;
    return false;
  };
  const updatePriceLabel = (v) => {
    const el = document.getElementById('price-label');
    if(el) el.textContent = v;
  };
  const applyFilters = () => hydrateShop();
  const clearFilters = () => { location.href = 'shop.html'; };

  // ---------- Home ----------
  const hydrateHome = () => {
    const grid = document.getElementById('trending-grid');
    if(!grid) return;
    const list = products().slice(0,8);
    grid.innerHTML = list.map(p=>card(p)).join('');
  };

  // ---------- Shop ----------
  const sortFns = {
    'popular': (a,b)=> (b.rating*b.reviews) - (a.rating*a.reviews),
    'price-asc': (a,b)=> a.price - b.price,
    'price-desc': (a,b)=> b.price - a.price,
    'rating-desc': (a,b)=> b.rating - a.rating,
  };

  const hydrateShop = () => {
    const grid = document.getElementById('shop-grid'); if(!grid) return;
    const q = getParam('q').toLowerCase();
    const cat = getParam('cat');
    const urlTag = getParam('tag');

    // filters
    const catSel = document.getElementById('filter-category');
    const priceMax = Number(document.getElementById('filter-price')?.value || 1000);
    const ratingMin = Number(document.getElementById('filter-rating')?.value || 0);
    if(catSel && cat) catSel.value = cat;

    let list = products();
    if(q) list = list.filter(p => [p.name,p.brand,p.category,...(p.tags||[])].join(' ').toLowerCase().includes(q));
    if(cat) list = list.filter(p=>p.category===cat);
    if(urlTag) list = list.filter(p=> (p.tags||[]).includes(urlTag));
    list = list.filter(p=>p.price <= priceMax && p.rating >= ratingMin);

    const sortBy = document.getElementById('sort-by')?.value || 'popular';
    list.sort(sortFns[sortBy] || sortFns.popular);

    grid.innerHTML = list.map(p=>card(p)).join('');
    document.getElementById('no-results')?.classList.toggle('hidden', list.length>0);
  };

  // ---------- Product Detail ----------
  const hydrateProduct = () => {
    const id = getParam('id');
    const p = products().find(x=>x.id===id);
    if(!p){ document.getElementById('product-page').innerHTML = '<p>Product not found.</p>'; return; }
    set('prod-image').src = p.image || 'assets/logo.jpg';
    set('prod-name').textContent = `${p.brand} — ${p.name}`;
    set('prod-price').textContent = `${p.price} SAR`;
    set('prod-compare').textContent = p.compareAtPrice ? `${p.compareAtPrice} SAR` : '';
    set('prod-desc').textContent = p.description || '';
    set('prod-cat').textContent = p.category;
    set('prod-tags').textContent = (p.tags||[]).join(', ');
    set('prod-rating').innerHTML = stars(p.rating) + ` <span class="muted small">(${p.reviews})</span>`;
    // render reviews
    renderReviews(p.id);
  };

  const renderReviews = (productId) => {
    const map = reviews();
    const list = map[productId] || [];
    const box = document.getElementById('reviews');
    if(!box) return;
    if(list.length===0){ box.innerHTML = '<p class="muted small">No reviews yet.</p>'; return; }
    box.innerHTML = list.map(r=>`
      <div class="card">
        <div class="row between">
          <strong>${escapeHtml(r.title)}</strong>
          <span class="small muted">${new Date(r.date).toLocaleDateString()}</span>
        </div>
        <div class="small">${stars(r.rating)}</div>
        <p class="small">${escapeHtml(r.body)}</p>
      </div>
    `).join('');
  };

  const submitReview = (form) => {
    const s = session(); if(!s){ alert('Please login to review.'); location.href='login.html'; return false; }
    const id = getParam('id');
    const map = reviews();
    const entry = {userId:s.id, rating:Number(form.rating.value), title:form.title.value, body:form.body.value, date:Date.now()};
    map[id] = (map[id] || []).concat(entry);
    setReviews(map);
    form.reset();
    renderReviews(id);
    alert('Review added!');
    return false;
  };

  // ---------- Cart ----------
  const addToCart = (id, qty=1) => {
    const p = products().find(x=>x.id===id); if(!p) return;
    const items = cart();
    const ex = items.find(i=>i.id===id);
    if(ex) ex.qty += qty; else items.push({id, qty});
    setCart(items);
    toast('Added to cart');
  };

  const addToCartFromDetail = () => {
    const qty = Number(document.getElementById('qty').value || 1);
    addToCart(getParam('id'), qty);
  };

  const hydrateCart = () => {
    const itemsEl = document.getElementById('cart-items'); if(!itemsEl) return;
    const items = cart();
    if(items.length===0){ itemsEl.innerHTML = '<p class="muted">Your cart is empty.</p>'; calcTotals(); return; }
    const list = items.map(it => {
      const p = products().find(x=>x.id===it.id);
      return p ? { ...p, qty: it.qty } : null;
    }).filter(Boolean);
    itemsEl.innerHTML = list.map(p=>`
      <div class="cart-item">
        <img src="${p.image||'assets/logo.jpg'}" alt="${escapeHtml(p.name)}"/>
        <div>
          <div class="small muted">${escapeHtml(p.brand)}</div>
          <div><a href="product.html?id=${p.id}">${escapeHtml(p.name)}</a></div>
        </div>
        <div>${p.price} SAR</div>
        <input type="number" min="1" value="${p.qty}" onchange="App.changeQty('${p.id}', this.value)"/>
        <button class="btn small ghost" onclick="App.removeFromCart('${p.id}')">Remove</button>
      </div>
    `).join('');
    calcTotals();
  };

  const changeQty = (id, q) => {
    const items = cart();
    const it = items.find(i=>i.id===id);
    if(it){ it.qty = Math.max(1, Number(q)); setCart(items); hydrateCart(); }
  };

  const removeFromCart = (id) => {
    const items = cart().filter(i=>i.id!==id);
    setCart(items); hydrateCart();
  };

  const calcTotals = () => {
    const items = cart();
    const prods = products();
    const subtotal = items.reduce((sum,it)=>{
      const p = prods.find(x=>x.id===it.id); return sum + (p?p.price*it.qty:0);
    },0);
    const vat = subtotal * 0.15;
    const total = subtotal + vat;
    setText('subtotal', fmt(subtotal));
    setText('vat', fmt(vat));
    setText('total', fmt(total));
  };

  const checkout = () => {
    const s = session(); if(!s){ alert('Login to checkout.'); location.href='login.html'; return; }
    const items = cart(); if(items.length===0){ alert('Your cart is empty.'); return; }
    // create order
    const prods = products();
    const order = {
      id: 'ord_' + Math.random().toString(36).slice(2,8),
      date: Date.now(),
      items: items.map(i=>({id:i.id, qty:i.qty, price: prods.find(p=>p.id===i.id)?.price||0})),
      total: items.reduce((n,i)=>{
        const p = prods.find(x=>x.id===i.id); return n + (p?p.price*i.qty:0);
      },0)
    };
    // push to user
    const all = users();
    const u = all.find(x=>x.id===s.id); if(!u) return;
    u.orders = (u.orders || []).concat(order);
    write(key.users, all);
    setCart([]);
    alert('Order placed! (Demo)');
    location.href = 'profile.html';
  };

  // ---------- Auth ----------
  const register = (form) => {
    const name = form.name.value.trim();
    const email = form.email.value.trim().toLowerCase();
    const password = form.password.value;
    const all = users();
    if(all.some(u=>u.email===email)){ alert('Email already exists.'); return false; }
    const u = {id:'u_'+Math.random().toString(36).slice(2,8), name,email,password,wishlist:[],orders:[]};
    all.push(u); write(key.users, all); setSession(u);
    alert('Welcome!'); location.href='profile.html'; return false;
  };

  const login = (form) => {
    const email = form.email.value.trim().toLowerCase();
    const password = form.password.value;
    const u = users().find(x=>x.email===email && x.password===password);
    if(!u){ alert('Invalid credentials.'); return false; }
    setSession(u); alert('Welcome back!'); location.href='profile.html'; return false;
  };

  const logout = () => { localStorage.removeItem(key.session); location.href='index.html'; };

  const hydrateProfile = () => {
    const s = session(); if(!s){ location.href='login.html'; return; }
    const box = document.getElementById('profile-box');
    box.innerHTML = `<div><strong>${escapeHtml(s.name)}</strong><div class='small muted'>${escapeHtml(s.email)}</div></div>`;

    // orders
    const all = users();
    const u = all.find(x=>x.id===s.id);
    const obox = document.getElementById('orders-box');
    if(!u || !(u.orders||[]).length){ obox.innerHTML = '<p class="muted small">No orders yet.</p>'; }
    else{
      obox.innerHTML = u.orders.map(o=>{
        const items = o.items.map(i=>{
          const p = products().find(x=>x.id===i.id); return `${p?.name||i.id} × ${i.qty}`;
        }).join(', ');
        return `<div class="card"><div class="row between"><strong>#${o.id}</strong><span class="small muted">${new Date(o.date).toLocaleString()}</span></div><div class="small">${escapeHtml(items)}</div><div class="small">Total: ${fmt(o.total)}</div></div>`;
      }).join('');
    }

    // wishlist
    const w = u?.wishlist || [];
    const wprods = products().filter(p=>w.includes(p.id));
    document.getElementById('wishlist-box').innerHTML = wprods.map(p=>card(p)).join('');
  };

  const toggleWishlist = () => {
    const s = session(); if(!s){ alert('Login to use wishlist.'); location.href='login.html'; return; }
    const id = getParam('id');
    const all = users();
    const u = all.find(x=>x.id===s.id); if(!u) return;
    u.wishlist = u.wishlist || [];
    if(u.wishlist.includes(id)) u.wishlist = u.wishlist.filter(x=>x!==id);
    else u.wishlist.push(id);
    write(key.users, all);
    alert('Wishlist updated.');
  };

  // ---------- Admin (Content Manager) ----------
  const hydrateAdmin = () => {
    renderAdminGrid();
    const form = document.getElementById('product-form');
    form.addEventListener('submit', e=>e.preventDefault());
  };

  const renderAdminGrid = () => {
    const grid = document.getElementById('admin-grid'); if(!grid) return;
    grid.innerHTML = products().map(p=>card(p,true)).join('');
  };

  const saveProduct = (form) => {
    const obj = Object.fromEntries(new FormData(form));
    const id = (obj.id || ('pf-'+Math.random().toString(36).slice(2,6))).trim();
    const prod = {
      id, name: obj.name.trim(), brand: obj.brand.trim(),
      price: Number(obj.price), compareAtPrice: Number(obj.compareAtPrice||0),
      category: obj.category, tags: (obj.tags||'').split(',').map(t=>t.trim()).filter(Boolean),
      image: obj.image.trim(), description: obj.description.trim(), rating: 4.0, reviews: 0
    };
    const list = products();
    const i = list.findIndex(p=>p.id===id);
    if(i>=0) list[i]=prod; else list.push(prod);
    write(key.products, list);
    renderAdminGrid();
    form.reset();
    alert('Saved.');
    return false;
  };

  // ---------- UI helpers ----------
  const fmt = (n) => `${n.toFixed(2)} SAR`;
  const setText = (id, txt) => { const el=document.getElementById(id); if(el) el.textContent = txt; };
  const set = (id) => document.getElementById(id);
  const escapeHtml = (s) => s.replace(/[&<>"']/g, m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
  const stars = (r) => '★★★★★'.slice(0,Math.round(r)) + '<span class="muted">' + '★★★★★'.slice(Math.round(r)).replace(/./g,'☆') + '</span>';
  const toast = (t)=>console.log(t);

  const card = (p, admin=false) => `
    <article class="product-card">
      <a href="product.html?id=${p.id}" class="ph"><img src="${p.image||'assets/logo.jpg'}" alt="${escapeHtml(p.name)}"></a>
      <div class="info">
        <div class="brand small">${escapeHtml(p.brand)}</div>
        <a class="name" href="product.html?id=${p.id}">${escapeHtml(p.name)}</a>
        <div class="rating small">${stars(p.rating)} <span class="muted">(${p.reviews})</span></div>
        <div class="price"><strong>${p.price} SAR</strong>${p.compareAtPrice?`<span class="compare">${p.compareAtPrice} SAR</span>`:''}</div>
        ${admin?`<div class="small muted">ID: ${p.id}</div>`:''}
        <div class="add">
          <button class="btn small" onclick="App.addToCart('${p.id}')">Add</button>
          <a class="btn small ghost" href="product.html?id=${p.id}">View</a>
        </div>
      </div>
    </article>
  `;

  // public API
  return {
    init,
    searchRedirect,
    updatePriceLabel,
    applyFilters, clearFilters,
    addToCart, addToCartFromDetail, changeQty, removeFromCart, checkout,
    register, login, logout,
    submitReview, toggleWishlist,
    hydrateHome, hydrateShop, hydrateProduct, hydrateCart, hydrateProfile, hydrateAdmin,
    saveProduct
  };
})();

// Run when DOM ready
document.addEventListener('DOMContentLoaded', App.init);
