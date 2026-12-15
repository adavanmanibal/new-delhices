/* New Delhices : contenu, panier et effets de scroll.
   Les bocaux 3D sont dans jars.js. */

/* ===== À personnaliser : produits, prix, textes ===== */
const PRODUCTS = [
  {
    id: 'garam', name: 'Garam masala', tamil: 'கரம் மசாலா', label: ['GARAM', 'MASALA'],
    jar: { main: '#e63a1c', icon: 'cannelle', script: 'Chaud, rond, parfumé' }, // étiquette
    price: 6.9, size: 'Bocal de 60 g',
    desc: 'Un mélange chaud et rond. Ajoutez-le en fin de cuisson, c’est là qu’il donne tout son parfum.',
    notes: ['Cannelle', 'Cardamome', 'Poivre', 'Girofle'],
    color: '#96451f', grains: ['#96451f', '#b55a2a', '#6e2d13', '#cf7a3c'],
  },
  {
    id: 'curcuma', name: 'Curcuma', tamil: 'மஞ்சள்', label: ['CURCUMA'],
    jar: { main: '#e8690c', icon: 'curcuma', script: 'Doux, doré, terreux' },
    price: 5.9, size: 'Bocal de 60 g',
    desc: 'Terreux, doux, et d’un jaune qui tache les doigts. Une demi-cuillère suffit à dorer un riz pour quatre.',
    notes: ['Terreux', 'Doux', 'Légèrement amer'],
    color: '#f7a011', grains: ['#f7a011', '#ffb92e', '#e68405', '#ffcb52'],
  },
  {
    id: 'cumin', name: 'Cumin', tamil: 'சீரகம்', label: ['CUMIN'],
    jar: { main: '#c9246f', icon: 'cumin', script: 'Fumé, chaud, grillé' },
    price: 4.9, size: 'Bocal de 60 g',
    desc: 'Chaud et un peu fumé. Faites-le crépiter dix secondes dans l’huile, avant tout le reste.',
    notes: ['Fumé', 'Noisette', 'Chaud'],
    color: '#bd8543', grains: ['#bd8543', '#d6a362', '#94612a', '#e8be84'], seeds: true,
  },
];
/* Doses en cuillères à café : [garam masala, curcuma, cumin] */
const DISHES = [
  { name: 'Dal de lentilles', d: [1, .5, 1.5] },
  { name: 'Poulet au curry', d: [2, 1, 1] },
  { name: 'Riz doré', d: [0, .5, 1] },
  { name: 'Pois chiches', d: [2, .5, 2] },
  { name: 'Légumes rôtis', d: [1, .5, 2] },
  { name: 'Lait doré', d: [.5, 2, 0] },
];

