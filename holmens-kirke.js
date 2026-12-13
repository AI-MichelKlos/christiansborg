// ============================================================================ HOLMENS KIRKE
// Flådens kirke ved Holmens Kanal, over for Christiansborg. Bygget som ankersmedje i 1563 under Frederik 2., taget i
// brug som kirke i 1619 under Christian 4. og udvidet til den ligearmede korskirke, den er i dag, i 1641-43 under
// Leonhard Blasius. Koret vender mod sydvest i stedet for mod øst.
//
// Sådan ser den rigtige kirke ud, og sådan er den bygget her:
//  - Murene er røde teglsten, men siden restaureringen i 1871-72 er de dækket af rødt cementpuds med imiterede hvide
//    fuger. Derfor er muren her en jævn, varm rød flade med et fint hvidt fugenet, ikke spraglet teglstensmur.
//  - Den sydvestlige fløj fra 1563 har sin oprindelige renæssancegavl med vandrette og lodrette inddelinger og en
//    svunget kam. Gavlene i korskirken fra 1641-43 er bygget efter samme skema. Her er de bygget med tre afsatser,
//    svungne volutter imellem, sandstensbånd på hver afsats, spir på skuldrene og en kugle i toppen.
//  - Hver langmur har fire høje, fladbuede vinduer indfattet i sandsten. Her har hvert vindue sålbænk, vanger,
//    fladbuet stik og slutsten.
//  - Over korsskæringen sidder en kobberindfattet tagrytter med lanterne, løgkuppel, slankt spir og forgyldt kugle.
//  - Hovedindgangen blev flyttet til den nordvestlige gavl i 1871 og fik en portal med dele fra Roskilde Domkirkes
//    kongeportal fra 1635. Foran kirken ligger den lille skriftemålsbygning fra samme restaurering.
//  - Gravkapellet langs kanalen er fra 1705-08 af J.C. Ernst i nederlandsk barok, inddelt i 8 + 5 + 8 fag af pilastre,
//    hvor de midterste fem har segmentbuer over vinduerne.
// Kilder: lex.dk "Holmens Kirke" og fotos af kirken. Omrids og højder er som før fra 3D-delene i OpenStreetMap.
//
// Tagene er grønt kobber her, selv om den rigtige kirkes tagflader er sorte tegl; kun tagrytteren er kobber. Det er
// et bevidst valg i spillet, og kirken er også grøn på spillets kort.
//
// Ydelse: alt det faste er få meshes. Sandsten er ét instanceret mesh, vinduesglasset går i spillets egne instanceskort,
// og lyset om aftenen er spillets egne natskær (addGlow). Kuplen og spiret er drejede
// profiler med få sider. Modulet har sine egne tilfældige tal, så resten af verden ikke flytter sig.

