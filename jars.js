/* Les trois bocaux 3D : géométrie, étiquettes et chorégraphie au scroll. */
(async () => {
  let T;
  try { [T] = await Promise.all([import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js'), ND.ready]); }
  catch { document.documentElement.classList.add('no-3d'); return; }
  const { PRODUCTS, REDUCED, clamp, smooth } = ND;
  const canvas = document.getElementById('jars');
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true }); }
  catch { return; }
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new T.Scene(), FOV = 24, DIST = 16;
  const cam = new T.PerspectiveCamera(FOV, 1, .1, 60); cam.position.z = DIST;
  const VH = 2 * DIST * Math.tan(FOV * Math.PI / 360); // hauteur visible à z = 0

  /* Studio : panneaux lumineux chauds, reflétés par le verre et le couvercle */
  const studio = new T.Scene(); studio.background = new T.Color('#6a5c55');
  const panel = (c, i, w, h, x, y, z) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m);
  };
  panel('#ffffff', 7, 2.2, 9, -7, 1, 4); panel('#fff3e0', 4, 1.2, 9, 7, 0, 3);
  panel('#ffffff', 4, 8, 3, 0, 8, 2); panel('#ffd9a0', 2, 10, 2, 0, -2, -8);
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(studio, .03).texture;
  const key = new T.DirectionalLight('#ffffff', 1.5); key.position.set(-4, 5, 7); scene.add(key);
  const rim = new T.DirectionalLight('#ffffff', 1); rim.position.set(5, 2, -4); scene.add(rim);

  /* ----- Textures ----- */
  const aniso = renderer.capabilities.getMaxAnisotropy();
  /* Étiquette : papier crème, bandeau festonné, nom en caractères d'affiche, écriture à la main, frise au dos */
  const LAB_H = 1.36, LW = 4096, LH = 876, CREAM = '#fff1d6', DARK = '#33130f';
  function icon(x, kind, px, py, s) {
    x.save(); x.translate(px, py); x.scale(s, s); x.lineWidth = .05; x.lineJoin = x.lineCap = 'round'; x.strokeStyle = DARK;
    const shape = (fill, f) => { x.beginPath(); f(); x.fillStyle = fill; x.fill(); x.stroke(); };
    if (kind === 'cannelle') {
      for (const [r, dx, dy] of [[-.95, -.08, -.22], [-.6, .05, .02]]) {
        x.save(); x.translate(dx, dy); x.rotate(r);
        shape('#b4602a', () => x.roundRect(-.95, -.15, 1.9, .3, .12));
        x.beginPath(); x.moveTo(-.7, -.02); x.lineTo(.55, -.02); x.stroke();
        shape('#e0a163', () => x.ellipse(.9, 0, .09, .15, 0, 0, 7)); x.restore();
      }
      x.translate(.3, .5); // anis étoilé
      for (let a = 0; a < 8; a++) { x.save(); x.rotate(a * Math.PI / 4); shape('#8c3d1a', () => { x.moveTo(0, 0); x.quadraticCurveTo(.15, -.2, 0, -.46); x.quadraticCurveTo(-.15, -.2, 0, 0); }); x.restore(); }
      shape('#f3b23c', () => x.arc(0, 0, .09, 0, 7));
    } else if (kind === 'curcuma') {
      // Rhizome : un corps noueux, des doigts de longueurs inégales, une tranche coupée orange vif
      x.rotate(-.25);
      const finger = (fx, fy, rot, len, w) => {
        x.save(); x.translate(fx, fy); x.rotate(rot);
        shape('#c9832b', () => x.roundRect(-w, -len, w * 2, len + w, w));
        for (const k of [.35, .65]) { x.beginPath(); x.moveTo(-w * .55, -len * k); x.quadraticCurveTo(0, -len * k + .07, w * .3, -len * k); x.stroke(); }
        x.restore();
      };
      finger(-.45, -.1, -.5, .62, .16); finger(.05, -.1, .12, .85, .17); finger(.45, 0, .85, .6, .15); finger(-.3, .1, -2.5, .5, .14);
      shape('#c9832b', () => { x.moveTo(-.85, .02); x.bezierCurveTo(-.8, -.35, -.3, -.3, 0, -.24); x.bezierCurveTo(.35, -.32, .7, -.2, .72, .08); x.bezierCurveTo(.7, .4, .2, .3, -.05, .34); x.bezierCurveTo(-.4, .42, -.85, .35, -.85, .02); });
      x.translate(.52, .55);
      shape('#ff9d0a', () => x.ellipse(0, 0, .34, .27, 0, 0, 7));
      x.strokeStyle = '#c45a00'; x.beginPath(); x.ellipse(0, 0, .2, .15, 0, 0, 7); x.stroke();
    } else {
      for (const [cx, cy, r] of [[-.45, -.45, -.6], [.3, -.6, .5], [.02, 0, -.15], [.55, .12, .9], [-.5, .4, .7], [.15, .65, -.8]]) {
        x.save(); x.translate(cx, cy); x.rotate(r);
        shape('#c08a45', () => { x.moveTo(0, -.42); x.quadraticCurveTo(.26, 0, 0, .42); x.quadraticCurveTo(-.26, 0, 0, -.42); });
        for (const k of [-.1, 0, .1]) { x.beginPath(); x.moveTo(0, -.32); x.quadraticCurveTo(k * 1.3, 0, 0, .32); x.stroke(); }
        x.restore();
      }
    }
    x.restore();
  }
  function labelTexture(p) {
    const c = document.createElement('canvas'); c.width = LW; c.height = LH;
    const x = c.getContext('2d'), { main, icon: kind, script } = p.jar, STRIP = 762;
    x.fillStyle = CREAM; x.fillRect(0, 0, LW, LH); x.textAlign = 'center';
    // Mot ajusté en largeur et étiré en hauteur, comme un caractère bois
    const wood = (t, cx, base, w, cap, fill, shadow) => {
      x.font = '100px "Alfa Slab One"'; const m = x.measureText(t), sx = w / m.width, sy = cap / m.actualBoundingBoxAscent;
      x.save(); x.translate(cx, base); x.scale(sx, sy);
      if (shadow) { x.fillStyle = shadow; for (let i = 9; i > 0; i--) x.fillText(t, i / sx, i / sy); }
      x.fillStyle = fill; x.fillText(t, 0, 0); x.restore();
    };
    // Frise du dos, dans l'esprit de l'intérieur du coffret
    for (const cx of [0, 2048, 4096]) {
      x.save(); x.beginPath(); x.rect(cx - 350, 0, 700, STRIP); x.clip();
      x.fillStyle = '#ffc526'; x.fillRect(cx - 350, 0, 700, STRIP);
      x.strokeStyle = '#ee5fa7'; x.lineWidth = 20;
      for (const d of [1, -1]) for (let k = -5; k < 6; k++) {
        x.beginPath(); for (let j = -2; j < 22; j++) { const y = j * 40, X = cx + k * 233 + d * (y - 381) * .61; x.lineTo(X + (j % 2 ? 9 : -9), y); } x.stroke();
      }
      for (let r = -1; r < 5; r++) for (let k = -2; k < 3; k++) icon(x, kind, cx + k * 233 + (r % 2 ? 116 : 0), 381 + (r - 2) * 191, 44);
      x.restore();
      x.fillStyle = main; x.fillRect(cx - 362, 0, 12, STRIP); x.fillRect(cx + 350, 0, 12, STRIP);
    }
    for (const cx of [1024, 3072]) {
      // Bandeau de marque
      x.fillStyle = main; x.fillRect(cx - 400, 0, 800, 222);
      for (let i = 0; i < 10; i++) { x.beginPath(); x.arc(cx - 360 + i * 80, 222, 40, 0, Math.PI); x.fill(); }
      wood('SUVAÏ', cx, 148, 600, 120, CREAM); x.fillStyle = CREAM; x.font = '700 54px "Baloo Thambi 2"'; x.fillText('சுவை', cx, 206);
      // Nom de l'épice
      if (p.label.length > 1) { wood(p.label[0], cx, 418, 640, 116, DARK, main); wood(p.label[1], cx, 562, 780, 116, DARK, main); }
      else wood(p.label[0], cx, 550, p.label[0].length < 6 ? 660 : 800, 216, DARK, main);
      x.fillStyle = main; x.font = '700 70px "Baloo Thambi 2"'; x.fillText(p.tamil, cx, 646);
      x.fillStyle = DARK; x.font = '700 54px Kalam'; x.fillText(script, cx, 728);
      const half = x.measureText(script).width / 2 + 26;
      x.strokeStyle = main; x.lineWidth = 8; x.lineCap = 'round';
      for (const d of [-1, 1]) { x.beginPath(); for (let k = 0; k <= 130; k += 4) x.lineTo(cx + d * (half + k), 712 + Math.sin(k / 130 * Math.PI * 6) * 9); x.stroke(); }
      // Côtés
      icon(x, kind, cx - 530, 470, 100); icon(x, kind, cx + 530, 470, 100);
      x.fillStyle = DARK; x.font = '700 52px Kalam';
      x.save(); x.translate(cx + 530, 100); x.rotate(-.1); ['Parfums', 'd’Inde pour', 'tous les jours'].forEach((t, i) => { x.font = `700 ${i > 1 ? 35 : 43}px Kalam`; x.fillText(t, 0, i * 58); }); x.restore();
      x.font = '700 58px Khand'; ['BOCAL', 'DE 60 G'].forEach((t, i) => x.fillText(t, cx - 530, 120 + i * 60));
    }
    // Ruban du bas
    x.fillStyle = main; x.fillRect(0, STRIP, LW, LH - STRIP);
    x.fillStyle = CREAM; x.font = '700 62px Khand';
    const words = ['Dal', 'Curry', 'Riz', 'Légumes rôtis', 'Pois chiches', 'Soupe'], gap = 96, total = words.reduce((s, w) => s + x.measureText(w).width + gap, 0), reps = Math.floor(LW / total), extra = (LW / reps - total) / words.length;
    x.textAlign = 'left'; let X = 20;
    for (let r = 0; r < reps; r++) for (const w of words) {
      x.fillText(w, X, 840); X += x.measureText(w).width; const m = X + (gap + extra) / 2;
      x.beginPath(); x.moveTo(m, 801); x.lineTo(m + 13, 819); x.lineTo(m, 837); x.lineTo(m - 13, 819); x.fill(); X += gap + extra;
    }
    // Grain du papier
    for (let i = 0; i < 16000; i++) { x.fillStyle = i % 2 ? 'rgba(80,30,10,.05)' : 'rgba(255,255,255,.1)'; x.fillRect(Math.random() * LW, Math.random() * LH, 4, 4); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return t;
  }
  function spiceTexture(p, bump) {
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    x.fillStyle = bump ? '#555' : p.color; x.fillRect(0, 0, 512, 512);
    const n = p.seeds ? 2600 : 15000;
    for (let i = 0; i < n; i++) {
      const g = Math.random() * 255 | 0; x.fillStyle = bump ? `rgb(${g},${g},${g})` : p.grains[i % 4];
      x.save(); x.translate(Math.random() * 512, Math.random() * 512);
      if (p.seeds) { x.rotate(Math.random() * 3.14); x.beginPath(); x.ellipse(0, 0, 11, 3, 0, 0, 7); x.fill(); if (!bump) { x.strokeStyle = '#5d3a14'; x.lineWidth = .8; x.stroke(); } }
      else x.fillRect(0, 0, 3, 3);
      x.restore();
    }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(p.seeds ? 4 : 5, p.seeds ? 4 : 5); if (!bump) t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return t;
  }

  /* ----- Géométries ----- */
  const V = a => a.map(([x, y]) => new T.Vector2(x, y));
  const curve = (pts, n) => new T.SplineCurve(V(pts)).getPoints(n);
  // Pot trapu à large ouverture, col fileté
  const glassGeo = new T.LatheGeometry([...V([[0, -1], [.82, -1]]), ...curve([[.88, -.995], [.97, -.94], [1, -.83]], 8), ...V([[1, .58]]), ...curve([[1, .62], [.975, .72], [.91, .78], [.87, .8]], 12), ...V([[.86, 1]])], 96);
  const rimGeo = new T.TorusGeometry(.85, .022, 12, 96), threadGeo = new T.TorusGeometry(.865, .014, 8, 96);
  const spiceGeo = new T.LatheGeometry([...V([[0, -.94], [.8, -.94]]), ...curve([[.86, -.93], [.93, -.88], [.955, -.79]], 6), ...V([[.955, .55], [.9, .64], [.5, .69], [0, .72]])], 72);
  { // coordonnées de texture proportionnelles à la longueur réelle, sinon les grains s'étirent
    const a = spiceGeo.attributes.position, u = spiceGeo.attributes.uv, n = spiceGeo.parameters.points.length;
    for (let i = 0, l = 0; i < a.count; i++) {
      if (i % n) l += Math.hypot(Math.hypot(a.getX(i), a.getZ(i)) - Math.hypot(a.getX(i - 1), a.getZ(i - 1)), a.getY(i) - a.getY(i - 1)); else l = 0;
      u.setY(i, l / (Math.PI * 1.9));
    }
  }
  const labelGeo = new T.CylinderGeometry(1.012, 1.012, LAB_H, 96, 1, true);
  // Couvercle en métal doré : dessus plat, arête douce, bord roulé
  const lidGeo = new T.LatheGeometry([...V([[0, .12], [.72, .12], [.75, .135]]), ...curve([[.82, .135], [.885, .115], [.915, .05]], 10), ...V([[.915, -.12]]), ...curve([[.915, -.13], [.938, -.15], [.93, -.178], [.9, -.18]], 8), ...V([[.888, -.17], [.888, .09], [0, .09]])].reverse(), 128);
  const LID_Y = .96;

  const glassMat = new T.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .22, roughness: .04, metalness: 0, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.6, depthWrite: false });

  const lidMat = new T.MeshStandardMaterial({ color: '#e3ad4a', metalness: 1, roughness: .3, envMapIntensity: 1.25, side: T.DoubleSide });

  const jars = PRODUCTS.map(p => {
    const root = new T.Group(), body = new T.Group(), lid = new T.Group(); root.add(body); body.add(lid);
    body.add(new T.Mesh(spiceGeo, new T.MeshStandardMaterial({ map: spiceTexture(p), bumpMap: spiceTexture(p, true), bumpScale: 2.2, roughness: .95, envMapIntensity: .55 })));
    const label = new T.Mesh(labelGeo, new T.MeshStandardMaterial({ map: labelTexture(p), roughness: .62, envMapIntensity: .5 }));
    label.rotation.y = -Math.PI / 2; label.position.y = -.13; body.add(label);
    const glass = new T.Mesh(glassGeo, glassMat); glass.renderOrder = 2; body.add(glass);
    for (const [g, y] of [[rimGeo, 1], [threadGeo, .92], [threadGeo, .85]]) { const r = new T.Mesh(g, glassMat); r.rotation.x = Math.PI / 2; r.position.y = y; r.renderOrder = 2; body.add(r); }
    lid.add(new T.Mesh(lidGeo, lidMat)); lid.position.y = LID_Y; body.position.y = -.05;
    scene.add(root);
    return { root, body, lid, open: 0, openV: 0, cur: null, drop: REDUCED ? 0 : 1, dropV: 0 };
  });
  const JAR_H = 2.45;

  /* ----- Vignettes pour la boutique et le panier ----- */
  function thumbs() {
    renderer.setPixelRatio(1); renderer.setSize(420, 560, false);
    cam.aspect = .75; cam.updateProjectionMatrix();
    jars.forEach((j, i) => {
      jars.forEach(o => { o.root.visible = o === j; });
      j.root.position.set(0, 0, 0); j.root.rotation.set(.08, -.12, 0); j.root.scale.setScalar(VH * .86 / JAR_H);
      renderer.render(scene, cam); ND.thumbs[i] = canvas.toDataURL('image/png');
    });
    ND.refreshThumbs();
  }

  /* ----- Chorégraphie -----
     x, y : fraction de l'écran depuis le centre. h : hauteur du bocal / hauteur d'écran. */
  const TAU = Math.PI * 2;
  const hero = i => ND.layout.mobile
    ? { x: [-.27, .02, .29][i], y: .5 - (ND.layout.gap[0] + ND.layout.gap[1]) / 2 / ND.layout.H - (i === 1 ? .01 : 0), h: [.21, .24, .21][i] * Math.min(1, (ND.layout.gap[1] - ND.layout.gap[0]) / ND.layout.H / .25), ry: [.35, 0, -.35][i], rx: .08, rz: [.08, 0, -.08][i] }
    : { x: [-.085, .095, .275][i], y: [-.15, -.135, -.15][i], h: [.37, .42, .37][i], ry: [.4, 0, -.4][i], rx: .06, rz: [.1, -.03, -.12][i] };
  const stage = (i, p) => {
    const d = i - p, m = ND.layout.mobile;
    return { x: d * .95, y: (m ? .07 : .02) - Math.abs(d) * .12, h: m ? .33 : .6, ry: REDUCED ? 0 : d * TAU, rx: .09, rz: REDUCED ? 0 : -d * .7 };
  };
  const wordsPose = i => i ? { ...stage(i, 0), x: .95 * i + .3 }
    : ND.layout.mobile ? { x: .16, y: -.27, h: .36, ry: -TAU * .5, rx: .15, rz: -.3 }
      : { x: .31, y: -.02, h: .84, ry: -TAU * .5, rx: .12, rz: -.22 };
  const finale = i => ND.layout.mobile
    ? { x: [-.28, 0, .28][i], y: [-.02, .02, -.02][i], h: [.28, .33, .28][i], ry: [.3, 0, -.3][i], rx: .06, rz: [.1, 0, -.1][i] }
    : { x: [-.165, 0, .165][i], y: [-.1, -.09, -.1][i], h: [.31, .35, .31][i], ry: [.35, 0, -.35][i], rx: .05, rz: [.12, 0, -.12][i] };
  const mix = (a, b, t) => { const o = {}; for (const k in a) o[k] = a[k] + (b[k] - a[k]) * t; return o; };

  function pose(i, s) {
    const L = ND.layout, w0 = L.words, w1 = L.words + L.wordsLen, A = L.stage, B = A + L.stageLen;
    if (s < w0) return mix(hero(i), wordsPose(i), smooth(s / w0));
    if (s < w1) { const o = wordsPose(i); if (!REDUCED) { o.ry += (s - w0) / (w1 - w0) * TAU * .5; } return o; }
    if (s < A) { const a = wordsPose(i); if (!REDUCED) a.ry += TAU * .5; return mix(a, stage(i, 0), smooth((s - w1) / (A - w1))); }
    if (s <= B) return stage(i, ND.stageP);
    if (s < B + L.H * 1.1) { const o = stage(i, 2); o.y += (s - B) / L.H; o.ry += (s - B) / L.H * 2; return o; }
    // Final : les bocaux sont posés dans la section et montent avec elle
    const rest = L.max, gap = (rest - s) / L.H;
    if (gap < 1.1) { const o = finale(i), g = Math.max(0, gap); o.y -= g * (1 + i * .25); o.ry += g * (i - 1 || .6) * 4; if (gap < 0) o.y -= gap; return o; }
    return null;
  }

  function resize() {
    const { W, H } = ND.layout;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, ND.layout.mobile ? 1.75 : 2)); renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix();
  }
  let tiltX = 0, tiltY = 0, blank = false, t0 = performance.now();
  function frame(dt, s, now) {
    const L = ND.layout, VW = VH * L.W / L.H, k = 1 - Math.exp(-dt * 11);
    tiltX += ((ND.pointer.y / L.H - .5) * .22 - tiltX) * k * .4; tiltY += ((ND.pointer.x / L.W - .5) * .5 - tiltY) * k * .4;
    if (!REDUCED) { ND.spinV *= .9; ND.spin *= Math.exp(-dt * .9); }
    let any = false;
    jars.forEach((j, i) => {
      const p = pose(i, s);
      if (!p) { j.root.visible = false; j.cur = null; return; }
      if (!j.cur) j.cur = { ...p }; else for (const q in p) j.cur[q] += (p[q] - j.cur[q]) * k;
      const c = j.cur; j.root.visible = Math.abs(c.x) < .95 && Math.abs(c.y) < 1.2; if (!j.root.visible) return; any = true;
      // Arrivée : les bocaux tombent et rebondissent
      if (j.drop && now - t0 > 500 + i * 160) { j.dropV -= dt * 3.4; j.drop += j.dropV * dt; if (j.drop <= 0) { j.drop = 0; if (Math.abs(j.dropV) > .35) { j.drop = .0001; j.dropV *= -.36; } } }
      const bob = REDUCED ? 0 : Math.sin(now / 900 + i * 1.7) * .006;
      const on = ND.active === i && s >= L.stage - 2 && s <= L.stage + L.stageLen;
      // Le bocal central passe devant ses voisins, sans paraître plus gros
      const sc = c.h * VH / JAR_H, z = i === 1 ? sc * 1.7 : 0, f = (DIST - z) / DIST;
      j.root.position.set(c.x * VW * f, (c.y + bob + j.drop * .95) * VH * f, z);
      j.root.scale.setScalar(sc * f);
      j.root.rotation.set(c.rx + (REDUCED ? 0 : tiltX), 0, c.rz);
      j.body.rotation.y = c.ry + (REDUCED ? 0 : tiltY) + (on ? ND.spin : 0);
      // Couvercle sur ressort
      const target = on && ND.lidOpen ? 1 : 0;
      j.openV += ((target - j.open) * 130 - j.openV * 13) * dt; j.open += j.openV * dt;
      j.lid.position.y = LID_Y + Math.max(-.02, j.open) * .42; j.lid.rotation.z = j.open * -.26; j.lid.rotation.y = j.open * 2;
    });
    if (any) { renderer.render(scene, cam); blank = false; } else if (!blank) { renderer.clear(); blank = true; }
  }

  thumbs(); resize(); ND.onResize = resize; ND.tick.push(frame);
})();