/* ===== Outils ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const euro = n => n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOVER = matchMedia('(hover: hover)').matches;
const pageTop = el => el.getBoundingClientRect().top + scrollY;

const ND = window.ND = {
  PRODUCTS, REDUCED, clamp, smooth,
  pointer: { x: innerWidth / 2, y: innerHeight / 2 },
  layout: {}, stageP: 0, lidOpen: false, spin: 0, spinV: 0,
  tick: [], // fonctions appelées à chaque image
};

/* Vignette de secours, remplacée par un rendu 3D dès que possible */
ND.thumbs = PRODUCTS.map(p => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 280"><rect x="36" y="8" width="128" height="40" rx="8" fill="#d9a441"/><path d="M40 48h120q24 12 24 40v160q0 24-24 24H40q-24 0-24-24V88q0-28 24-40z" fill="${p.color}"/><rect x="16" y="110" width="168" height="110" fill="#fff1d6"/><text x="100" y="175" font-family="sans-serif" font-weight="700" font-size="26" text-anchor="middle" fill="${p.jar.main}">${p.label.at(-1)}</text></svg>`));
ND.refreshThumbs = () => $$('img[data-thumb]').forEach(i => { i.src = ND.thumbs[i.dataset.thumb]; });

/* ===== Gabarits ===== */
$('#sheets').innerHTML = PRODUCTS.map((p, i) => `
  <article class="sheet" data-i="${i}">
    <h2 class="sr">${p.name}</h2>
    <div class="sheet__col">
      <p class="sheet__tamil" lang="ta" style="--i:0">${p.tamil}</p>
      <p class="sheet__desc" style="--i:1">${p.desc}</p>
      <ul class="sheet__notes" style="--i:2">${p.notes.map(n => `<li>${n}</li>`).join('')}</ul>
    </div>
    <div class="sheet__col sheet__col--buy">
      <p class="sheet__price" style="--i:1">${euro(p.price)}</p>
      <p class="sheet__size" style="--i:2">${p.size}</p>
      <div style="--i:3"><button class="btn btn--full btn--lg" type="button" data-add="${i}" aria-label="Ajouter ${p.name} au panier">Ajouter au panier</button></div>
    </div>
  </article>`).join('');
$('#tabs').innerHTML = PRODUCTS.map((p, i) => `<button class="btn" type="button" data-tab="${i}" aria-pressed="false">${p.name}</button>`).join('');
$('#rows').innerHTML = PRODUCTS.map((p, i) => `
  <li class="row" data-i="${i}">
    <h3 class="row__name">${p.name}</h3>
    <p class="row__meta">${p.notes.map((n, k) => k ? n.toLowerCase() : n).join(', ')}<br>${p.size}</p>
    <div class="row__buy"><span class="row__price">${euro(p.price)}</span>
    <button class="btn btn--lg" type="button" data-add="${i}" aria-label="Ajouter ${p.name} au panier">Ajouter</button></div>
  </li>`).join('');
$('#dishes').innerHTML = DISHES.map((d, i) => `<button class="btn" type="button" data-dish="${i}" aria-pressed="false">${d.name}</button>`).join('');
$('#doses').innerHTML = PRODUCTS.map((p, i) => `
  <div class="dose"><div class="dose__fill" style="--h:0;--i:${i}"><canvas width="300" height="640"></canvas></div>
  <b class="dose__num">0</b><span class="dose__unit">c. à café</span><span class="dose__name">${p.name}</span></div>`).join('');

/* Découpe du texte en mots (scroll) */
const words = $('#wordsText');
words.innerHTML = words.textContent.replace(/ ([:!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').split(/[ \n]+/).map(w => `<span>${w}</span>`).join(' ');
const wordEls = $$('span', words);

/* ===== Feuillages en filigrane ===== */
const LEAVES = {
  fern() {
    let p = 'M20 300 Q200 250 390 60';
    for (let i = 1; i < 17; i++) {
      const t = i / 17, u = 1 - t;
      const x = u * u * 20 + 2 * u * t * 200 + t * t * 390, y = u * u * 300 + 2 * u * t * 250 + t * t * 60;
      const l = 105 * Math.sin(Math.PI * (t * .85 + .12)), a = -.45 - t * .4;
      for (const s of [-1, 1]) {
        const b = a + s * 1.05, ex = x + Math.cos(b) * l, ey = y + Math.sin(b) * l, w = l * .2;
        const mx = (x + ex) / 2, my = (y + ey) / 2, nx = -Math.sin(b) * w, ny = Math.cos(b) * w;
        p += `M${x} ${y}Q${mx + nx} ${my + ny} ${ex} ${ey}Q${mx - nx} ${my - ny} ${x} ${y}`;
      }
    }
    return `<svg viewBox="0 0 420 340"><path pathLength="1" d="${p}"/></svg>`;
  },
  umbel() {
    let p = 'M200 400 Q190 300 200 220', c = '';
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * .3, x = 200 + Math.cos(a) * 130, y = 220 + Math.sin(a) * 130;
      p += `M200 220Q${200 + Math.cos(a) * 60} ${225 + Math.sin(a) * 80} ${x} ${y}`;
      for (let j = 0; j < 7; j++) {
        const b = a + (j - 3) * .42, ex = x + Math.cos(b) * 42, ey = y + Math.sin(b) * 42;
        p += `M${x} ${y}L${ex} ${ey}`; c += `<circle cx="${ex}" cy="${ey}" r="4.5"/>`;
      }
    }
    return `<svg viewBox="0 0 400 400"><path pathLength="1" d="${p}"/>${c}</svg>`;
  },
  anise() {
    let p = '', c = '';
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, q = (r, o) => `${200 + Math.cos(a + o) * r} ${200 + Math.sin(a + o) * r}`;
      p += `M${q(26, 0)}C${q(90, .42)} ${q(140, .3)} ${q(190, 0)}C${q(140, -.3)} ${q(90, -.42)} ${q(26, 0)}M${q(60, 0)}C${q(90, .16)} ${q(115, .14)} ${q(140, 0)}C${q(115, -.14)} ${q(90, -.16)} ${q(60, 0)}`;
    }
    return `<svg viewBox="0 0 400 400"><path pathLength="1" d="${p}"/><circle cx="200" cy="200" r="18"/></svg>`;
  },
};
const leaves = $$('.leaf').map(el => { el.innerHTML = LEAVES[el.dataset.leaf](); return { el, sp: +el.dataset.speed }; });

/* ===== Trame d'impression, comme sur l'affiche ===== */
{
  const c = document.createElement('canvas'); c.width = c.height = 240; const x = c.getContext('2d');
  x.strokeStyle = 'rgba(74,15,20,.05)';
  for (let i = -240; i < 240; i += 4) { x.beginPath(); x.moveTo(i, 240); x.lineTo(i + 240, 0); x.stroke(); }
  for (let i = 0; i < 2600; i++) { x.fillStyle = i % 2 ? 'rgba(74,15,20,.07)' : 'rgba(255,255,255,.13)'; x.fillRect(Math.random() * 240, Math.random() * 240, 1.3, 1.3); }
  document.documentElement.style.setProperty('--weave', `url(${c.toDataURL()})`);
}

/* ===== Mise en page mesurée ===== */
const nameEls = $$('.name'), endTitle = $('#endTitle');
function fit(el, w, maxH = Infinity) {
  el.style.fontSize = '100px';
  const r = el.scrollWidth || el.offsetWidth;
  el.style.fontSize = Math.min(100 * w / r, maxH) + 'px';
}
function measure() {
  const W = document.documentElement.clientWidth, H = innerHeight, mobile = W <= 800;
  document.documentElement.style.setProperty('--foot', $('.foot').offsetHeight + 'px');
  const inner = W - 2 * parseFloat(getComputedStyle($('#hero')).paddingLeft);
  const t = $('#heroTitle');
  t.style.fontSize = '100px';
  const size = Math.min(100 * inner / t.offsetWidth, H * (mobile ? .17 : .52));
  t.style.fontSize = size + 'px';
  nameEls.forEach(n => fit(n, W * .9, mobile ? H * (n.children.length > 1 ? .17 : .27) : H * .64));
  fit(endTitle, inner, H * .42);
  const st = pageTop($('#epices')), wd = $('#words');
  ND.layout = {
    W, H, mobile,
    gap: [$('.hero__side').offsetTop + $('.hero__side').offsetHeight, $('.hero__band').offsetTop], // place libre pour les bocaux sur mobile
    words: pageTop(wd), wordsLen: wd.offsetHeight - H,
    stage: st, stageLen: $('#epices').offsetHeight - H,
    end: pageTop($('#end')), max: document.documentElement.scrollHeight - H,
  };
  leaves.forEach(l => { l.el.style.transform = ''; l.top = pageTop(l.el); l.h = l.el.offsetHeight; });
  dust.resize();
}

/* ===== Poussière d'épices : vol vers le panier ===== */
const dust = ND.dust = (() => {
  const cv = $('#dust'), ctx = cv.getContext('2d'); let ps = [], dirty = false;
  const resize = () => { cv.width = innerWidth; cv.height = innerHeight; };
  function burst(x, y, colors, n = 40, power = 7, to = null) {
    if (REDUCED) return;
    for (let i = 0; i < n && ps.length < 900; i++) {
      const a = Math.random() * 6.283, v = Math.random() * power;
      ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * .45, r: 1.5 + Math.random() * 3, c: colors[i % colors.length], t: 0, life: .7 + Math.random() * .7, to, delay: .18 + Math.random() * .3 });
    }
  }
  function frame(dt) {
    if (!ps.length && !dirty) return;
    ctx.clearRect(0, 0, cv.width, cv.height);
    const k = dt * 60;
    ps = ps.filter(p => {
      p.t += dt;
      if (p.to && p.t > p.delay) {
        const dx = p.to.x - p.x, dy = p.to.y - p.y, d = Math.hypot(dx, dy);
        if (d < 22 || p.t > 2.2) return false;
        const sp = Math.min(30, 8 + (p.t - p.delay) * 50);
        p.vx += (dx / d * sp - p.vx) * .16 * k; p.vy += (dy / d * sp - p.vy) * .16 * k;
      } else { p.vy += .2 * k; p.vx *= .985; }
      p.x += p.vx * k; p.y += p.vy * k;
      const fade = p.to ? 1 : 1 - p.t / p.life;
      if (fade <= 0) return false;
      const r = p.r * fade; ctx.fillStyle = p.c; ctx.fillRect(p.x - r / 2, p.y - r / 2, r, r);
      return true;
    });
    dirty = ps.length > 0;
  }
  return { burst, frame, resize };
})();
addEventListener('pointermove', e => {
  ND.pointer.x = e.clientX; ND.pointer.y = e.clientY;
}, { passive: true });