export function holmensKirke(H) {
  const { THREE, world, mesh, box, tm, toon, ctex, prismGeo, shapeOf, edgesOf, insetRing, ptIn,
    mulberry32, GOLD, WOFF, WIN, _e, _q, SCENEVISNING, addGlow, boxGeo } = H;
  // Modellen er delt op efter den fælles scenevisning, så den kan genbruges hele året:
  //  - murværk, vinduer, gavle, tage, tagrytter og portal er permanente og ved intet om årstiden
  //  - FIN slår de fineste, men dyreste bygningsdetaljer til (urskiver, fialer, nicher, dørbeslag)
  //  - JUL slår alene juleudsmykningen til (grangirlanden over døren og det ekstra lys ved indgangen)
  //  - sne lægges af spillets egen vejrkode oven på modellen, så dette modul rører den ikke
  const FIN = SCENEVISNING.detaljer, JUL = SCENEVISNING.julepynt;

  const rand = mulberry32(1619);   // egne tilfældige tal, så intet andet i verden flytter sig
  const jit = (hex, amt) => { const c = new THREE.Color(hex), h = {}; c.getHSL(h); c.setHSL(h.h, h.s, Math.min(1, Math.max(0, h.l + (rand() - 0.5) * amt))); return '#' + c.getHexString(); };
  const prik = (g, w, h, n, a = 0.08, s = 2) => { for (let i = 0; i < n; i++) { g.fillStyle = rand() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; g.fillRect(rand() * w, rand() * h, s, s); } };

  // ---------------------------------------------------------------- materialer
  // Pudset mur med imiterede hvide fuger: en varm rød flade med et fint, lyst fugenet og en smule liv i fladen.
  const pudsTex = ctex(256, 256, (g, w, h) => {
    g.fillStyle = '#b2503a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { g.globalAlpha = 0.16; g.fillStyle = jit('#b2503a', 0.22); const r = 10 + rand() * 46; g.beginPath(); g.arc(rand() * w, rand() * h, r, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    const rows = 18, cols = 9, bh = h / rows, bw = w / cols;   // fugenettet, ridset op som på den rigtige kirke
    g.strokeStyle = 'rgba(243,236,226,0.72)'; g.lineWidth = 1.1;
    for (let r = 0; r <= rows; r++) { g.beginPath(); g.moveTo(0, r * bh); g.lineTo(w, r * bh); g.stroke(); }
    for (let r = 0; r < rows; r++) { const off = (r % 2) * bw / 2;
      for (let c = -1; c <= cols; c++) { g.beginPath(); g.moveTo(c * bw + off, r * bh); g.lineTo(c * bw + off, (r + 1) * bh); g.stroke(); } }
    prik(g, w, h, 420, 0.045);
  }, { rep: 0.42 });
  // Kobber med patina: lodrette ståsømsfalse og skjolder i flere grønne toner, som et tag der har ligget længe.
  const kobberTex = (grund) => ctex(128, 128, (g, w, h) => {
    g.fillStyle = grund; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.globalAlpha = 0.2; g.fillStyle = jit(grund, 0.3); const r = 6 + rand() * 26; g.beginPath(); g.arc(rand() * w, rand() * h, r, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    for (let c = 0; c <= 8; c++) { const x = c * w / 8;   // falsene
      g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(x - 1, 0, 2, h);
      g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(x + 1, 0, 1.4, h); }
    prik(g, w, h, 260, 0.05);
  }, { rep: 0.5 });

  const puds = toon('#ffffff', { map: pudsTex });
  const kobber = toon('#ffffff', { map: kobberTex('#5aa58e'), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const kobberM = toon('#ffffff', { map: kobberTex('#3f7f6b') });     // mørkere kobber til rygninger og skygget kobber
  const sand = tm('#e6d6b0'), sandM = tm('#cfbd94'), granit = tm('#7d7468'), trae = tm('#53341f'), jern = tm('#3a3f48');

  // ---------------------------------------------------------------- omrids og mål (uændret fra før)
  const body = [[215.0, -58.0], [206.6, -49.7], [201.7, -44.9], [212.7, -35.4], [225.9, -47.9], [236.6, -37.3], [247.3, -47.5],
                [237.4, -58.2], [249.8, -71.2], [237.8, -81.2], [225.7, -69.1], [214.7, -79.7], [204.0, -68.6]];
  const EAVE = 12.5, T = [223.5, -58.7];   // murhøjde og korsskæringens midte

  // sandsten samles i ét instanceret mesh til sidst
  const sten = [], stenM = [];
  const blok = (x, y, z, ry, w, h, d, moerk) => { _e.set(0, ry, 0, 'YXZ'); _q.setFromEuler(_e);
    (moerk ? stenM : sten).push(new THREE.Matrix4().compose(new THREE.Vector3(x, y + h / 2, z), _q.clone(), new THREE.Vector3(w, h, d))); };
  const ring = (r, y0, y1, mat, kant) => { const eg = new THREE.ExtrudeGeometry(shapeOf([r]), { depth: y1 - y0, bevelEnabled: false, curveSegments: 1 }); eg.rotateX(-Math.PI / 2); return mesh(eg, mat, 0, y0, 0, kant ? { edges: 25 } : { cast: false }); };

  // ---------------------------------------------------------------- murene, soklen og hovedgesimsen
  const g0 = new THREE.ExtrudeGeometry(shapeOf([body]), { depth: EAVE, bevelEnabled: false, curveSegments: 1 }); g0.rotateX(-Math.PI / 2);
  mesh(g0, puds, 0, 0, 0, { edges: 25 });
  ring(insetRing(body, -0.32), 0, 1.15, granit, true);          // granitsokkel hele vejen rundt
  ring(insetRing(body, -0.1), 1.15, 1.45, sandM, true);         // skråkant op fra soklen
  ring(insetRing(body, -0.45), EAVE - 0.8, EAVE, sand, true);   // hovedgesimsen under tagfoden
  ring(insetRing(body, -0.14), EAVE - 1.2, EAVE - 0.8, sand);   // et smalt bånd under den

  // ---------------------------------------------------------------- vinduerne: fire høje fladbuede i hver langmur
  // Glasset går i spillets egne instanceskort. Indfatningen er sandsten: sålbænk, to vanger, fladbuet stik og slutsten.
  const VH = 5.2, VB = 2.0, VY = 4.6;   // højde, bredde og underkant
  const kirkeVin = (kind, x, y, z, ry, w, h, lysP) => {
    _e.set(0, ry, 0, 'YXZ'); _q.setFromEuler(_e);
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.clone(), new THREE.Vector3(w, h, 1));
    WIN[kind] = WIN[kind] || { lit: [], dark: [] };
    (rand() < lysP ? WIN[kind].lit : WIN[kind].dark).push(m);
  };
  const vindue = (x, z, ry, nx, nz, lysP) => {
    kirkeVin('rect', x + nx * WOFF, VY + VH / 2, z + nz * WOFF, ry, VB, VH, lysP);
    const si = (t, o) => [x + nx * o - nz * t, z + nz * o + nx * t];   // t langs muren, o ud fra muren
    let [sx, sz] = si(0, 0.12); blok(sx, VY - 0.42, sz, ry, VB + 1.1, 0.42, 0.5);                      // sålbænken
    for (const s of [-1, 1]) { const [jx, jz] = si(s * (VB / 2 + 0.26), 0.1); blok(jx, VY, jz, ry, 0.52, VH + 0.1, 0.32); }   // vangerne
    for (let k = -2; k <= 2; k++) {   // det fladbuede stik, muret op af fem sten
      const [ax, az] = si(k * 0.52, 0.1);
      const m2 = new THREE.Matrix4(); _e.set(0, ry, 0, 'YXZ'); _q.setFromEuler(_e);
      m2.compose(new THREE.Vector3(ax, VY + VH + 0.26 - Math.abs(k) * 0.055, az), _q.clone(), new THREE.Vector3(k === 0 ? 0.62 : 0.5, k === 0 ? 0.78 : 0.56, 0.34));
      m2.multiply(new THREE.Matrix4().makeRotationZ(k * 0.1)); sten.push(m2);
    }
  };
  // fire vinduer i hver af de otte langmure, og ingen i gavlene (vestgavlens vinduer blev muret til i 1871)
  const gavlMidter = [];
  for (const e of edgesOf(body)) {
    if (e.len < 7) continue;
    if (e.len < 12.5) { gavlMidter.push(e); continue; }   // gavlenderne tager sig selv af nedenfor
    const n = Math.max(2, Math.min(4, Math.floor((e.len - 2) / 4.2)));
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n;
      vindue(e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t, e.ry, e.nx, e.nz, 0.45); }
  }

  // ---------------------------------------------------------------- renæssancegavlene med svunget kam
  // Tre afsatser med volutter imellem, sandstensbånd på hver afsats, små spir på skuldrene og en kugle i toppen.
  const AFSATS = [[1.0, 0.0, 0.2], [0.66, 0.46, 0.595], [0.34, 0.775, 0.855]];
  const gavlProfil = (hw, h) => {
    const p = [];
    for (let i = 0; i < AFSATS.length; i++) {
      const [w, v0, v1] = AFSATS[i], nx = AFSATS[i + 1];
      p.push([w * hw, v0 * h], [w * hw, v1 * h]);
      if (nx) for (let k = 1; k <= 9; k++) { const t = k / 10, s = t * t * (3 - 2 * t);
        p.push([(w + (nx[0] - w) * t) * hw, (v1 + (nx[1] - v1) * s) * h]); }
    }
    const wt = AFSATS[2][0], vt = AFSATS[2][2];
    for (let k = 1; k <= 7; k++) { const t = k / 7;   // den runde kam øverst
      p.push([wt * hw * Math.cos(t * Math.PI / 2), (vt + (1 - vt) * Math.sin(t * Math.PI / 2)) * h]); }
    return [...p, ...p.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
  };

  const GAVLH = 9.2, PAR = [
    [[201.7, -44.9], [212.7, -35.4], [249.8, -71.2], [237.8, -81.2]],
    [[236.6, -37.3], [247.3, -47.5], [214.7, -79.7], [204.0, -68.6]],
  ];
  const gavlInfo = [];
  for (const [a, b, c, d] of PAR) {
    const e1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e2 = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
    const len = Math.hypot(e2[0] - e1[0], e2[1] - e1[1]), span = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const G = new THREE.Group(); G.position.set((e1[0] + e2[0]) / 2, 0, (e1[1] + e2[1]) / 2);
    G.rotation.y = Math.atan2(-(e2[1] - e1[1]), e2[0] - e1[0]); world.add(G);
    // taget: to flader i kobber med en mørk rygning
    tagFlade(G, len - 0.6, span, 7.4);
    for (const s of [-1, 1]) {
      const hw = span / 2;
      const ge = prismGeo(gavlProfil(hw, GAVLH), 0.85); ge.rotateY(Math.PI / 2);
      mesh(ge, puds, s * (len / 2 - 0.3), EAVE, 0, { parent: G, edges: 30 });
      // sandstensbånd på hver afsats og en gesims i bunden af gavlen
      box(span + 0.5, 0.42, 1.15, sand, s * (len / 2 - 0.3), EAVE - 0.21, 0, { parent: G, cast: false, ry: Math.PI / 2 });
      for (const [w, , v1] of AFSATS) {
        box(2 * w * hw + 0.55, 0.3, 1.0, sand, s * (len / 2 - 0.3), EAVE + v1 * GAVLH + 0.15, 0, { parent: G, cast: false, ry: Math.PI / 2 });
        if (FIN) for (const q of [-1, 1]) {   // små fialer på skuldrene
          const px = s * (len / 2 - 0.3), pz = q * w * hw;
          mesh(new THREE.BoxGeometry(0.46, 0.3, 0.46), sand, px, EAVE + v1 * GAVLH + 0.45, pz, { parent: G });
          mesh(new THREE.ConeGeometry(0.26, 1.25, 6), sand, px, EAVE + v1 * GAVLH + 1.2, pz, { parent: G });
        }
      }
      // en blændniche i nederste afsats og en lille rund åbning over den
      box(2.6, 3.6, 0.14, sandM, s * (len / 2 - 0.3 + 0.44), EAVE + 1.3, 0, { parent: G, cast: false, ry: Math.PI / 2 });   // blændnichen i nederste afsats
      mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.34, 12), sand, s * (len / 2 - 0.1), EAVE + 6.1, 0, { parent: G, rz: Math.PI / 2 });
      mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.42, 12), jern, s * (len / 2 - 0.02), EAVE + 6.1, 0, { parent: G, rz: Math.PI / 2, cast: false });
      // kuglen og fløjen i toppen af kammen
      mesh(new THREE.SphereGeometry(0.42, 10, 8), GOLD, s * (len / 2 - 0.3), EAVE + GAVLH + 0.5, 0, { parent: G });
      mesh(new THREE.ConeGeometry(0.16, 1.0, 6), sand, s * (len / 2 - 0.3), EAVE + GAVLH + 1.3, 0, { parent: G });
      gavlInfo.push({ G, s, len, span });
    }
  }
  // kobbertaget: to flader med false og en mørk rygning
  function tagFlade(G, len, span, rise) {
    const over = 0.4, th = 0.3, half = span / 2, S = Math.hypot(half, rise), L = S + over, ang = Math.atan2(rise, half);
    for (const s of [1, -1]) {
      const m = new THREE.Mesh(boxGeo(len + 2 * over, th, L), kobber);
      const dz = (L / 2) * Math.cos(ang) * s, dy = rise - (L / 2) * Math.sin(ang);
      m.position.set(0, EAVE + dy + (th / 2) * Math.cos(ang), dz + (th / 2) * Math.sin(ang) * s);
      m.rotation.x = s * ang; m.castShadow = true; m.receiveShadow = true; G.add(m);
      box(len + 2 * over, 0.2, 0.28, kobberM, 0, EAVE + 0.08, (half + over * 0.8) * s, { parent: G, cast: false });   // tagrenden langs tagfoden
    }
    box(len + 2 * over, 0.34, 0.5, kobberM, 0, EAVE + rise + th * 0.9, 0, { parent: G, cast: false });   // rygningen
  }

  // ---------------------------------------------------------------- tagrytteren over korsskæringen
  // Ottekantet underdel i kobber, åben lanterne med buer og søjler, løgkuppel, slankt spir og forgyldt kugle med fløj.
  {
    const K = new THREE.Group(); K.position.set(T[0], 0, T[1]); world.add(K);
    const ottekant = (r0, r1, h, y, mat, seg = 8) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, 0, y + h / 2, 0, { parent: K, edges: 30 });
    ottekant(2.45, 2.75, 2.2, 18.6, kobberM);                       // foden, der rider på rygningen
    box(5.9, 0.42, 5.9, kobberM, 0, 21.0, 0, { parent: K, cast: false, ry: Math.PI / 8 });
    ottekant(2.3, 2.3, 4.6, 21.2, kobber);                          // selve klokkestokværket
    // urskiver mod de fire hovedretninger
    if (FIN) for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2;
      mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.2, 14), sand, Math.sin(a) * 2.3, 23.5, Math.cos(a) * 2.3, { parent: K, rx: Math.PI / 2, ry: a });
      mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.1, 14), tm('#f1ead8'), Math.sin(a) * 2.42, 23.5, Math.cos(a) * 2.42, { parent: K, rx: Math.PI / 2, ry: a, cast: false });
      for (const [l, w, rot] of [[0.68, 0.09, 1.1], [0.5, 0.11, -0.5]])
        mesh(new THREE.BoxGeometry(w, l, 0.06), jern, Math.sin(a) * 2.48 + Math.sin(a) * 0, 23.5 + Math.cos(rot) * l / 2, Math.cos(a) * 2.48, { parent: K, ry: a, rz: rot, cast: false });
    }
    box(5.5, 0.5, 5.5, sand, 0, 26.1, 0, { parent: K, cast: false, ry: Math.PI / 8 });   // gesims under lanternen
    // lanternen: otte søjler med rundbuer imellem, så lyset kan ses igennem
    const lanterne = new THREE.Group(); lanterne.position.y = 26.35; K.add(lanterne);
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2;
      mesh(new THREE.CylinderGeometry(0.17, 0.17, 3.1, 6), kobberM, Math.sin(a) * 1.95, 1.55, Math.cos(a) * 1.95, { parent: lanterne });
      const b = (k + 0.5) / 8 * Math.PI * 2;
      mesh(new THREE.TorusGeometry(0.62, 0.12, 5, 10, Math.PI), kobberM, Math.sin(b) * 1.95, 2.5, Math.cos(b) * 1.95, { parent: lanterne, ry: b, cast: false });
      kirkeVin('arch', T[0] + Math.sin(b) * 1.9, 27.6, T[1] + Math.cos(b) * 1.9, b, 0.85, 2.0, 0.95);
    }
    ottekant(2.25, 2.0, 0.45, 29.3, kobberM);
    // løgkuplen: en drejet profil, så den buler ud og snører ind foroven
    const kupPts = [[0.05, 0], [1.1, 0.12], [1.55, 0.6], [1.62, 1.25], [1.42, 1.95], [1.0, 2.5], [0.55, 2.85], [0.3, 3.05], [0.12, 3.2]];
    const kupGeo = new THREE.LatheGeometry(kupPts.map(([x, y]) => new THREE.Vector2(x * 1.3, y * 1.05)), 10);
    mesh(kupGeo, kobber, 0, 29.75, 0, { parent: K, edges: 40 });
    mesh(new THREE.SphereGeometry(0.5, 10, 8), kobberM, 0, 33.3, 0, { parent: K });
    // det slanke spir og den forgyldte kugle med fløj
    mesh(new THREE.CylinderGeometry(0.1, 0.42, 9.6, 8), kobber, 0, 38.3, 0, { parent: K, edges: 40 });
    mesh(new THREE.SphereGeometry(0.46, 12, 9), GOLD, 0, 43.5, 0, { parent: K });
    mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.0, 5), GOLD, 0, 44.8, 0, { parent: K });
    mesh(new THREE.BoxGeometry(1.25, 0.52, 0.05), GOLD, 0.6, 45.5, 0, { parent: K, cast: false });
    addGlow(T[0], 27.6, T[1], 11); addGlow(T[0], 23.5, T[1], 7);   // lanternen lyser om aftenen hele året
  }

  // ---------------------------------------------------------------- hovedindgangen og skriftemålsbygningen
  // Skriftemålsbygningen fra 1871-72 ligger foran kirken mod vest, og hovedportalen sidder i gavlen bag den.
  {
    const ind = [[194.6, -59.4], [190.4, -54.2], [198.2, -47.6], [202.4, -52.8]];
    const bag = [[202.4, -52.8], [198.2, -47.6], [202.0, -44.6], [206.2, -49.8]];
    const IH = 7.4, BH = 8.6;
    for (const [r, h] of [[ind, IH], [bag, BH]]) {
      const eg = new THREE.ExtrudeGeometry(shapeOf([r]), { depth: h, bevelEnabled: false, curveSegments: 1 }); eg.rotateX(-Math.PI / 2);
      mesh(eg, puds, 0, 0, 0, { edges: 25 });
      ring(insetRing(r, -0.3), 0, 1.0, granit, true);
      ring(insetRing(r, -0.4), h - 0.65, h, sand, true);
    }
    // valmet kobbertag over begge led
    for (const [r, h, w, d] of [[ind, IH, 6.7, 9.6], [bag, BH, 5.4, 6.6]]) {
      const cx = r.reduce((s, p) => s + p[0], 0) / 4, cz = r.reduce((s, p) => s + p[1], 0) / 4;
      const ry = Math.atan2(r[1][0] - r[0][0], r[1][1] - r[0][1]);
      const grp = new THREE.Group(); grp.position.set(cx, h, cz); grp.rotation.y = ry; world.add(grp);
      mesh(new THREE.CylinderGeometry(0.01, Math.max(w, d) * 0.62, 2.5, 4), kobber, 0, 1.25, 0, { parent: grp, ry: Math.PI / 4, edges: 40 });
      mesh(new THREE.SphereGeometry(0.3, 8, 6), GOLD, 0, 2.7, 0, { parent: grp });
    }
    // portalen: sokkel, to søjler, gesims, trekantgavl og en tung egetræsdør med beslag
    const px = 192.5, pz = -56.8, pry = Math.atan2(-0.78, -0.62);   // vender ud mod Holmens Bro
    const P = new THREE.Group(); P.position.set(px, 0, pz); P.rotation.y = pry; world.add(P);
    box(4.0, 0.4, 1.3, granit, 0, 0.2, 0.42, { parent: P, cast: false });    // trappetrinene
    box(4.6, 0.26, 1.9, granit, 0, 0.08, 0.75, { parent: P, cast: false });
    box(3.7, 4.5, 0.5, sand, 0, 2.6, -0.1, { parent: P });                   // portalens indfatning i muren
    box(2.2, 3.5, 0.4, trae, 0, 2.1, 0.12, { parent: P });                   // de to egetræsfløje
    box(0.11, 3.5, 0.44, sandM, 0, 2.1, 0.15, { parent: P, cast: false });
    if (FIN) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) mesh(new THREE.SphereGeometry(0.075, 6, 5), jern, s * 0.55, 1.0 + k * 0.62, 0.33, { parent: P, cast: false });
    for (const s of [-1, 1]) {   // de to søjler med base og kapitæl
      box(0.58, 0.3, 0.58, sand, s * 1.45, 0.42, 0.3, { parent: P });
      mesh(new THREE.CylinderGeometry(0.21, 0.24, 3.3, 10), sand, s * 1.45, 2.25, 0.3, { parent: P, edges: 40 });
      box(0.62, 0.3, 0.62, sand, s * 1.45, 4.0, 0.3, { parent: P });
    }
    box(4.1, 0.5, 1.0, sand, 0, 4.4, 0.22, { parent: P });                   // gesimsen over søjlerne
    mesh(prismGeo([[-1.9, 0], [1.9, 0], [0, 1.15]], 0.9), sand, 0, 4.65, 0.22, { parent: P, edges: 30 });   // trekantgavlen over gesimsen
    box(1.0, 0.72, 0.16, sandM, 0, 5.08, 0.6, { parent: P, cast: false });   // kongeportalens våbenskjold i gavlfeltet
    box(1.2, 0.14, 0.2, sand, 0, 4.66, 0.6, { parent: P, cast: false });
    mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.16, 10), GOLD, 0, 5.52, 0.62, { parent: P, cast: false });
    if (FIN) for (let k = 0; k < 5; k++) { const a3 = k / 5 * Math.PI * 2;
      mesh(new THREE.ConeGeometry(0.045, 0.14, 4), GOLD, Math.cos(a3) * 0.18, 5.64, 0.62 + Math.sin(a3) * 0.05, { parent: P, cast: false }); }
    mesh(new THREE.SphereGeometry(0.22, 10, 8), GOLD, 0, 6.05, 0.22, { parent: P });
    // de to lygter ved døren hører til kirken og lyser hele året
    for (const s of [-1, 1]) {
      mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.2, 5), jern, s * 2.15, 3.0, 0.62, { parent: P });
      mesh(new THREE.BoxGeometry(0.34, 0.07, 0.34), jern, s * 2.15, 2.33, 0.62, { parent: P });   // bund
      mesh(new THREE.BoxGeometry(0.30, 0.40, 0.30), tm('#ffe9bc'), s * 2.15, 2.57, 0.62, { parent: P, cast: false });   // ruderne
      for (const a of [-1, 1]) for (const b2 of [-1, 1])   // de fire hjørnestivere
        mesh(new THREE.BoxGeometry(0.05, 0.40, 0.05), jern, s * 2.15 + a * 0.155, 2.57, 0.62 + b2 * 0.155, { parent: P, cast: false });
      mesh(new THREE.ConeGeometry(0.30, 0.20, 4), jern, s * 2.15, 2.88, 0.62, { parent: P, cast: false });
      addGlow(px + Math.cos(pry) * s * 2.15, 2.6, pz - Math.sin(pry) * s * 2.15, 4);
    }
    addGlow(px, 4.4, pz, 8);
    if (JUL) for (let k = 0; k <= 8; k++) { const t = k / 8;   // grangirlanden over døren, kun når der er julepynt
      mesh(new THREE.SphereGeometry(0.26, 7, 5), tm('#2f5f3a'), -1.7 + t * 3.4, 3.95 - Math.sin(t * Math.PI) * 0.5, 0.5, { parent: P, cast: false });
      if (k % 4 === 0) mesh(new THREE.SphereGeometry(0.13, 6, 5), tm('#b3262a'), -1.7 + t * 3.4, 3.72 - Math.sin(t * Math.PI) * 0.5, 0.64, { parent: P, cast: false });
    }
  }

  // ---------------------------------------------------------------- varmt lys i kirkens vinduer efter mørkets frembrud
  // Varmt lys i vinduerne efter mørkets frembrud, hele året. Kun murene ud mod byen og kanalen, så det ikke koster
  // flere tegnekald end nødvendigt.
  for (const e of edgesOf(body)) { if (e.len < 12.5 || e.nx > 0.2) continue;
    addGlow(e.mx + e.nx * 1.6, VY + VH * 0.55, e.mz + e.nz * 1.6, 8); }

  // ---------------------------------------------------------------- gravkapellet langs kanalen (1705-08, J.C. Ernst)
  // Én lang murflade på 21 fag delt 8 + 5 + 8 af pilastre, hvor de midterste fem har segmentbuer over vinduerne.
  {
    const CH = [[213, -35], [263, -2], [267, -12], [219, -41]], CH_H = 9, chRand = mulberry32(1708);
    const chG = new THREE.ExtrudeGeometry(shapeOf([CH]), { depth: CH_H, bevelEnabled: false, curveSegments: 1 }); chG.rotateX(-Math.PI / 2);
    mesh(chG, puds, 0, 0, 0, { edges: 25 });
    const chRoof = new THREE.ShapeGeometry(shapeOf([CH])); chRoof.rotateX(-Math.PI / 2);
    mesh(chRoof, kobber, 0, CH_H + 0.05, 0, { cast: false });
    ring(insetRing(CH, -0.28), 0, 0.9, granit, true);
    ring(insetRing(CH, -0.4), CH_H - 0.65, CH_H, sand, true);
    ring(insetRing(CH, -0.12), CH_H - 1.0, CH_H - 0.65, sand);
    const chFri = (x, z) => !ptIn(body, x, z);
    const chVin = (kind, x, y, z, ry) => { _e.set(0, ry, 0, 'YXZ'); _q.setFromEuler(_e);
      const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.clone(), new THREE.Vector3(1.4, 4.6, 1));
      WIN[kind] = WIN[kind] || { lit: [], dark: [] };
      (chRand() < (FIN ? 0.42 : 0.3) ? WIN[kind].lit : WIN[kind].dark).push(m); };
    for (const e of edgesOf(CH)) {
      const ry = Math.atan2(e.nx, e.nz), at = (t, off) => [e.a[0] + (e.b[0] - e.a[0]) * t + e.nx * off, e.a[1] + (e.b[1] - e.a[1]) * t + e.nz * off];
      if (e.len > 30) {
        const nb = 21;
        for (let i = 0; i <= nb; i++) { const t = i / nb, bred = i === 8 || i === 13, [x, z] = at(t, 0.1);
          if (chFri(x + e.nx * 1.2, z + e.nz * 1.2)) blok(x, 0.9, z, ry, bred ? 1.0 : 0.55, CH_H - 1.0 - 0.9, 0.36); }
        for (let i = 0; i < nb; i++) { const t = (i + 0.5) / nb, [x, z] = at(t, WOFF);
          if (!chFri(x + e.nx * 1.2, z + e.nz * 1.2)) continue;
          const mid = i >= 8 && i < 13;
          chVin(mid ? 'arch' : 'rect', x, 4.55, z, ry);
          const [sx, sz] = at(t, 0.1); blok(sx, 2.3, sz, ry, 1.75, 0.16, 0.36); }
      } else if (e.len > 8 && chFri(e.mx + e.nx * 1.2, e.mz + e.nz * 1.2)) {
        const [x, z] = at(0.5, WOFF); chVin('arch', x, 4.55, z, ry);
        const [sx, sz] = at(0.5, 0.1); blok(sx, 2.3, sz, ry, 1.75, 0.16, 0.36);
      }
    }
  }

  // ---------------------------------------------------------------- al sandstenen som ét instanceret mesh
  for (const [liste, mat] of [[sten, sand], [stenM, sandM]]) {
    if (!liste.length) continue;
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, liste.length);
    liste.forEach((m, i) => im.setMatrixAt(i, m));
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; world.add(im);
  }
}
