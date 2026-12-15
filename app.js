/* New Delhices : contenu, panier, grains et effets de scroll.
   Les bocaux 3D sont dans jars.js. */

/* ===== À personnaliser : produits, prix, textes ===== */
const PRODUCTS = [
  {
    id: 'garam', name: 'Garam masala', hindi: 'गरम मसाला', label: ['GARAM', 'MASALA'],
    jar: { main: '#e63a1c', icon: 'cannelle', script: 'Chaud, rond, parfumé' }, // étiquette
    price: 6.9, size: 'Bocal de 60 g',
    desc: 'Un mélange chaud et rond. Ajoutez-le en fin de cuisson, c’est là qu’il donne tout son parfum.',
    notes: ['Cannelle', 'Cardamome', 'Poivre', 'Girofle'],
    color: '#96451f', grains: ['#96451f', '#b55a2a', '#6e2d13', '#cf7a3c'],
  },
  {
    id: 'curcuma', name: 'Curcuma', hindi: 'हल्दी', label: ['CURCUMA'],
    jar: { main: '#e8690c', icon: 'curcuma', script: 'Doux, doré, terreux' },
    price: 5.9, size: 'Bocal de 60 g',
    desc: 'Terreux, doux, et d’un jaune qui tache les doigts. Une demi-cuillère suffit à dorer un riz pour quatre.',
    notes: ['Terreux', 'Doux', 'Légèrement amer'],
    color: '#f7a011', grains: ['#f7a011', '#ffb92e', '#e68405', '#ffcb52'],
  },
  {
    id: 'cumin', name: 'Cumin', hindi: 'जीरा', label: ['CUMIN'],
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
      <p class="sheet__hindi" lang="hi" style="--i:0">${p.hindi}</p>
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
    <img class="row__img" data-thumb="${i}" src="${ND.thumbs[i]}" alt="">
    <h3 class="row__name">${p.name}</h3>
    <p class="row__meta">${p.notes.map((n, k) => k ? n.toLowerCase() : n).join(', ')}<br>${p.size}</p>
    <div class="row__buy"><span class="row__price">${euro(p.price)}</span>
    <button class="btn btn--lg" type="button" data-add="${i}" aria-label="Ajouter ${p.name} au panier">Ajouter</button></div>
  </li>`).join('');
$('#dishes').innerHTML = DISHES.map((d, i) => `<button class="btn" type="button" data-dish="${i}" aria-pressed="false">${d.name}</button>`).join('');
$('#doses').innerHTML = PRODUCTS.map((p, i) => `
  <div class="dose"><div class="dose__fill" style="--h:0;--i:${i}"><canvas width="300" height="640"></canvas></div>
  <b class="dose__num">0</b><span class="dose__unit">c. à café</span><span class="dose__name">${p.name}</span></div>`).join('');

/* Découpe des titres en lettres (survol) et du texte en mots (scroll) */
function letters(el, text) {
  el.setAttribute('aria-label', el.getAttribute('aria-label') || text);
  el.setAttribute('role', 'heading'); el.setAttribute('aria-level', '2');
  el.innerHTML = text.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span class="ch">${c}</span>`).join('')}</span>`).join(' ');
}
$$('[data-rise]').forEach(h => letters(h, h.textContent));
letters($('#endTitle'), 'À TABLE!');
const words = $('#wordsText');
words.innerHTML = words.textContent.replace(/ ([:!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').split(/[ \n]+/).map(w => `<span>${w}</span>`).join(' ');
const wordEls = $$('span', words);

/* Les lettres géantes s'écrasent sous le curseur, leurs voisines suivent */
if (HOVER && !REDUCED) $$('.display, .end__title').forEach(h => {
  const cs = $$('.ch', h);
  h.addEventListener('pointermove', e => cs.forEach(c => {
    const r = c.parentElement.getBoundingClientRect();
    const cx = r.left + c.offsetLeft - c.parentElement.offsetLeft * (c.offsetParent === c.parentElement ? 0 : 1) + c.offsetWidth / 2;
    const near = e.clientY > r.top && e.clientY < r.bottom ? clamp(1 - Math.abs(e.clientX - cx) / (c.offsetHeight * .9)) : 0;
    c.style.scale = `${1 + near * .07} ${1 - near * .22}`;
  }));
  h.addEventListener('pointerleave', () => cs.forEach(c => { c.style.scale = ''; }));
});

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
const heroLines = $$('.hero__title .line'), nameEls = $$('.name'), endTitle = $('#endTitle');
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
  dust.resize(); grains.build();
}

/* ===== Titre d'accueil en grains d'épice ===== */
const grains = (() => {
  const cv = $('#grains'), ctx = cv.getContext('2d'), hero = $('#hero');
  const COL = ['#e63a1c', '#cf2d12', '#f9602f'];
  let n = 0, hx, hy, x, y, vx, vy, rx, ry, cnt = [0, 0, 0], g = 3, dpr = 1, born = false, awake = true, lastS = -1;
  let px = -999, py = -999, pvx = 0, pvy = 0;
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' && !e.isPrimary) return;
    const nx = e.clientX, ny = e.clientY + scrollY;
    if (px > -900) { pvx = nx - px; pvy = ny - py; }
    px = nx; py = ny; awake = true;
  }, { passive: true });

  function build() {
    if (REDUCED) return;
    const W = hero.offsetWidth, H = hero.offsetHeight + 1;
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    const off = document.createElement('canvas'); off.width = W; off.height = H;
    const o = off.getContext('2d', { willReadFrequently: true });
    o.font = getComputedStyle($('#heroTitle')).fontSize + ' "Medula One"';
    const box = hero.getBoundingClientRect();
    heroLines.forEach(l => {
      const b = document.createElement('i'); b.style.cssText = 'display:inline-block;width:0;height:0';
      l.append(b);
      const at = [l.textContent, l.getBoundingClientRect().left - box.left, b.getBoundingClientRect().bottom - box.top];
      o.globalCompositeOperation = 'source-over'; o.fillText(...at);
      o.lineWidth = parseFloat(o.font) * .016; o.strokeText(...at); // même épaisseur que le titre HTML
      b.remove();
    });
    const d = o.getImageData(0, 0, W, H).data;
    let ink = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 120) ink++;
    g = Math.max(1.3, Math.sqrt(ink / (W < 800 ? 13000 : 24000)));
    const pts = [[], [], []];
    for (let j = 0; j < H; j += g) for (let i = 0; i < W; i += g) {
      const a = i + (Math.random() - .5) * g * .9, b = j + (Math.random() - .5) * g * .9; // léger désordre, pour un bord poudreux
      if (d[((b | 0) * W + (a | 0)) * 4 + 3] > 120) { const r = Math.random(); pts[r < .72 ? 0 : r < .88 ? 1 : 2].push(a - g * .6, b - g * .6); }
    }
    cnt = pts.map(p => p.length / 2); n = cnt[0] + cnt[1] + cnt[2];
    const all = pts.flat();
    [hx, hy, x, y, vx, vy, rx, ry] = Array.from({ length: 8 }, () => new Float32Array(n));
    for (let i = 0; i < n; i++) {
      hx[i] = all[i * 2]; hy[i] = all[i * 2 + 1]; rx[i] = Math.random(); ry[i] = Math.random();
      if (born) { x[i] = hx[i]; y[i] = hy[i]; }
      else { x[i] = hx[i] + (rx[i] - .5) * 260; y[i] = -40 - ry[i] * H * 1.1; } // pluie d'épices à l'arrivée
    }
    born = true; awake = true;
    document.documentElement.classList.add('grains-on');
  }

  function frame(dt, s) {
    if (!n || s > ND.layout.H * 1.1) return;
    if (s !== lastS) awake = true;
    lastS = s;
    if (!awake) return;
    const k = dt * 60, blow = clamp((s / ND.layout.H - .08) / .8), b2 = blow * blow;
    const R = ND.layout.mobile ? 60 : 105, R2 = R * R, sp = Math.hypot(pvx, pvy), force = Math.min(sp, 60) * .09; // sans mouvement, les lettres se reforment
    const damp = Math.pow(.86, k), W = cv.width / dpr, size = g * 1.35;
    let energy = 0, idx = 0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, cv.height / dpr);
    for (let c = 0; c < 3; c++) {
      ctx.fillStyle = COL[c];
      for (let e = idx + cnt[c]; idx < e; idx++) {
        const i = idx;
        // Au scroll, le titre s'envole sur la droite
        const tx = hx[i] + b2 * (200 + rx[i] * 1500), ty = hy[i] - b2 * (ry[i] - .25) * 700;
        const dx = x[i] - px, dy = y[i] - py, d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const d = Math.sqrt(d2) || 1, f = (1 - d / R) * force * k * (.35 + rx[i] * 1.3);
          vx[i] += dx / d * f * 2.2 + pvx * .035 * rx[i]; vy[i] += dy / d * f * 2.2 + pvy * .035 * ry[i];
        }
        const pull = .022 + ry[i] * .03;
        vx[i] = (vx[i] + (tx - x[i]) * pull * k) * damp; vy[i] = (vy[i] + (ty - y[i]) * pull * k) * damp;
        x[i] += vx[i] * k; y[i] += vy[i] * k;
        energy += Math.abs(vx[i]) + Math.abs(vy[i]);
        if (x[i] < W + 4) ctx.fillRect(x[i], y[i], size, size);
      }
    }
    pvx *= .8; pvy *= .8;
    if (energy / n < .004 && sp < .1) awake = false;
  }
  return { build, frame };
})();

/* ===== Poussière : traînée, gerbes, vol vers le panier ===== */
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
let lastTrail = { x: 0, y: 0 };
addEventListener('pointermove', e => {
  ND.pointer.x = e.clientX; ND.pointer.y = e.clientY;
  if (e.pointerType !== 'mouse') return;
  if (Math.hypot(e.clientX - lastTrail.x, e.clientY - lastTrail.y) > 26) {
    lastTrail = { x: e.clientX, y: e.clientY };
    dust.burst(e.clientX, e.clientY, ['#e63a1c', '#e468a5', '#1560a8', '#d9692a'], 2, 1.6);
  }
}, { passive: true });

/* ===== Survols ===== */
document.addEventListener('pointerover', e => {
  const b = e.target.closest?.('.btn'); if (!b || b.contains(e.relatedTarget)) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty('--mx', e.clientX - r.left + 'px'); b.style.setProperty('--my', e.clientY - r.top + 'px');
});
if (HOVER && !REDUCED) $$('[data-magnet]').forEach(b => {
  b.addEventListener('pointermove', e => {
    const r = b.getBoundingClientRect();
    b.style.translate = `${(e.clientX - r.left - r.width / 2) * .22}px ${(e.clientY - r.top - r.height / 2) * .3}px`;
  });
  b.addEventListener('pointerleave', () => { b.style.translate = ''; });
});
const peek = $('#peek'); const pk = { x: 0, y: 0, r: 0 };
$$('.row').forEach(row => {
  const side = e => { const r = row.getBoundingClientRect(); row.style.setProperty('--from', e.clientY < r.top + r.height / 2 ? '0%' : '100%'); };
  row.addEventListener('pointerenter', e => {
    if (e.pointerType === 'touch') return;
    side(e); if (!peek.classList.contains('on')) { pk.x = e.clientX; pk.y = e.clientY; }
    peek.src = ND.thumbs[row.dataset.i]; peek.classList.add('on');
  });
  row.addEventListener('pointerleave', e => { side(e); peek.classList.remove('on'); });
  $('.btn', row).addEventListener('pointerenter', () => peek.classList.remove('on'));
  $('.btn', row).addEventListener('pointerleave', () => { if (HOVER && row.matches(':hover')) peek.classList.add('on'); });
});

/* ===== Scène produits ===== */
const sheets = $$('.sheet'), tabs = $$('[data-tab]'); let active = -1;
function setActive(i) {
  if (i === active) return;
  const first = active < 0; active = i; ND.active = i;
  sheets.forEach((s, j) => { s.classList.toggle('on', j === i); s.inert = j !== i; });
  tabs.forEach((t, j) => t.setAttribute('aria-pressed', j === i));
  if (!first && inStage) dust.burst(ND.layout.W / 2, ND.layout.H * (ND.layout.mobile ? .42 : .5), PRODUCTS[i].grains, 110, 13);
}
let inStage = false;
/* Progression 0 à 2 avec un palier sur chaque épice */
const plateau = t => { const v = clamp(t) * 2.999, f = Math.floor(v); return Math.min(2, f + smooth((v - f - .62) / .38)); };
tabs.forEach((t, i) => t.addEventListener('click', () => scrollTo({ top: ND.layout.stage + ND.layout.stageLen * ((i + .3) / 3), behavior: REDUCED ? 'auto' : 'smooth' })));

/* Survol : le couvercle se soulève. Glisser : le bocal tourne. */
const grab = $('#grab'); let dragX = null;
grab.addEventListener('pointerenter', e => {
  if (e.pointerType === 'touch') return;
  ND.lidOpen = true; dust.burst(ND.layout.W / 2, ND.layout.H * .24, PRODUCTS[active].grains, 40, 6);
});
grab.addEventListener('pointerleave', () => { ND.lidOpen = false; });
grab.addEventListener('pointerdown', e => {
  dragX = e.clientX; grab.setPointerCapture(e.pointerId);
  if (e.pointerType === 'touch') { ND.lidOpen = !ND.lidOpen; if (ND.lidOpen) dust.burst(ND.layout.W / 2, ND.layout.H * .3, PRODUCTS[active].grains, 40, 6); }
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
let last = performance.now(), s = scrollY, prevS = scrollY, vel = 0;
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000) || .016; last = now;
  const L = ND.layout; s = scrollY;
  vel += ((s - prevS) / dt / 1000 - vel) * Math.min(1, dt * 8); prevS = s;
  ND.vel = vel;

  grains.frame(dt, s); dust.frame(dt);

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
      n.style.transform = `translate(-50%,-50%) translate(${d * L.W * 1.05 + (L.mobile ? 0 : drift)}px,${enter - leave}px) skewX(${clamp(d * -22 - vel * 1.2, -24, 24)}deg)`;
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

  // Titres : les lettres montent avec le scroll
  risers.forEach(r => {
    const top = r.el.getBoundingClientRect().top; if (top > L.H * 1.3 || top < -L.H) return;
    r.cs.forEach((c, i) => { const p = REDUCED ? 1 : smooth((L.H * 1.02 - top) / (L.H * .42) - i * .05); c.style.transform = p < 1 ? `translateY(${(1 - p) * 75}%) rotate(${(1 - p) * (i % 2 ? 16 : -16)}deg)` : ''; });
  });

  // Bandeau : accélère et penche avec le scroll
  if (!REDUCED) {
    mx -= (70 + Math.abs(vel) * 420) * dt; const half = track.scrollWidth / 2; if (-mx > half) mx += half;
    track.style.transform = `translateX(${mx}px) skewX(${clamp(-vel * 5, -18, 18)}deg)`;
  }
  // Bocal qui suit le curseur dans la boutique
  const ox = pk.x; pk.x += (ND.pointer.x - pk.x) * Math.min(1, dt * 9); pk.y += (ND.pointer.y - pk.y) * Math.min(1, dt * 9);
  pk.r += (clamp((pk.x - ox) * 1.4, -22, 22) - pk.r) * .15;
  peek.style.transform = `translate(${pk.x + 20}px,${pk.y}px) translateY(-50%) rotate(${pk.r}deg)`;

  ND.tick.forEach(f => f(dt, s, now));
  requestAnimationFrame(loop);
}
const risers = $$('.display, .end__title').map(el => ({ el, cs: $$('.ch', el) }));

setDish(0); renderCart();
ND.ready = Promise.race([
  Promise.all([document.fonts.load('100px "Medula One"', 'ABC'), document.fonts.load('100px "Yatra One"', 'गरम'), document.fonts.load('600 16px Khand'), document.fonts.load('700 16px Khand'), document.fonts.load('100px "Alfa Slab One"'), document.fonts.load('700 50px Kalam', 'é')]),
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