/* ===== Survols ===== */
document.addEventListener('pointerover', e => {
  const b = e.target.closest?.('.btn'); if (!b || b.contains(e.relatedTarget)) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty('--mx', e.clientX - r.left + 'px'); b.style.setProperty('--my', e.clientY - r.top + 'px');
});
$$('.row').forEach(row => {
  const side = e => { const r = row.getBoundingClientRect(); row.style.setProperty('--from', e.clientY < r.top + r.height / 2 ? '0%' : '100%'); };
  row.addEventListener('pointerenter', e => {
    if (e.pointerType === 'touch') return;
    side(e);
  });
  row.addEventListener('pointerleave', side);
});

/* ===== Scène produits ===== */
const sheets = $$('.sheet'), tabs = $$('[data-tab]'); let active = -1;
function setActive(i) {
  if (i === active) return;
  active = i; ND.active = i;
  sheets.forEach((s, j) => { s.classList.toggle('on', j === i); s.inert = j !== i; });
  tabs.forEach((t, j) => t.setAttribute('aria-pressed', j === i));
}
let inStage = false;
/* Progression 0 à 2 avec un palier sur chaque épice */
const plateau = t => { const v = clamp(t) * 2.999, f = Math.floor(v); return Math.min(2, f + smooth((v - f - .62) / .38)); };
tabs.forEach((t, i) => t.addEventListener('click', () => scrollTo({ top: ND.layout.stage + ND.layout.stageLen * ((i + .3) / 3), behavior: REDUCED ? 'auto' : 'smooth' })));

/* Survol : le couvercle se soulève. Glisser : le bocal tourne. */
const grab = $('#grab'); let dragX = null;
grab.addEventListener('pointerenter', e => {
  if (e.pointerType === 'touch') return;
  ND.lidOpen = true;
});
grab.addEventListener('pointerleave', () => { ND.lidOpen = false; });
grab.addEventListener('pointerdown', e => {
  dragX = e.clientX; grab.setPointerCapture(e.pointerId);
  if (e.pointerType === 'touch') ND.lidOpen = !ND.lidOpen;
});
grab.addEventListener('pointermove', e => { if (dragX !== null) { ND.spinV = (e.clientX - dragX) * .012; ND.spin += ND.spinV; dragX = e.clientX; } });
['pointerup', 'pointercancel'].forEach(t => grab.addEventListener(t, () => { dragX = null; }));

/* ===== Doses ===== */
const doseEls = $$('.dose'); let dish = 0;
$$('.dose canvas').forEach((c, i) => {
  const x = c.getContext('2d'), p = PRODUCTS[i];
  x.fillStyle = p.color; x.beginPath(); x.moveTo(0, 46);
  for (let k = 0; k <= 300; k += 10) x.lineTo(k, 30 - Math.sin(k / 300 * Math.PI) * 24 + Math.random() * 5);
  x.lineTo(300, 640); x.lineTo(0, 640); x.fill();
  x.globalCompositeOperation = 'source-atop';
  for (let k = 0; k < 5200; k++) { x.fillStyle = p.grains[k % 4]; x.fillRect(Math.random() * 300, Math.random() * 640, 2.4, 2.4); }
});
function setDish(i) {
  dish = i; const d = DISHES[i].d;
  $$('[data-dish]').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  doseEls.forEach((el, j) => {
    $('.dose__fill', el).style.setProperty('--h', d[j] ? .12 + d[j] / 2 * .46 : 0);
    el.classList.toggle('nil', !d[j]);
    const num = $('.dose__num', el); num.textContent = String(d[j]).replace('.', ',');
    num.classList.remove('pop'); void num.offsetWidth; num.classList.add('pop');
  });
  $('#addDish').textContent = d.every(Boolean) ? 'Ajouter les trois épices au panier' : 'Ajouter ces deux épices au panier';
}
$('#dishes').addEventListener('click', e => { const b = e.target.closest('[data-dish]'); if (b) setDish(+b.dataset.dish); });
$('#addDish').addEventListener('click', e => add(DISHES[dish].d.map((q, i) => q ? i : -1).filter(i => i >= 0), e.currentTarget));

/* ===== Panier ===== */
let cart = [0, 0, 0];
try { const c = JSON.parse(localStorage.getItem('nd-cart')); if (Array.isArray(c) && c.length === 3) cart = c.map(n => clamp(Math.trunc(+n) || 0, 0, 99)); } catch {}
const drawer = $('#cart'), cartBtn = $('#cartOpen');
function add(ids, from) {
  ids.forEach(i => { cart[i] = Math.min(99, cart[i] + 1); });
  const a = from.getBoundingClientRect(), b = cartBtn.getBoundingClientRect();
  dust.burst(a.left + a.width / 2, a.top + a.height / 2, ids.flatMap(i => PRODUCTS[i].grains), 70, 8, { x: b.left + b.width / 2, y: b.top + b.height / 2 });
  setTimeout(() => { cartBtn.classList.remove('bump'); void cartBtn.offsetWidth; cartBtn.classList.add('bump'); renderCart(); }, REDUCED ? 0 : 700);
  $('#live').textContent = ids.map(i => PRODUCTS[i].name).join(', ') + ' : ajouté au panier.';
}
function renderCart() {
  const n = cart.reduce((a, b) => a + b, 0), total = cart.reduce((s, q, i) => s + q * PRODUCTS[i].price, 0);
  $('#cartCount').textContent = n;
  try { localStorage.setItem('nd-cart', JSON.stringify(cart)); } catch {}
  $('#cartList').innerHTML = n ? PRODUCTS.map((p, i) => cart[i] ? `
    <li class="item"><img data-thumb="${i}" src="${ND.thumbs[i]}" alt="">
      <div><p class="item__name">${p.name}</p>
        <div class="item__qty"><button class="btn" type="button" data-q="${i},-1" aria-label="Retirer un ${p.name}">−</button><span>${cart[i]}</span><button class="btn" type="button" data-q="${i},1" aria-label="Ajouter un ${p.name}">+</button></div></div>
      <span>${euro(cart[i] * p.price)}</span></li>` : '').join('')
    : '<li class="cart__empty">Votre panier est vide.<button class="btn btn--full btn--lg" type="button" data-shop>Choisir mes épices</button></li>';
  $('#cartFoot').innerHTML = n ? `<p class="cart__total">Total <b>${euro(total)}</b></p><button class="btn btn--full btn--lg" type="button" data-checkout>Commander</button><p class="cart__note" role="status"></p>` : '';
}
cartBtn.addEventListener('click', () => { renderCart(); drawer.showModal(); });
$('#cartClose').addEventListener('click', () => drawer.close());
drawer.addEventListener('click', e => {
  if (e.target === drawer && e.clientX < drawer.getBoundingClientRect().left) return drawer.close();
  const q = e.target.closest('[data-q]');
  if (q) {
    const key = q.dataset.q, [i, d] = key.split(',').map(Number);
    cart[i] = clamp(cart[i] + d, 0, 99); renderCart();
    ($(`[data-q="${key}"]`, drawer) || $('#cartClose')).focus();
  }
  if (e.target.closest('[data-shop]')) { drawer.close(); $('#boutique').scrollIntoView(); }
  /* À brancher : Stripe, Shopify, etc. */
  if (e.target.closest('[data-checkout]')) $('.cart__note', drawer).textContent = 'Le paiement n’est pas encore ouvert. Votre panier reste enregistré sur cet appareil.';
});
document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) add([+b.dataset.add], b); });

/* ===== Bandeau ===== */
const track = $('.marquee__track'); track.innerHTML += track.innerHTML; let mx = 0;

/* ===== Boucle principale ===== */
let last = performance.now(), s = scrollY;
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000) || .016; last = now;
  const L = ND.layout; s = scrollY;

  dust.frame(dt);

  // Le texte s'allume mot à mot
  const wp = (s - L.words + L.H * .25) / (L.wordsLen + L.H * .1);
  if (wp > -.2 && wp < 1.3) wordEls.forEach((w, i) => w.style.setProperty('--on', clamp(wp * 1.15 * wordEls.length - i).toFixed(2)));

  // Noms géants derrière les bocaux
  const t = (s - L.stage) / L.stageLen; ND.stageP = plateau(t);
  inStage = s > L.stage - L.H * .9 && s < L.stage + L.stageLen + L.H;
  $('#names').style.visibility = inStage ? 'visible' : 'hidden';
  if (inStage) {
    const enter = Math.max(0, L.stage - s), leave = Math.max(0, s - L.stage - L.stageLen);
    nameEls.forEach((n, i) => {
      const d = i - ND.stageP, drift = (clamp(t) * 3 - i - .5) * -L.W * .03;
      n.style.visibility = Math.abs(d) < .98 ? 'inherit' : 'hidden';
      n.style.transform = `translate(-50%,-50%) translate(${d * L.W * 1.05 + (L.mobile ? 0 : drift)}px,${enter - leave}px)`;
    });
  }
  setActive(Math.round(ND.stageP));
  const theme = s > L.stage - L.H * .5 && s < L.stage + L.stageLen + L.H * .45 ? PRODUCTS[active].id : '';
  if (theme !== document.documentElement.dataset.theme) document.documentElement.dataset.theme = theme;

  // Filigranes : dessin au trait et parallaxe
  leaves.forEach(l => {
    const v = (s + L.H - l.top) / (L.H + l.h); if (v < -.3 || v > 1.4) return;
    l.el.style.transform = REDUCED ? '' : `translateY(${(v - .5) * l.sp * L.H}px) rotate(${(v - .5) * l.sp * 40}deg)`;
    l.el.style.setProperty('--draw', REDUCED ? 1 : clamp(l.top < L.H ? .25 + now / 2600 : v * 1.9).toFixed(3));
  });

  // Bandeau : défile doucement
  if (!REDUCED) {
    mx -= 70 * dt; const half = track.scrollWidth / 2; if (-mx > half) mx += half;
    track.style.transform = `translateX(${mx}px)`;
  }

  ND.tick.forEach(f => f(dt, s, now));
  requestAnimationFrame(loop);
}

setDish(0); renderCart();
ND.ready = Promise.race([
  Promise.all([document.fonts.load('100px "Medula One"', 'ABC'), document.fonts.load('700 100px "Baloo Thambi 2"', 'கரம்'), document.fonts.load('600 16px Khand'), document.fonts.load('700 16px Khand'), document.fonts.load('100px "Alfa Slab One"'), document.fonts.load('700 50px Kalam', 'é')]),
  new Promise(r => setTimeout(r, 3000)),
]).catch(() => {}).then(() => {
  measure(); requestAnimationFrame(loop);
  let w = innerWidth, h = innerHeight, id;
  new ResizeObserver(() => { // ignore la barre d'adresse mobile
    if (innerWidth === w && Math.abs(innerHeight - h) < 130 && ND.layout.mobile) return;
    clearTimeout(id); id = setTimeout(() => { w = innerWidth; h = innerHeight; measure(); ND.onResize?.(); }, 120);
  }).observe(document.documentElement);
  addEventListener('resize', () => { if (innerHeight !== h && !ND.layout.mobile) { clearTimeout(id); id = setTimeout(() => { w = innerWidth; h = innerHeight; measure(); ND.onResize?.(); }, 120); } });
});
