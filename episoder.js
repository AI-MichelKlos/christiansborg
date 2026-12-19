// Små julescener langs vejene i julespillet (kun i kalender-sporet, fx ?spor=jul). Udarbejdet med AI (Claude) og med begrænset mennesketjek.
//
// Fem små optrin, som Ida går forbi på vej mellem nisserne. De siger ikke noget, de er bare noget at se på:
//   1. Højbro Plads: en mandelbod med glød og damp fra panden og en lille kø
//   2. Slotspladsen: en far, der slæber på et alt for stort juletræ. Han trækker, glider og sætter sig i sneen, og børnene griner
//   3. Slotspladsen ved Tårnet: en julemand med en messingklokke ved en gryde og et kor på fire, der synger »Glade jul«
//   5. Ridebanen: to børn kaster snebolde efter en snemand med slips, hat og mappe
//   6. Slotspladsen ved porten til Rigsdagsgården: ti venlige demonstranter med et banner: Drop opholdskravet (igen).
//      To stormlygter hænger i bannerstængerne, og en hund med nissehue snuser rundt i snoren
//      Ved siden af dem holder en kaffevogn, hvor to i blå flyverdragter byder på kaffe
//   7. Tøjhusgade: cyklister, der kører frem og tilbage i højre side af vejen, og tre parkerede cykler ved en husmur
//   8. Bibliotekshaven: H.C. Andersen går en tur om bassinet med høj hat og stok og letter på hatten for Ida
//   9. Højbro Plads: en skøjtebane med lyskæder, hvor fem løber rundt, og en pige laver piruetter
//  10. Slotsholmskanalen: en nisse padler frem og tilbage i en rød kajak under Højbro og vinker til Ida
//  11. Pladsen ved Thorvaldsens Museum: et julemarked med 14 boder, et juletræ, ståborde med gløgg og masser af mennesker
//  12. Slotspladsen foran slottets hovedindgang: en mandelbod og en gløggbod side om side med et juletræ imellem
//  13. Slotspladsen nord for faren: et juletræssalg med stativ, savbuk, nettemaskine og en tændt olietønde
//  14. Slotspladsen vest for statuen: to nisser, der skubber en alt for stor snebold og giver slip, når Ida kommer
//  15. Slotspladsen øst for statuen: et luciaoptog på otte børn med lys, der går langsomt rundt i en oval
//  16. Højbro Plads, lige ved startstedet: Michel fra Danske A-kasser står med et skilt og vinker en julehilsen til
//      sine kolleger. Det er den eneste scene, der henvender sig direkte til den, der spiller
//
// index.html kalder episoder(...) én gang i KALENDER-blokken og derefter update(dt, t, pos, ude) i hver frame.
// Ydelse: alle figurer er bagt til få meshes (menneske() i index.html), geometri og materialer deles, hver scene vises
// og animeres kun, når Ida er tæt på (kortere på lav grafik), og det hele er skjult, når hun er indendørs.
// Tekster og kommentarer må ikke indeholde tankestreg. Brug bindestreg.

import { slaede } from './slaede.js';   // Julemanden i kanen, der flyver forbi, når det sner

export function episoder(H) {
  const { THREE, dyn, menneske, tm, TX, groundAt, colCirc, GFX, isTouch } = H;
  const gruppe = new THREE.Group(); gruppe.name = 'episoder'; dyn.add(gruppe);
  const lav = !!isTouch, skygge = !isTouch;
  const EP = [];
  const sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const ramp = (t, a, b) => sm((t - a) / (b - a));
  const lerp = (a, b, k) => a + (b - a) * k;
  const v3 = new THREE.Vector3();

  // delt geometri og materialer
  const G = {
    kugle: new THREE.SphereGeometry(1, 12, 9),
    lilleKugle: new THREE.SphereGeometry(1, 7, 5),
    kasse: new THREE.BoxGeometry(1, 1, 1),
    cyl: new THREE.CylinderGeometry(1, 1, 1, 10),
    kegle: new THREE.ConeGeometry(1, 1, 9),
  };
  const M = {
    sne: tm('#f4f7fa'), kul: tm('#24221f'), gulerod: tm('#e07a2e'), trae: tm('#7a4f2e'), moerktTrae: tm('#4a3323'),
    groen: tm('#1f5a37'), roed: tm('#b3262a'), hvid: tm('#eef0ee'), kobber: tm('#b8733a'), mandel: tm('#8a5a33'),
    sort: tm('#202226'), messing: tm('#d9b25a'), jern: tm('#3a3c40'),
  };
  const glodMat = (farve, op = 0.8) => new THREE.SpriteMaterial({ map: TX.glow, color: farve, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending });
  const dampMat = () => new THREE.SpriteMaterial({ map: TX.glow, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false });
  const stk = (geo, mat, parent, x, y, z, sx, sy = sx, sz = sx, skyg = true) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = skyg && skygge; m.receiveShadow = true; parent.add(m); return m;
  };

  // en person i spillets egen stil. o går videre til menneske(); enkel: hovedet sidder på kroppen (færre dele)
  const person = (o) => menneske(Object.assign({ enkel: true, skygge, detalje: 'lav' }, o));   // lav detalje: de står lidt væk fra vejen
  const hue = (farve, kant = '#f4f1ea') => (g, head, part, m) => {   // en strikhue med kvast
    part(new THREE.SphereGeometry(0.158, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.52), m(farve), head, 0, 0.02, -0.004).scale.set(1, 1.05, 1.04);
    part(new THREE.TorusGeometry(0.15, 0.03, 6, 16), m(kant), head, 0, 0.035, -0.004).rotation.x = Math.PI / 2;
    part(new THREE.SphereGeometry(0.05, 8, 6), m(kant), head, 0, 0.19, -0.01);
  };
  const flere = (...fns) => (...a) => { for (const f of fns) if (f) f(...a); };

  // en scene: et sted, en vinkel (hvilken vej den vender) og en funktion, der animerer den
  function scene(x, z, ry, byg) {
    const g = new THREE.Group(); g.position.set(x, groundAt(x, z, 1.5), z); g.rotation.y = ry; gruppe.add(g);
    const e = { x, z, g, t: Math.random() * 10, upd: null };
    // lokale koordinater -> verden (til kollision)
    e.ver = (lx, lz) => [x + lx * Math.cos(ry) + lz * Math.sin(ry), z - lx * Math.sin(ry) + lz * Math.cos(ry)];
    e.upd = byg(g, e); g.traverse(o => { if (o.isGroup && !o.userData.fri) saml(o); }); g.visible = false; EP.push(e); return e;
  }
  // de faste ting i en gruppe bliver lagt sammen til ét mesh pr. materiale, så der er færre ting at tegne
  function saml(grp) {
    const pr = new Map();
    for (const m of [...grp.children]) {
      if (!m.isMesh || m.userData.fri) continue;
      if (!pr.has(m.material)) pr.set(m.material, []);
      pr.get(m.material).push(m);
    }
    for (const [mat, liste] of pr) {
      if (liste.length < 2) continue;
      const dele = liste.map(m => { m.updateMatrix(); const g2 = m.geometry.toNonIndexed(); g2.applyMatrix4(m.matrix); grp.remove(m); return g2; });
      let n = 0; for (const d of dele) n += d.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let i = 0;
      for (const d of dele) { pos.set(d.attributes.position.array, i * 3); nor.set(d.attributes.normal.array, i * 3); i += d.attributes.position.count; d.dispose(); }
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); bg.computeBoundingSphere();
      const mm = new THREE.Mesh(bg, mat); mm.castShadow = liste.some(m => m.castShadow); mm.receiveShadow = true; grp.add(mm);
    }
  }
  const placer = (f, parent, x, z, ry) => { f.root.position.set(x, 0, z); f.root.rotation.y = ry; parent.add(f.root); return f; };

  // ---------------------------------------------------------------- fælles tøj og ansigter til folkene i alle optrin
  const ZF = 0.92;   // the body in menneske() is a little flatter front to back
  const SG = (r, w = 12, h = 9, ...a) => new THREE.SphereGeometry(r, w, h, ...a);
  const TG = (R, r, a = 6, b = 18, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, a, b, arc);
  const BG = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const CG = (r, l, w = 8) => new THREE.CapsuleGeometry(r, l, 2, w);
  const streg = (a, b, r, seg = 1) => new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...a), new THREE.Vector3(...b)), seg, r, 6);
  const ring = (part, m, farve, parent, R, r, y, zf = ZF, a = 6, b = 22, ol = 0) => { const t = part(TG(R, r, a, b), m(farve), parent, 0, y, 0, ol); t.rotation.x = Math.PI / 2; t.scale.set(1, zf, 1); return t; };
  const fz = (foran, y, x) => Math.sqrt(Math.max(0, (foran(y) / ZF) ** 2 - x * x)) * ZF;   // the front of the body at height y, x to the side
  // huer
  const strikhue = (farve, kant, kvast, stribe) => (g, head, part, m) => {
    part(SG(0.156, 18, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), m(farve), head, 0, 0.045, -0.006).scale.set(1, 1.12, 1.04);
    ring(part, m, kant, head, 0.138, 0.03, 0.068, 1.04, 6, 22, 1);   // the rolled-up edge
    if (stribe) ring(part, m, stribe, head, 0.14, 0.011, 0.125, 1.04);
    if (kvast) {   // a fluffy pompom
      part(SG(0.05, 10, 7), m(kvast), head, 0, 0.23, -0.01);
      for (let i = 0; i < 6; i++) { const a = i * 1.05; part(SG(0.026, 6, 4), m(kvast), head, Math.cos(a) * 0.041, 0.228 + Math.sin(i * 2.1) * 0.026, -0.01 + Math.sin(a) * 0.041, 0); }
    }
  };
  const pelshue = (farve, pels, flapper = true) => (g, head, part, m) => {
    part(SG(0.158, 18, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), m(farve), head, 0, 0.05, -0.006).scale.set(1, 0.95, 1.04);
    ring(part, m, pels, head, 0.142, 0.036, 0.06, 1.04, 6, 22, 1);
    if (flapper) for (const s of [-1, 1]) part(SG(0.07, 10, 8), m(pels), head, s * 0.148, -0.03, -0.012).scale.set(0.42, 1.05, 0.85);
    part(SG(0.018, 6, 5), m(farve), head, 0, 0.2, -0.006, 0);
  };
  const oerevarmere = (farve) => (g, head, part, m) => {
    part(TG(0.17, 0.013, 5, 20, Math.PI), m('#' + new THREE.Color(farve).offsetHSL(0, 0, -0.15).getHexString()), head, 0, 0.0, -0.012);
    for (const s of [-1, 1]) part(SG(0.058, 12, 10), m(farve), head, s * 0.162, -0.012, -0.012).scale.set(0.6, 1, 1);
  };
  // ansigter: skæg, overskæg, briller og røde kinder i kulden
  const skaeg = (farve, fuld = true) => (g, head, part, m) => {
    if (fuld) {
      part(SG(0.118, 20, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), m(farve), head, 0, -0.03, 0.012).scale.set(1.03, 1.12, 1.08);
      const mu = part(TG(0.018, 0.0055, 5, 10, Math.PI), m('#6e2f2a'), head, 0, -0.072, 0.138, 0); mu.rotation.set(-0.25, 0, Math.PI);
    }
    for (const s of [-1, 1]) { const o = part(CG(0.013, 0.034, 6), m(farve), head, s * 0.024, -0.046, 0.137, 0); o.rotation.set(0, s * 0.3, Math.PI / 2 + s * 0.35); }
  };
  const briller = (farve) => (g, head, part, m) => {
    for (const s of [-1, 1]) {
      part(TG(0.027, 0.0045, 5, 16), m(farve), head, s * 0.049, 0.012, 0.142, 0);
      part(streg([s * 0.076, 0.016, 0.138], [s * 0.138, 0.012, 0.02], 0.0045), m(farve), head, 0, 0, 0, 0);
    }
    part(streg([-0.022, 0.018, 0.146], [0.022, 0.018, 0.146], 0.004), m(farve), head, 0, 0, 0, 0);
  };
  const kinder = (farve = '#e7978b') => (g, head, part, m) => {
    for (const s of [-1, 1]) { const c = part(SG(0.022, 8, 6), m(farve), head, s * 0.074, -0.034, 0.107, 0); c.scale.set(1, 0.6, 0.3); c.rotation.y = s * 0.62; }
  };
  // tøj
  const dyne = (farve, ys) => (g, head, part, m, foran) => { for (const y of ys) ring(part, m, farve, g, foran(y) / ZF + 0.002, 0.022, y, ZF, 5, 24); };
  const lynlaas = (farve, y0, y1, ud = 0.008) => (g, head, part, m, foran) => {
    const pts = []; for (let k = 0; k <= 8; k++) { const y = y0 + (y1 - y0) * k / 8; pts.push(new THREE.Vector3(0, y, foran(y) + ud)); }
    part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.0065, 4), m(farve), g, 0, 0, 0, 0);
    part(BG(0.017, 0.042, 0.008), m('#c9c4b8'), g, 0.004, y1 - 0.07, foran(y1 - 0.07) + ud + 0.008, 0);
  };
  const knapper = (farve, ys, xs = [0]) => (g, head, part, m, foran) => { for (const y of ys) for (const x of xs) part(SG(0.016, 8, 6), m(farve), g, x, y, fz(foran, y, x) + 0.004, 0).scale.set(1, 1, 0.5); };
  const lommer = (farve, y = 1.0) => (g, head, part, m, foran) => {
    for (const s of [-1, 1]) { const x = s * 0.125, p = part(BG(0.12, 0.042, 0.016), m(farve), g, x, y, fz(foran, y, x) + 0.004, 0); p.rotation.set(-0.08, s * Math.asin(Math.min(0.9, x / (foran(y) / ZF))), 0); }
  };
  const baelte = (farve, spaende, y = 1.08) => (g, head, part, m, foran) => {
    ring(part, m, farve, g, foran(y) / ZF + 0.004, 0.016, y, ZF, 4, 28);
    part(BG(0.06, 0.05, 0.014), m(spaende), g, 0, y, foran(y) + 0.02, 0);
  };
  const haette = (farve, pels) => (g, head, part, m) => {   // a parka hood behind the neck with a fur edge
    part(SG(0.15, 14, 10), m(farve), g, 0, 1.6, -0.13).scale.set(1.2, 0.62, 0.78);
    const r = ring(part, m, pels, g, 0.12, 0.042, 1.63, 1, 8, 22, 1); r.rotation.x = Math.PI / 2 - 0.35; r.position.z = -0.03;
  };
  const halstoerklaede = (farve, stribe) => (g, head, part, m, foran) => {
    const r = ring(part, m, farve, g, 0.086, 0.04, 1.6, 0.92, 6, 18, 1); r.rotation.x = Math.PI / 2 - 0.12;
    part(SG(0.042, 8, 6), m(farve), g, 0.05, 1.555, foran(1.555) + 0.02).scale.set(1, 0.9, 0.8);   // the knot
    for (const [x, l, rz] of [[0.06, 0.25, 0.1], [0.02, 0.33, -0.05]]) {
      const e2 = new THREE.Group(); e2.position.set(x, 1.55, foran(1.5) + 0.03 + (l > 0.3 ? 0 : 0.012)); e2.rotation.set(-0.12, 0, rz); g.add(e2);
      part(BG(0.08, l, 0.024), m(farve), e2, 0, -l / 2, 0);
      if (stribe) for (const k of [0.05, 0.1]) part(BG(0.082, 0.022, 0.027), m(stribe), e2, 0, -l + k, 0, 0);
      for (let k = 0; k < 4; k++) part(new THREE.CylinderGeometry(0.006, 0.004, 0.035, 4), m(stribe || farve), e2, -0.03 + k * 0.02, -l - 0.02, 0, 0);
    }
  };
  const forklaede = (farve, baand) => (g, head, part, m, foran) => {   // an apron with a strap round the neck
    part(BG(0.3, 0.46, 0.012), m(farve), g, 0, 1.02, foran(1.02) + 0.012, 0);
    part(BG(0.3, 0.03, 0.014), m(baand || farve), g, 0, 1.24, foran(1.24) + 0.016, 0);
    for (const sd of [-1, 1]) { const st_ = part(BG(0.025, 0.36, 0.01), m(baand || farve), g, sd * 0.06, 1.42, foran(1.42) + 0.01, 0); st_.rotation.z = sd * 0.12; }
  };
  const hat = (farve, baand) => (g, head, part, m) => {   // a felt hat with a brim and a band
    part(new THREE.CylinderGeometry(0.205, 0.205, 0.014, 22), m(farve), head, 0, 0.115, -0.01);
    part(new THREE.CylinderGeometry(0.128, 0.142, 0.13, 20), m(farve), head, 0, 0.185, -0.01);
    part(new THREE.CylinderGeometry(0.144, 0.145, 0.03, 20), m(baand || '#1a1412'), head, 0, 0.135, -0.01);
  };
  // vanter (arm-funktioner), støvler (bliver sat på i foer) og et hvilende ben
  const vante = (s, farve, kant) => (sh, part, m, el) => {
    part(SG(0.056, 10, 8), m(farve), el, 0, -0.312, 0.006).scale.set(0.92, 1.12, 0.76);
    const tu = part(CG(0.019, 0.032, 6), m(farve), el, -s * 0.038, -0.283, 0.026); tu.rotation.z = s * 0.55;
    ring(part, m, kant || farve, el, 0.046, 0.017, -0.252, 0.82, 5, 12);
  };
  const enkelVante = (s, farve) => (sh, part, m, el) => { part(SG(0.056, 6, 5), m(farve), el, 0, -0.312, 0.006).scale.set(0.92, 1.12, 0.76); };   // til mange mennesker langt væk
  const dyneaerme = (farve) => (sh, part, m, el) => { for (const y of [-0.1, -0.2]) ring(part, m, farve, sh, 0.066, 0.016, y, 1, 4, 14); ring(part, m, farve, el, 0.06, 0.015, -0.08, 1, 4, 14); };
  const stoevler = (f, P, farve, kant) => { for (const l of f.legs) { P.part(new THREE.CylinderGeometry(0.075, 0.071, 0.2, 12), P.m(farve), l.knee, 0, -0.35, 0.006); if (kant) ring(P.part, P.m, kant, l.knee, 0.072, 0.024, -0.255, 1, 5, 14, 1); } };
  // krus og skilte i hånden: de sidder ved hånden, men bliver holdt lodrette hver frame (lodret() i scenen)
  const SKILT = (() => {   // one canvas for both signs and a plain strip for the edges and the back, so they share one material
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 640; const c = cv.getContext('2d');
    c.fillStyle = '#d9cdb6'; c.fillRect(0, 512, 512, 128);
    [['TRYGHED', 'FOR ALLE', '#2f5fa8'], ['BEVAR', 'DAGPENGENE', '#b3262a']].forEach(([a, b, col], k) => {
      const y0 = k * 256; c.fillStyle = '#d9cdb6'; c.fillRect(0, y0, 512, 256); c.fillStyle = '#f7f2e6'; c.fillRect(16, y0 + 16, 480, 224);
      c.strokeStyle = col; c.lineWidth = 10; c.strokeRect(30, y0 + 30, 452, 196);
      c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 74px Georgia, serif'; c.fillText(a, 256, y0 + 94, 420); c.fillText(b, 256, y0 + 166, 420);
    });
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4; if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: tex }); mat.userData.sne = true;
    return mat;
  })();
  const holdGruppe = (el, z = 0) => { const h = new THREE.Group(); h.position.set(0, -0.31, z); h.userData.fri = true; el.add(h); el.userData.hold = h; return h; };
  const skilt = (k) => (sh, part, m, el) => {
    const h = holdGruppe(el);
    stk(G.cyl, M.trae, h, 0, 0.42, -0.03, 0.014, 1.14, 0.014).userData.fri = true;
    const geo = new THREE.BoxGeometry(0.6, 0.4, 0.03), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {   // the front (+z, corners 16-19) shows the sign, the rest the plain strip
      const u = uv.getX(i), v = uv.getY(i);
      if (i >= 16 && i < 20) uv.setXY(i, u, 1 - (k + 1) * 0.4 + v * 0.4); else uv.setXY(i, 0.2 + u * 0.6, 0.04 + v * 0.12);
    }
    stk(geo, SKILT, h, 0, 1.0, 0, 1, 1, 1).userData.fri = true;
  };
  const krus = (farve) => (sh, part, m, el) => {
    const h = holdGruppe(el, 0.02);
    stk(new THREE.CylinderGeometry(0.036, 0.03, 0.11, 14), tm(farve), h, 0, 0.03, 0.045, 1, 1, 1, false).userData.fri = true;
  };

  // en person med tøj (først lavet til demonstrationen, nu brugt i alle optrin): o går videre til menneske().
  // grupper(f) vælger, hvilke dele der kan bevæge sig (standard: krop, hoved og arme). hue, ansigt, toej: lister af extra-funktioner. vanter: [farve, kant].
  // arm: [venstre, højre] for det, de holder. stoevle: [farve, kant]. ben: -1 eller 1 for det ben, de hviler på.
  function demonstrant(o) {
    let P = null;
    const fl = [...(o.hue || []), ...(o.ansigt || []), ...(o.toej || []), o.kvinde && GFX.lav ? kinder('#f0a59b') : null].filter(Boolean), arm = o.arm || [];   // low graphics drops the women's cheeks, so they get them here
    const vanter = o.vanter || ['#b3262a'];
    const ae = o.dyneaerme ? dyneaerme(o.coat) : null;
    return menneske(Object.assign({}, o, {
      enkel: false, skygge: o.skygge ?? skygge, detalje: o.detalje || (GFX.lav ? 'lav' : undefined), grupper: o.grupper || (f => [f.g, f.head, ...f.arms]), hue: undefined,   // fewer corners on low graphics
      extra: (g, head, part, m, foran) => { P = { part, m }; for (const fn of fl) fn(g, head, part, m, foran); },
      arm: [-1, 1].map((s, i) => flere((o.enkleVanter ? enkelVante : vante)(s, ...vanter), ae, arm[i])),
      foer: f => {
        f.head.rotation.order = 'YXZ';
        if (o.stoevle) stoevler(f, P, ...o.stoevle);
        for (const [i, l] of f.legs.entries()) l.hip.rotation.z = (i ? 1 : -1) * 0.03;   // feet a little apart
        if (o.ben) { const s = o.ben, l = f.legs[s > 0 ? 1 : 0]; l.hip.rotation.set(-0.07, s * 0.28, s * 0.08); l.knee.rotation.x = 0.18; }
        if (o.boej) for (const [i, el] of f.elbows.entries()) el.rotation.set(-o.boej[i], 0, 0);   // the elbows are baked into the arms, so the bend is fixed
        if (o.foer2) o.foer2(f, P);
      },
    }));
  }

  // ---------------------------------------------------------------- 1. Mandelboden på Højbro Plads
  // Boden vender mod vejen fra Højbro. Sælgeren rører i panden, gløden blafrer, dampen stiger, og der står tre i kø.
  scene(9.5, -196, -Math.PI / 2, (g, e) => {
    // boden: disk, to stolper, et rød-hvidt tag og en lille lyskæde
    stk(G.kasse, M.trae, g, 0, 0.5, 0, 1.0, 1.0, 2.0);
    stk(G.kasse, M.moerktTrae, g, 0, 1.02, 0, 1.1, 0.06, 2.1);
    for (const s of [-1, 1]) for (const k of [-1, 1]) stk(G.cyl, M.moerktTrae, g, -0.45 * k + 0.0, 1.55, s * 0.98, 0.04, 1.1, 0.04);
    for (let i = 0; i < 5; i++) stk(G.kasse, i % 2 ? M.hvid : M.roed, g, -0.1, 2.15 + (i - 2) * 0.0, -0.84 + i * 0.42, 1.5, 0.12, 0.42).rotation.z = -0.22;   // taget, striber på tværs
    const pande = stk(G.cyl, M.kobber, g, -0.15, 1.1, -0.4, 0.34, 0.1, 0.34);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.08 + (i % 3) * 0.07; stk(G.lilleKugle, M.mandel, g, -0.15 + Math.cos(a) * r, 1.16, -0.4 + Math.sin(a) * r, 0.035, 0.025, 0.045, false); }
    for (let i = 0; i < 4; i++) stk(G.kegle, M.hvid, g, -0.3, 1.13, 0.25 + i * 0.13, 0.05, 0.16, 0.05, false).rotation.z = Math.PI;   // poser med mandler, klar til at sælge
    const glod = new THREE.Sprite(glodMat('#ff9a3c', 0.7)); glod.position.set(-0.15, 1.05, -0.4); glod.scale.setScalar(1.3); g.add(glod);
    const lyskaede = [];
    for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(glodMat(['#ffd27a', '#ff6b5e', '#ffd27a'][i % 3], 0.9)); s.position.set(-0.85, 1.93 + Math.sin(i * 1.3) * 0.03, -1.0 + i * 0.4); s.scale.setScalar(0.28); g.add(s); lyskaede.push(s); }
    const damp = [0, 1, 2, 3].map(i => { const s = new THREE.Sprite(dampMat()); g.add(s); return { s, f: i / 4 }; });
    colCirc(...e.ver(0, 0), 1.15, 2.2);
    // sælgeren bag disken med en træske
    const HV = '#f4f1ea';
    const saelger = placer(demonstrant({ coat: '#7a2a24', trousers: '#2b2a30', skin: '#f2c6a4', hair: '#6b4a2f', kvinde: true, hairStyle: 'knold', scale: 0.98,
      hue: [strikhue('#2f5f3a', '#2f5f3a', HV, '#e0a63a')], ansigt: [kinder()], toej: [forklaede('#f1e6d6', '#b3262a'), halstoerklaede('#e0a63a', '#7a2a24')],
      vanter: ['#e0a63a'], stoevle: ['#3a2a20'],
      arm: [null, (sh, part, m, el) => { part(new THREE.CylinderGeometry(0.012, 0.016, 0.5, 6), m('#a8794c'), el, 0, -0.5, 0.06, 0); }], boej: [0.6, 0.9] }), g, 0.75, -0.3, -Math.PI / 2);
    // kunderne: en mand, der gnider hænderne, en mor og et barn, der ikke kan stå stille
    const mand = placer(demonstrant({ coat: '#3a4a5a', trousers: '#2d3340', skin: '#e9bd99', hair: '#3b2a20', hairStyle: 'kort', scale: 1.04,
      hue: [pelshue('#5b4636', '#d9cdb6')], ansigt: [skaeg('#3b2a20', false), kinder()], toej: [knapper('#c9c4b8', [0.95, 1.1, 1.25, 1.4], [-0.06, 0.06]), lommer('#30404e', 1.0), halstoerklaede('#c0392b', HV)],
      vanter: ['#2b2f36'], stoevle: ['#2a1d14'], boej: [1.3, 1.3] }), g, -1.0, -0.2, Math.PI / 2);
    const mor = placer(demonstrant({ coat: '#6a3a5a', trousers: '#2b2a30', skin: '#f4d2b8', hair: '#a8794c', kvinde: true, long: true, hairStyle: 'bob', scale: 0.96, ben: 1,
      hue: [strikhue('#d9d2c2', '#d9d2c2', '#b3262a', '#b3262a')], toej: [knapper('#e8dcc6', [0.9, 1.05, 1.2, 1.35]), baelte('#4a2a40', '#d9b25a', 1.1), halstoerklaede('#e0a63a', '#6a3a5a')],
      vanter: ['#b3262a', HV], stoevle: ['#2a1d14', '#e8dcc6'] }), g, -2.0, 0.6, Math.PI / 2 - 0.3);
    const barn = placer(demonstrant({ coat: '#e0a63a', trousers: '#2f5fa8', skin: '#f4d2b8', hair: '#d9c08a', barn: true, hairStyle: 'hestehale', kvinde: true, dyneaerme: true,
      hue: [strikhue('#b3262a', HV, HV, HV)], toej: [dyne('#e0a63a', [0.98, 1.12, 1.26, 1.4]), lynlaas('#2f5fa8', 0.9, 1.58, 0.024)], vanter: ['#2f5fa8', HV], stoevle: ['#b3262a', HV] }), g, -1.55, 1.15, Math.PI / 2 - 0.6);
    mand.arms[0].rotation.x = mand.arms[1].rotation.x = -0.7; mand.arms[0].rotation.z = 0.3; mand.arms[1].rotation.z = -0.3;
    // lyden: panden syder, mandlerne knitrer, og sælgeren råber, når Ida kommer hen
    let sydT = 0, knitT = 0, raabt = false;
    return (t, dt, pos) => {
      const dI = Math.hypot(pos.x - e.x, pos.z - e.z), vol = Math.max(0, 1 - dI / 16) ** 1.6;
      if (vol > 0.03 && H.sus) {
        sydT -= dt; if (sydT <= 0) { sydT = 0.55 + Math.random() * 0.3; H.sus(0.9, 0.012 * vol, 5200, 0.6, 4200); }
        knitT -= dt; if (knitT <= 0) { knitT = 0.15 + Math.random() * 0.7; H.sus(0.03, 0.03 * vol, 2600 + Math.random() * 2000, 2); }
      }
      if (dI < 6 && !raabt) { raabt = true; H.toast?.('Brændte mandler! Varme, brændte mandler! En pose for 30 kroner.'); }
      if (dI > 14) raabt = false;
      // røre i panden
      saelger.arms[1].rotation.x = -0.75 + Math.sin(t * 3.2) * 0.18; saelger.arms[1].rotation.z = 0.25 + Math.cos(t * 3.2) * 0.12;
      saelger.g.rotation.x = 0.12 + Math.sin(t * 0.6) * 0.03;
      glod.material.opacity = 0.55 + Math.sin(t * 7.1) * 0.08 + Math.sin(t * 12.7) * 0.06; glod.scale.setScalar(1.2 + Math.sin(t * 5.3) * 0.08);
      for (const d of damp) { const k = (t * 0.35 + d.f) % 1; d.s.position.set(-0.15 + Math.sin(k * 6 + d.f * 9) * 0.08, 1.2 + k * 1.1, -0.4 + k * 0.1); d.s.scale.setScalar(0.25 + k * 0.6); d.s.material.opacity = Math.sin(k * Math.PI) * 0.32; }
      lyskaede.forEach((s, i) => { s.material.opacity = 0.65 + Math.sin(t * 2 + i * 1.7) * 0.25; });
      // manden gnider hænderne i kulden
      mand.arms[0].rotation.x = -0.7 + Math.sin(t * 9) * 0.08; mand.arms[1].rotation.x = -0.7 - Math.sin(t * 9) * 0.08;
      mand.g.rotation.z = Math.sin(t * 1.1) * 0.03;
      // moren kigger rundt, og barnet hopper
      mor.g.rotation.z = Math.sin(t * 0.7 + 1) * 0.025; mor.root.rotation.y = Math.PI / 2 - 0.3 + Math.sin(t * 0.4) * 0.25;
      const hop = Math.max(0, Math.sin(t * 6.5)); barn.g.position.y = hop * hop * 0.12; barn.arms[0].rotation.z = -0.3 - hop * 0.6; barn.arms[1].rotation.z = 0.3 + hop * 0.6;
    };
  });

  // ---------------------------------------------------------------- 2. Far og det alt for store juletræ (Slotspladsen)
  // Et stort, nyfældet træ ligger på pladsen med en lys savet ende ud mod Ida. Far har taget fat om stammen, læner sig
  // bagud med hele kroppen og hiver i ryk, så træet rykker sig et stykke ad gangen og skraber en rende i sneen.
  // Fødderne glider under ham, han puster damp ud i kulden, og til sidst glipper grebet, så han sætter sig bagover i
  // sneen. Træet glider lidt tilbage. Børnene griner, det ene barn peger, og det andet, som stod og skubbede ude ved
  // toppen, taber balancen og vakler. Han rejser sig, tørrer panden og tager fat igen.
  // Når Ida er tæt på, kigger han op på hende og trækker på skuldrene, som om han godt ved, at træet er for stort.
  scene(89, -44, 0, (g, e) => {
    const HV = '#f4f1ea', GRAN = '#1f5a37', GRANM = '#15402a', SNEKOLD = '#eaf2ff';
    const sneMat = tm(SNEKOLD).clone(); sneMat.flatShading = true; sneMat.userData.sne = true;
    sneMat.emissive = new THREE.Color('#5f6f8c'); sneMat.emissiveIntensity = 0.3;
    // ---- renden, træet har skrabet i sneen, med en lav vold langs siderne
    stk(G.kasse, tm('#dde4ee'), g, 0, 0.012, 3.0, 1.5, 0.022, 6.2, false);
    for (const sd of [-1, 1]) for (let i = 0; i < 16; i++) { const u = i / 15;
      stk(G.lilleKugle, sneMat, g, sd * (0.78 + Math.sin(i * 2.1) * 0.06), 0.035, 0.2 + u * 5.8, 0.1, 0.06 + (i % 2) * 0.02, 0.24, false).rotation.y = Math.sin(i * 1.9) * 0.4; }

    // ---- træet: en stamme med savet ende og elleve grankranse, der bliver mindre ud mod toppen
    const trae = new THREE.Group(); g.add(trae);
    stk(G.cyl, M.moerktTrae, trae, 0, 0.26, 0.62, 0.115, 1.15, 0.115).rotation.x = Math.PI / 2;
    stk(G.cyl, tm('#d8b98a'), trae, 0, 0.26, 0.055, 0.118, 0.03, 0.118).rotation.x = Math.PI / 2;   // den savede ende
    for (let i = 0; i < 14; i++) {   // grankransene ligger tæt ind over hinanden, så det ikke bliver ringe på en stang
      const u = i / 13, r = (1.0 - u * 0.84) * (1 + Math.sin(i * 2.7) * 0.07), h = 1.6 - u * 0.5, z = 1.1 + i * 0.32;
      const k = stk(G.kegle, tm(GRAN), trae, Math.sin(i * 1.9) * 0.03, 0.3 + r * 0.08, z, 1, 1, 1);
      k.rotation.set(Math.PI / 2, 0, 0); k.scale.set(r, h, r * 0.76); k.rotation.z = Math.sin(i * 2.3) * 0.16;
    }
    for (let i = 0; i < 22; i++) {   // enkelte grene stritter ud til siderne og op, så omridset ikke bliver en glat kegle
      const u = i / 21, sd = i % 2 ? 1 : -1, z = 1.2 + u * 3.9, r = 0.82 - u * 0.6;
      const b = stk(G.kegle, tm(i % 3 ? GRAN : GRANM), trae, sd * r * 0.42, 0.3 + r * (0.3 + (i % 3) * 0.35), z, r * 0.3, r * 1.9, r * 0.22, false);
      b.rotation.set(1.1 + Math.sin(i * 1.7) * 0.45, Math.sin(i * 3.1) * 0.3, sd * (0.35 + u * 0.55 + (i % 3) * 0.25));
    }
    for (let i = 0; i < 13; i++) {   // sne, der er blevet liggende oven på grenene
      const u = i / 12, z = 1.35 + u * 3.5, r = 0.78 - u * 0.6;
      stk(G.lilleKugle, sneMat, trae, (i % 3 - 1) * r * 0.5, 0.33 + r * 0.82, z, r * 0.3, 0.055, r * 0.24, false).rotation.y = Math.sin(i * 2.2) * 0.5; }
    for (const lz of [1.2, 2.4, 3.6]) colCirc(...e.ver(0, lz), 0.8, 0.9);

    // ---- far og de to børn
    const far = placer(demonstrant({ coat: '#2f5f3a', trousers: '#2b2f36', skin: '#e9bd99', hair: '#6b4a2f', hairStyle: 'kort', scale: 1.03, grupper: f => [f.g, f.head, ...f.arms, ...f.hips],
      hue: [strikhue('#b3262a', HV, HV)], ansigt: [skaeg('#6b4a2f'), kinder()], toej: [haette('#2f5f3a', '#cbb89a'), lynlaas('#1e3a24', 0.9, 1.6), lommer('#284e30', 1.0), halstoerklaede('#b3262a', HV)],
      vanter: ['#e0a63a', '#b3262a'], stoevle: ['#5a3a24', '#e8dcc6'], boej: [0.15, 0.15] }), g, 0, -0.35, 0);
    const pige = placer(demonstrant({ coat: '#c0392b', trousers: '#24303a', skin: '#f4d2b8', hair: '#3b2a20', barn: true, kvinde: true, hairStyle: 'hestehale', dyneaerme: true,
      grupper: f => [f.g, f.head, ...f.arms, ...f.hips],
      hue: [strikhue('#f1e3c0', '#f1e3c0', '#2f5fa8', '#2f5fa8')], toej: [dyne('#c0392b', [0.98, 1.12, 1.26, 1.4]), lynlaas(HV, 0.9, 1.58, 0.024)], vanter: ['#2f5fa8'], stoevle: ['#2f5fa8', HV] }), g, 1.65, -1.5, Math.atan2(-1.65, 1.15));
    const dreng = placer(demonstrant({ coat: '#2f5fa8', trousers: '#24303a', skin: '#c98d62', hair: '#2b2420', barn: true, hairStyle: 'kort', dyneaerme: true,
      grupper: f => [f.g, f.head, ...f.arms, ...f.hips],
      hue: [strikhue('#e0a63a', '#e0a63a', HV, '#b3262a')], toej: [dyne('#2f5fa8', [0.98, 1.12, 1.26, 1.4]), lynlaas('#e0a63a', 0.9, 1.58, 0.024), halstoerklaede('#b3262a', HV)], vanter: ['#b3262a'], stoevle: ['#3a2a20'] }), g, 0.95, 5.15, Math.PI);
    for (const [x, z] of [[1.65, -1.5], [0.95, 5.15]]) colCirc(...e.ver(x, z), 0.35, 1.5);

    // ---- sne, der ryger op, når træet skraber, og fars ånde i kulden
    const ND = lav ? 7 : 11, dPos = new Float32Array(ND * 3), dFarve = new Float32Array(ND * 4);
    for (let i = 0; i < ND; i++) dFarve.set([0.97, 0.98, 1, 0], i * 4);
    const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3)); dGeo.setAttribute('color', new THREE.BufferAttribute(dFarve, 4));
    const fnug = new THREE.Points(dGeo, new THREE.PointsMaterial({ size: 0.17, map: TX.glow, transparent: true, depthWrite: false, vertexColors: true }));
    fnug.frustumCulled = false; fnug.userData.fri = true; g.add(fnug);
    const tw = new THREE.Vector3();
    const sat = (k, x, y, z, a) => { dPos[k * 3] = x; dPos[k * 3 + 1] = y; dPos[k * 3 + 2] = z; dFarve[k * 4 + 3] = a; };

    const T = 9.5;
    let att = 0, sidstZ = 0, knirkT = 0;
    return (tt, dt, pos) => {
      const t = tt % T;
      const dI = Math.hypot(pos.x - e.x, pos.z - e.z);
      att += (((dI < 10) ? 1 : 0) - att) * (1 - Math.exp(-dt * 2.4));
      const traek = ramp(t, 0.35, 1.0) * (1 - ramp(t, 3.3, 3.55));      // læner sig bagud og hiver
      const fald = ramp(t, 3.4, 3.95) * (1 - ramp(t, 5.9, 6.7));        // grebet glipper, og han sidder i sneen
      const rejs = ramp(t, 6.0, 6.9);
      const tor = ramp(t, 7.1, 7.5) * (1 - ramp(t, 8.1, 8.5));          // tørrer panden
      const ryst = traek * Math.sin(tt * 23) * 0.022;
      // træet rykker sig et stykke ad gangen og glider lidt tilbage, når han taber det
      const ryk = traek * (0.16 + 0.3 * Math.max(0, Math.sin(tt * 2.1)));
      trae.position.z = -ryk * (1 - fald * 0.75);
      trae.rotation.y = -ryk * 0.045;
      const fart = Math.abs(trae.position.z - sidstZ); sidstZ = trae.position.z;
      if (fart > 0.004 && H.sus) { knirkT -= dt; if (knirkT <= 0) { knirkT = 0.17; H.sus(0.22, 0.016 * Math.max(0, 1 - dI / 18) ** 1.6, 900, 1.8, 700); } }
      // far: hælder bagud, fødderne glider, og han sætter sig, når grebet glipper
      far.root.position.z = -0.35 - traek * 0.16 - fald * 0.6;
      far.g.rotation.x = lerp(-traek * 0.52 + ryst, -0.18, fald);
      far.g.position.y = -fald * 0.72;
      far.g.rotation.z = lerp(ryst * 0.4, Math.sin(tt * 2.2) * 0.07, fald);
      far.hips[0].rotation.x = lerp(-traek * 0.55 - Math.max(0, Math.sin(tt * 2.1)) * traek * 0.12, -1.5, fald);
      far.hips[1].rotation.x = lerp(traek * 0.2, -1.45, fald);
      far.arms[0].rotation.x = lerp(lerp(-1.3 + traek * 0.42, -0.4, fald), -2.6, tor);
      far.arms[1].rotation.x = lerp(-1.3 + traek * 0.42, 0.3, fald);
      far.arms[0].rotation.z = -0.1 - fald * 0.5 + tor * 0.5 + Math.sin(tt * 8) * 0.15 * tor;
      far.arms[1].rotation.z = 0.1 + fald * 0.5;
      // hovedet: ned i arbejdet, og op på Ida med et skuldertræk, når hun er tæt på
      const hilser = att * (1 - traek) * (1 - fald);
      far.head.rotation.set(lerp(0.2 + traek * 0.25 - fald * 0.45, -0.12, hilser),
        lerp(Math.sin(tt * 0.5) * 0.12, Math.atan2(pos.x - e.x, pos.z - e.z) * 0.35, hilser), 0);
      if (hilser > 0.4) { const s = Math.max(0, Math.sin(tt * 1.6)) ** 2; far.arms[0].rotation.z -= s * 0.5; far.arms[1].rotation.z += s * 0.5; far.g.position.y += s * 0.02; }
      // pigen hopper, peger og er flad af grin, når far sidder ned
      const grin = ramp(t, 3.8, 4.2) * (1 - ramp(t, 6.0, 7.0));
      const hop = Math.max(0, Math.sin(tt * (6 + grin * 4)));
      pige.g.position.y = hop * (0.03 + grin * 0.11);
      pige.g.rotation.x = grin * (0.38 + Math.sin(tt * 11) * 0.13);
      pige.arms[1].rotation.x = lerp(-0.3, -1.55, Math.max(grin, 0.35 * Math.max(0, Math.sin(tt * 0.5))));
      pige.arms[0].rotation.x = -grin * 0.45 - 0.3;
      pige.arms[0].rotation.z = -0.15 - (1 - grin) * hop * 0.4;
      pige.head.rotation.set(-0.1 - grin * 0.2, 0.1 + Math.sin(tt * 0.6) * 0.15, 0);
      // drengen skubber på toppen i takt med far, og vakler, når træet pludselig står stille
      const vakl = ramp(t, 3.45, 3.75) * (1 - ramp(t, 4.9, 5.5));
      dreng.root.position.z = 5.15 - ryk * 0.9 + vakl * 0.3;
      dreng.g.rotation.x = lerp(0.3 + traek * 0.2 + Math.max(0, Math.sin(tt * 2.1)) * traek * 0.12, 0.45 + Math.sin(tt * 7) * 0.2, vakl);
      dreng.g.rotation.z = vakl * Math.sin(tt * 6.2) * 0.22;
      dreng.arms[0].rotation.x = lerp(-1.5 - traek * 0.15, -2.1, vakl); dreng.arms[0].rotation.z = -0.22;
      dreng.arms[1].rotation.x = lerp(-1.5 - traek * 0.15, -2.1, vakl); dreng.arms[1].rotation.z = 0.22;
      dreng.hips[0].rotation.x = -0.35 - traek * 0.2; dreng.hips[1].rotation.x = 0.3 + traek * 0.12;
      dreng.head.rotation.set(0.15 - vakl * 0.2, Math.sin(tt * 0.7) * 0.1, 0);
      // sne, der ryger op, hvor stammen skraber, og fars ånde
      let k = 0;
      for (let n = 0; n < (lav ? 4 : 7); n++) { const kk = (tt * 1.1 + n / 7) % 1;
        sat(k++, (n % 3 - 1) * 0.35 * kk, 0.1 + kk * 0.42, 0.5 + trae.position.z + kk * 0.5, Math.sin(kk * Math.PI) * Math.min(0.5, fart * 40)); }
      for (let n = 0; n < 2; n++) { const kv = ((tt * 0.9 + n * 0.5) % 1) * 1.8;
        if (kv < 0.5) { far.head.localToWorld(tw.set(0, -0.08 - kv * 0.06, 0.18 + kv * 0.34)); g.worldToLocal(tw);
          sat(k++, tw.x, tw.y + kv * 0.05, tw.z, Math.sin(kv / 0.5 * Math.PI) * (0.14 + traek * 0.12)); }
        else sat(k++, 0, -9, 0, 0); }
      while (k < ND) sat(k++, 0, -9, 0, 0);
      dGeo.attributes.position.needsUpdate = true; dGeo.attributes.color.needsUpdate = true;
    };
  });

  // ---------------------------------------------------------------- 5. Snemanden med slips (Ridebanen)
  // En snemand med hat, slips og en mappe ved foden. To børn kaster snebolde efter ham på skift. Når en bold rammer,
  // pudser sneen, og hatten vipper.
  scene(-138, 116.5, 0, (g, e) => {
    const sm_ = new THREE.Group(); g.add(sm_);
    stk(G.kugle, M.sne, sm_, 0, 0.42, 0, 0.5, 0.44, 0.5); stk(G.kugle, M.sne, sm_, 0, 1.02, 0, 0.36, 0.33, 0.36);
    const hoved = new THREE.Group(); hoved.position.set(0, 1.5, 0); sm_.add(hoved);
    stk(G.kugle, M.sne, hoved, 0, 0, 0, 0.25);
    for (const s of [-1, 1]) stk(G.lilleKugle, M.kul, hoved, s * 0.085, 0.06, 0.22, 0.03, 0.03, 0.03, false);
    stk(G.kegle, M.gulerod, hoved, 0, 0, 0.3, 0.035, 0.2, 0.035, false).rotation.x = Math.PI / 2;
    for (let i = 0; i < 5; i++) stk(G.lilleKugle, M.kul, hoved, (i - 2) * 0.045, -0.1 - Math.abs(i - 2) * -0.015 - 0.02, 0.22, 0.018, 0.018, 0.018, false);
    const hat = new THREE.Group(); hat.position.set(0, 0.2, 0); hoved.add(hat);
    stk(G.cyl, M.kul, hat, 0, 0.02, 0, 0.26, 0.03, 0.26); stk(G.cyl, M.kul, hat, 0, 0.16, 0, 0.17, 0.26, 0.17);
    // slipset og knapperne
    stk(G.kasse, M.roed, sm_, 0, 1.3, 0.33, 0.07, 0.06, 0.04, false);
    const slips = stk(G.kasse, M.roed, sm_, 0, 1.12, 0.36, 0.08, 0.32, 0.03, false); slips.rotation.x = -0.35;
    for (const y of [0.9, 0.55, 0.35]) stk(G.lilleKugle, M.kul, sm_, 0, y, (y > 0.7 ? 0.355 : 0.49), 0.035, 0.035, 0.035, false);
    for (const s of [-1, 1]) { const arm = stk(G.cyl, M.moerktTrae, sm_, s * 0.5, 1.12, 0, 0.018, 0.55, 0.018, false); arm.rotation.z = s * 1.0; }
    const mappe = stk(G.kasse, M.moerktTrae, g, 0.45, 0.18, 0.5, 0.36, 0.28, 0.08); mappe.rotation.set(-0.2, -0.3, 0);
    colCirc(...e.ver(0, 0), 0.55, 1.9);
    // børnene står til hver side og kaster ind mod ham
    const HV = '#f4f1ea';
    const boern = [[-3.6, 0.9, '#3e7d4a', '#e0a63a', false, 'kort', '#6b4a2f', '#f2c6a4'], [3.4, 1.4, '#7d4f8a', '#f1e3c0', true, 'hestehale', '#b4612f', '#f4d2b8']].map(([lx, lz, coat, h, kv, stil, hair, skin]) => {
      const f = placer(demonstrant({ coat, trousers: '#24303a', skin, hair, barn: true, kvinde: kv, hairStyle: stil, dyneaerme: true,
        hue: [strikhue(h, h, HV, '#b3262a')], ansigt: [kinder()], toej: [dyne(coat, [0.98, 1.12, 1.26, 1.4]), lynlaas(HV, 0.9, 1.58, 0.024), halstoerklaede(h, coat)], vanter: [h, coat], stoevle: ['#3a2a20', HV] }), g, lx, lz, Math.atan2(-lx, -lz));
      const bold = stk(G.kugle, M.sne, g, 0, 0, 0, 0.07, 0.07, 0.07, false); bold.visible = false; bold.userData.fri = true;
      return { f, lx, lz, bold };
    });
    const pust = new THREE.Sprite(dampMat()); pust.scale.setScalar(0.6); g.add(pust); let pustT = 9;
    const T = 4.4;
    return (tt, dt) => {
      let ramt = 0;
      boern.forEach((b, i) => {
        const t = (tt + i * T / 2) % T, f = b.f;
        // 0-1: bukker sig og samler sne, 1-1.6: tager tilløb, 1.6-1.8: kaster, 1.8-2.4: bolden flyver
        const buk = ramp(t, 0.1, 0.5) * (1 - ramp(t, 0.9, 1.2));
        f.g.rotation.x = buk * 0.7 - ramp(t, 1.2, 1.6) * 0.15 * (1 - ramp(t, 1.6, 1.75));
        f.arms[1].rotation.x = lerp(lerp(-0.2, -1.0, buk), 2.2, ramp(t, 1.15, 1.6)) * (1 - ramp(t, 1.6, 1.78)) + ramp(t, 1.6, 1.78) * -1.6 * (1 - ramp(t, 2.2, 2.8));
        f.arms[0].rotation.x = lerp(-0.2, -1.0, buk) - ramp(t, 1.2, 1.6) * 0.6 * (1 - ramp(t, 1.8, 2.4));
        f.g.position.y = t > 2.4 && t < 3.6 ? Math.max(0, Math.sin((t - 2.4) * 12)) * 0.06 : 0;   // et lille hop af glæde
        const k = (t - 1.75) / 0.6;
        b.bold.visible = k > 0 && k < 1;
        if (b.bold.visible) {
          const sx = b.lx * 0.9, sz = b.lz * 0.9, mx = (i ? 0.12 : -0.1), my = i ? 1.55 : 1.05, mz = 0.15;
          b.bold.position.set(lerp(sx, mx, k), lerp(0.75, my, k) + Math.sin(k * Math.PI) * 0.7, lerp(sz, mz, k));
        }
        if (t >= 2.35 && t - dt < 2.35) { ramt = i ? 2 : 1; }
      });
      if (ramt) { pustT = 0; pust.position.set(ramt === 2 ? 0.12 : -0.1, ramt === 2 ? 1.55 : 1.05, 0.25); }
      pustT += dt;
      pust.material.opacity = Math.max(0, 0.7 - pustT * 1.6); pust.scale.setScalar(0.4 + pustT * 1.4);
      const vip = Math.exp(-pustT * 3) * Math.sin(pustT * 18);
      hat.rotation.z = vip * 0.25; hat.rotation.x = -0.05; hoved.rotation.z = vip * 0.05;
    };
  });

  // ---------------------------------------------------------------- 6. Demonstrationen (Slotspladsen, ved porten ind til Rigsdagsgården)
  // Ti venlige mennesker i alle aldre i varmt vintertøj. De to ved stængerne holder banneret og løfter det lidt, to snakker
  // sammen, en drikker kaffe af et krus, to har små skilte, en klapper, en vinker, og et barn sidder på sin fars skuldre.
  // De skifter vægt, trækker vejret (med lidt damp i kulden) og kigger rundt, hver i sin egen takt. Når Ida kommer tæt på,
  // kigger de på hende, nikker og vinker.
  // I bannerstængerne hænger to stormlygter, der svinger og lyser varmt. Hun med det grønne tørklæde har en lille lodden
  // hund med nissehue i snor. Den snuser i sneen og kigger sig omkring, og når Ida kommer, retter den sig op, logrer
  // hurtigt og hopper lidt på stedet.
  // Ved siden af dem står en kaffevogn med en kaffebeholder, en stak krus og en stribet baldakin. To frivillige i blå
  // flyverdragter passer den: en bag disken, der skænker op og rækker koppen frem, og en ved siden af vognen, der byder
  // Ida på kaffe, når hun kommer forbi.
  // Ydelse: hver person er fire bagte dele (krop med ben, hoved og to arme), og alt tøjet er bagt ind i dem. Dampen er ét
  // punktsæt, og skiltene deler ét lærred.
  function stangGreb(lx, lz, ry, sc, kv, a, tx, ty, tz) {   // the elbow bend that lets arm a reach (tx, ty, tz) in the scene
    const dx = tx - lx, dz = tz - lz, x = (dx * Math.cos(ry) - dz * Math.sin(ry)) / sc, z = (dx * Math.sin(ry) + dz * Math.cos(ry)) / sc;
    const d = Math.min(0.595, Math.hypot(x - (a ? 1 : -1) * (kv ? 0.252 : 0.265), (ty + 0.03) / sc - 1.53, z));
    return Math.acos(Math.max(-1, Math.min(1, d * d / 0.18 - 1)));
  }
  scene(85.3, 32.6, Math.atan2(0.95, -0.25), (g, e) => {
    // banneret: tegnet på et lærred, så teksten står skarpt. Det får ikke sne på.
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 200; const c = cv.getContext('2d');
    c.fillStyle = '#f4efe2'; c.fillRect(0, 0, 1024, 200); c.strokeStyle = '#b3262a'; c.lineWidth = 14; c.strokeRect(7, 7, 1010, 186);
    c.fillStyle = '#b3262a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '800 72px Georgia, serif'; c.fillText('DROP OPHOLDSKRAVET', 512, 66, 960);
    c.font = '700 58px Georgia, serif'; c.fillText('(IGEN)', 512, 142);
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4; if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
    const bm = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }); bm.userData.sne = true; bm.onBeforeCompile = () => {};
    const banner = new THREE.Group(); banner.userData.fri = true; banner.position.set(0, 0, 0.9); g.add(banner);
    const klud = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.8, 12, 1), bm); klud.position.y = 1.03; klud.userData.fri = true; banner.add(klud);
    const kludPos = klud.geometry.attributes.position, kludX = Float32Array.from({ length: kludPos.count }, (_, i) => kludPos.getX(i));
    for (const s of [-1, 1]) { const st = stk(G.cyl, M.moerktTrae, banner, s * 2.02, 0.78, 0, 0.025, 1.56, 0.025, false); st.userData.fri = true; }
    // to stormlygter hænger ud fra bannerstængerne og lyser varmt op i sneen. De svinger med banneret.
    const glasMat = new THREE.MeshBasicMaterial({ color: '#ffcf8a', transparent: true, opacity: 0.8 }); glasMat.userData.sne = true;
    const lygteFast = new THREE.Group(); banner.add(lygteFast);   // armene ud fra stængerne, lagt sammen til ét mesh
    const lygter = [];
    for (const s of [-1, 1]) {
      stk(G.cyl, M.messing, lygteFast, s * 2.11, 1.5, 0, 0.013, 0.2, 0.013, false).rotation.z = Math.PI / 2;
      stk(G.cyl, M.messing, lygteFast, s * 2.2, 1.47, 0, 0.011, 0.07, 0.011, false);
      const l = new THREE.Group(); l.position.set(s * 2.2, 1.44, 0); banner.add(l); l.userData.sving = s;
      stk(new THREE.TorusGeometry(0.038, 0.008, 4, 10), M.messing, l, 0, -0.025, 0, 1, 1, 1, false);   // hanken
      stk(G.kegle, M.messing, l, 0, -0.115, 0, 0.082, 0.1, 0.082, false);                              // hatten
      stk(G.cyl, M.messing, l, 0, -0.325, 0, 0.072, 0.03, 0.072, false);                               // bunden
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4;
        stk(G.cyl, M.messing, l, Math.cos(a) * 0.052, -0.235, Math.sin(a) * 0.052, 0.008, 0.16, 0.008, false); }
      const glas = new THREE.Mesh(G.cyl, glasMat); glas.position.set(0, -0.235, 0); glas.scale.set(0.05, 0.155, 0.05); glas.userData.fri = true; l.add(glas);
      const flamme = new THREE.Sprite(glodMat('#ffb45a', 0.85)); flamme.position.set(0, -0.235, 0); flamme.scale.setScalar(0.45); l.add(flamme);
      lygter.push({ l, flamme, s });
    }
    // folkene. [x, z, drejning, rolle, udseende]
    const HV = '#f4f1ea';
    const folk = [
      [-2.22, 0.62, 0.15, 'stang', { coat: '#2f5fa8', trousers: '#2b2f36', skin: '#e9bd99', hair: '#6b4a2f', hairStyle: 'kort', scale: 1.04, ben: 1, dyneaerme: true,
        hue: [strikhue('#b3262a', HV, HV, HV)], ansigt: [skaeg('#5a3c26'), kinder()], toej: [dyne('#2f5fa8', [0.93, 1.06, 1.19, 1.32, 1.45]), lynlaas('#1d2a44', 0.9, 1.6, 0.024)],
        vanter: ['#e0a63a', '#b3262a'], stoevle: ['#5a3a24', '#e8dcc6'] }],
      [2.22, 0.62, -0.15, 'stang', { coat: '#8a2a2a', trousers: '#2b2a30', skin: '#f4d2b8', hair: '#b4612f', kvinde: true, long: true, hairStyle: 'lang', scale: 0.97, ben: -1,
        hue: [oerevarmere('#f1e6d6')], toej: [knapper('#d9b25a', [0.88, 1.02, 1.16, 1.3], [-0.06, 0.06]), baelte('#5e1c1c', '#d9b25a', 1.1), halstoerklaede('#e0a63a', '#8a2a2a')],
        vanter: [HV, '#b3262a'], stoevle: ['#1f1b1a', '#e8dcc6'] }],
      [-1.3, 0.12, 0.12, 'klap', { coat: '#3e5e3a', trousers: '#3a3a40', skin: '#f2c6a4', hair: '#d8d4ca', hairStyle: 'skaldet', bryn: '#bdb8ae', scale: 1.0, ben: -1,
        hue: [pelshue('#5b4636', '#d9cdb6')], ansigt: [briller('#9a7a3a'), skaeg('#e4e0d6', false), kinder()], toej: [haette('#3e5e3a', '#cbb89a'), knapper('#d9cdb6', [0.98, 1.14, 1.3, 1.46]), lommer('#34502f', 1.02)],
        vanter: ['#b3262a', HV], stoevle: ['#3a2a20'] }],
      [-0.45, 0.3, 0.02, 'skilt', { coat: '#6a3a7a', trousers: '#2b2a30', skin: '#7d4f36', hair: '#1f1a18', kvinde: true, hairStyle: 'hestehale', haarbaand: '#e0a63a', scale: 0.95, ben: 1, dyneaerme: true,
        hue: [strikhue('#e0a63a', '#e0a63a', HV, '#b3262a')], toej: [dyne('#6a3a7a', [0.95, 1.08, 1.21, 1.34]), lynlaas('#3a1f44', 0.9, 1.58, 0.024)],
        vanter: [HV, '#6a3a7a'], stoevle: ['#b98a5a', '#efe4cf'], hand: 0, sk: 0, skiltFarve: '#d9cdb6' }],
      [0.45, 0.22, 0.5, 'snak', { coat: '#2f6f6a', trousers: '#2b2a30', skin: '#f2c6a4', hair: '#d9c08a', kvinde: true, long: true, hairStyle: 'bob', scale: 0.98, ben: -1,
        toej: [knapper('#1d3f3c', [0.9, 1.05, 1.2, 1.35]), lommer('#285e5a', 0.98), halstoerklaede('#b3262a', HV)],
        vanter: ['#2b2f36', '#b3262a'], stoevle: ['#3a2a20'] }],
      [1.25, 0.3, -0.5, 'termo', { coat: '#3a3f48', trousers: '#24303a', skin: '#a86f4c', hair: '#1f1a18', hairStyle: 'kort', scale: 1.06, ben: 1,
        hue: [strikhue('#6f7780', '#6f7780', null, '#e0a63a')], ansigt: [skaeg('#1f1a18')], toej: [lynlaas('#23262c', 0.9, 1.58), lommer('#30343c', 1.0), halstoerklaede('#c0392b', '#e0a63a')],
        vanter: ['#8a5a33', '#6b4228'], stoevle: ['#2a1d14'], arm: [null, krus('#3f7fbf')] }],
      [-3.2, 1.0, 0.4, 'skilt', { coat: '#d9622b', trousers: '#3b4f70', skin: '#f4d2b8', hair: '#a8794c', hairStyle: 'kort', scale: 0.94, dyneaerme: true, shoes: '#eeeeee',
        hue: [strikhue('#3e7d4a', '#3e7d4a', HV, HV)], toej: [dyne('#d9622b', [0.95, 1.08, 1.21, 1.34, 1.46]), lynlaas('#2b2f36', 0.9, 1.6, 0.024)],
        vanter: ['#2b2f36', '#3e7d4a'], hand: 1, sk: 1, skiltFarve: '#d9cdb6', kold: true }],
      [3.2, 1.0, -0.4, 'vink', { coat: '#6a3a5a', trousers: '#2b2a30', skin: '#f2c6a4', hair: '#f1eee6', kvinde: true, long: true, hairStyle: 'bob', scale: 0.93, ben: 1,
        hue: [pelshue('#e8dcc6', '#f4efe6', false)], ansigt: [briller('#8a2a2a')], toej: [knapper('#e8dcc6', [0.86, 1.0, 1.14, 1.28, 1.42]), baelte('#4a2a40', '#d9b25a', 1.12), halstoerklaede('#2f5fa8', HV)],
        vanter: ['#b3262a', HV], stoevle: ['#2a1d14', '#e8dcc6'] }],
      [0.0, -0.5, 0, 'far', { coat: '#24304a', trousers: '#2b2f36', skin: '#c98d62', hair: '#2b2420', hairStyle: 'kort', scale: 1.05,
        hue: [strikhue('#1f2a44', '#1f2a44', null, HV)], ansigt: [skaeg('#2b2420')], toej: [knapper('#c9c4b8', [0.95, 1.1, 1.25, 1.4], [-0.07, 0.07]), halstoerklaede('#e0a63a', '#24304a')],
        vanter: ['#e0a63a'], stoevle: ['#2a1d14'] }],
      [0, 0, 0, 'barn', { coat: '#c0392b', trousers: '#c0392b', skin: '#f4d2b8', hair: '#d9c08a', kvinde: true, hairStyle: 'hestehale', barn: true, dyneaerme: true,
        hue: [strikhue('#2f5fa8', HV, HV, HV)], toej: [dyne('#c0392b', [0.98, 1.12, 1.26, 1.4]), lynlaas(HV, 0.9, 1.58, 0.024)],
        vanter: [HV, '#2f5fa8'], stoevle: ['#2f5fa8', HV],
        foer2: f => { for (const [i, l] of f.legs.entries()) { const s = i ? 1 : -1; l.hip.rotation.set(-1.25, 0, s * 0.55); l.knee.rotation.x = 1.45; } } }],
    ].map(([lx, lz, ry, rolle, o], i) => {
      if (rolle === 'skilt') o.arm = o.hand ? [null, skilt(o.sk)] : [skilt(o.sk), null];
      // at a pole the inner hand holds high and the outer hand low: the elbow bends so the hands reach the pole
      const stang = [0, 1].map(a => { const side = lx < 0 ? -1 : 1, hoej = (a === 1) === (side < 0); return stangGreb(lx, lz, ry, o.scale || 1, o.kvinde, a, side * 2.02, hoej ? 1.4 : 1.08, 0.9 - 0.02); });
      o.boej = { stang, klap: [1.25, 1.25], skilt: o.hand ? [0.7, 1.3] : [1.3, 0.7], snak: [0.7, 1.1], termo: [1.2, 1.6], vink: [0.7, 0.9], far: [2.4, 2.4], barn: [0.8, 0.9] }[rolle];
      const f = demonstrant(o);
      if (rolle !== 'barn') placer(f, g, lx, lz, ry);
      return { f, rolle, i, o, lx, lz, ry, p: Math.random() * 6.3, sc: f.g.scale.y, w: 0.6 + Math.random() * 0.5, aand: 1.35 + Math.random() * 0.5, lean: 0.01 + Math.random() * 0.025,
        yaw: 0, pitch: 0, tY: 0, tP: 0.03, next: Math.random() * 2, mal: null, att: 0, nik: 9, hold: [new THREE.Vector3(), new THREE.Vector3()], vink: 0 };
    });
    const far = folk.find(d => d.rolle === 'far'), barn = folk.find(d => d.rolle === 'barn');
    barn.f.root.position.set(0, 1.04, -0.1); far.f.g.add(barn.f.root);   // på fars skuldre
    const snak = folk.filter(d => d.rolle === 'snak' || d.rolle === 'termo');
    for (const d of folk) d.naboer = folk.filter(o => o !== d && Math.abs(o.lx - d.lx) < 1.9 && o.rolle !== 'barn').map(o => o.f.head);
    for (const d of snak) d.partner = snak.find(o => o !== d);
    colCirc(...e.ver(0, 0.3), 2.6, 2.2);
    for (const s of [-1, 1]) colCirc(...e.ver(s * 3.2, 1.0), 0.5, 2.2);

    // ------- hunden, som hun med det grønne tørklæde har i snor. Den snuser i sneen, logrer og retter sig op, når Ida kommer.
    const sneFri = c => { const m = tm(c).clone(); m.userData.sne = true; return m; };   // hunden skal ikke sne til
    const PELS = sneFri('#c9a97e'), PELSM = sneFri('#9a7a52'), SNUDE = sneFri('#2b2724'), HROD = sneFri('#b3262a'), HHVID = sneFri('#f1f0ec');
    const hund = new THREE.Group(); hund.position.set(-0.15, 0, 1.78); hund.rotation.y = 0.3; g.add(hund);
    const krop = new THREE.Group(); krop.position.set(0, 0.4, -0.14); hund.add(krop);
    stk(G.kugle, PELS, krop, 0, 0, 0.13, 0.135, 0.145, 0.25, false);                 // kroppen
    stk(G.kugle, PELS, krop, 0, 0.01, 0.3, 0.14, 0.145, 0.13, false);                // brystet
    stk(G.kugle, PELSM, krop, 0, 0.005, -0.04, 0.142, 0.15, 0.13, false);            // bagparten
    stk(G.cyl, PELS, krop, 0, 0.1, 0.37, 0.068, 0.17, 0.068, false).rotation.x = -0.5;   // halsen
    for (const sd of [-1, 1]) for (const [lz, l1, l2] of [[0.3, 0.22, 0.14], [-0.02, 0.2, 0.16]]) {   // de fire ben
      stk(G.cyl, PELS, krop, sd * 0.088, -0.13, lz, 0.036, l1, 0.036, false);
      stk(G.cyl, PELS, krop, sd * 0.088, -0.29, lz + 0.012, 0.029, l2, 0.029, false);
      stk(G.kugle, PELSM, krop, sd * 0.088, -0.375, lz + 0.03, 0.046, 0.034, 0.056, false);
      void l2;
    }
    stk(new THREE.TorusGeometry(0.102, 0.032, 5, 14), HROD, krop, 0, 0.085, 0.345, 1, 1, 1, false).rotation.x = 1.0;   // halstørklædet
    stk(G.kugle, HROD, krop, 0.075, 0.015, 0.4, 0.045, 0.085, 0.035, false).rotation.z = 0.35;   // den ene ende hænger ned
    const hale = new THREE.Group(); hale.position.set(0, 0.08, -0.14); krop.add(hale);
    stk(G.cyl, PELS, hale, 0, 0.09, -0.03, 0.029, 0.2, 0.029, false).rotation.x = 0.35;
    stk(G.kugle, PELS, hale, 0, 0.185, -0.065, 0.05, 0.062, 0.05, false);
    const hoved = new THREE.Group(); hoved.position.set(0, 0.2, 0.45); krop.add(hoved);
    stk(G.kugle, PELS, hoved, 0, 0, 0, 0.1, 0.1, 0.105, false);                      // hovedet
    stk(G.kugle, PELS, hoved, 0, -0.03, 0.1, 0.06, 0.055, 0.075, false);             // snuden
    stk(G.kugle, PELS, hoved, 0, -0.085, 0.065, 0.045, 0.05, 0.05, false);           // skægget
    stk(G.lilleKugle, SNUDE, hoved, 0, -0.012, 0.168, 0.032, 0.027, 0.024, false);   // næsen
    for (const sd of [-1, 1]) {
      stk(G.lilleKugle, SNUDE, hoved, sd * 0.05, 0.035, 0.078, 0.018, 0.018, 0.018, false);
      stk(G.kugle, PELSM, hoved, sd * 0.048, 0.095, 0.058, 0.032, 0.018, 0.026, false);        // busket bryn
      stk(G.kugle, PELSM, hoved, sd * 0.097, -0.035, 0.012, 0.045, 0.1, 0.032, false).rotation.z = sd * 0.26;    // de lange flagrende ører
    }
    stk(G.kegle, HROD, hoved, 0, 0.155, -0.02, 0.093, 0.22, 0.093, false).rotation.x = -0.26;   // en lille nissehue
    stk(new THREE.TorusGeometry(0.092, 0.026, 5, 12), HHVID, hoved, 0, 0.078, -0.002, 1, 1, 1, false).rotation.x = Math.PI / 2 - 0.26;
    stk(G.lilleKugle, HHVID, hoved, 0, 0.225, -0.085, 0.04, 0.04, 0.04, false);
    // snoren fra hendes hånd ned til halsbåndet, i to led med et lille hæng
    const snorMat = sneFri('#4a3323');
    const snor = [0, 1].map(() => { const m = stk(G.cyl, snorMat, g, 0, -9, 0, 0.011, 1, 0.011, false); m.userData.fri = true; return m; });
    const hA = new THREE.Vector3(), hB = new THREE.Vector3(), hM = new THREE.Vector3(), hD = new THREE.Vector3(), OPAD = new THREE.Vector3(0, 1, 0);
    const saetSnor = (m, a, b) => {   // a og b i scenens egne koordinater
      m.position.copy(a).add(b).multiplyScalar(0.5);
      hD.copy(b).sub(a); const L = Math.max(0.001, hD.length());
      m.scale.set(0.011, L, 0.011); m.quaternion.setFromUnitVectors(OPAD, hD.divideScalar(L));
    };
    const hd = { att: 0, snus: 0, snusMaal: 1, naeste: 0, kigY: 0, hop: 0, yaw: 0, pitch: 0 };

    // ------- kaffevognen ved siden af demonstrationen. Disken vender skråt ud mod pladsen, så man kan gå hen til den udefra.
    const KAFFESKILT = (() => {   // skiltet foran på vognen, tegnet på et lærred ligesom banneret
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 240; const c = cv.getContext('2d');
      c.fillStyle = '#f4efe2'; c.fillRect(0, 0, 512, 240);
      c.strokeStyle = '#1f5a37'; c.lineWidth = 12; c.strokeRect(9, 9, 494, 222);
      c.fillStyle = '#1f5a37'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '800 92px Georgia, serif'; c.fillText('KAFFE', 256, 92, 440);
      c.font = '700 48px Georgia, serif'; c.fillText('tag en kop', 256, 172, 440);
      const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4; if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.MeshBasicMaterial({ map: tex }); m.userData.sne = true; return m;
    })();
    const vogn = new THREE.Group(); vogn.position.set(5.9, 0, 0.9); vogn.rotation.y = -0.7; g.add(vogn);
    const mGroen = tm('#2f6f4a'), mKrus = tm('#f4f1ea'), mStaal = tm('#b9bec4');
    stk(G.kasse, mGroen, vogn, 0, 0.63, 0, 1.9, 0.6, 0.8);                                    // selve vognkassen
    stk(G.kasse, M.moerktTrae, vogn, 0, 0.99, 0, 2.08, 0.09, 0.96);                           // bordpladen
    stk(G.kasse, M.moerktTrae, vogn, 0, 0.33, 0, 1.94, 0.07, 0.84);                           // en liste forneden
    const skiltFront = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.44), KAFFESKILT);
    skiltFront.position.set(0, 0.66, 0.404); skiltFront.userData.fri = true; vogn.add(skiltFront);
    for (const sd of [-1, 1]) {                                                               // hjulene og håndtaget bagpå
      stk(G.cyl, M.jern, vogn, sd * 0.84, 0.31, 0.02, 0.31, 0.09, 0.31).rotation.z = Math.PI / 2;
      stk(G.cyl, M.messing, vogn, sd * 0.9, 0.31, 0.02, 0.09, 0.04, 0.09).rotation.z = Math.PI / 2;
      stk(G.cyl, M.moerktTrae, vogn, sd * 0.78, 0.9, -0.74, 0.03, 0.78, 0.03).rotation.x = Math.PI / 2;
      stk(G.cyl, M.moerktTrae, vogn, sd * 0.93, 1.5, -0.08, 0.035, 1.06, 0.035);              // stolperne til baldakinen
    }
    stk(G.cyl, M.moerktTrae, vogn, 0, 0.9, -1.1, 0.035, 1.56, 0.035).rotation.z = Math.PI / 2;   // tværpinden, man trækker i
    for (let i = 0; i < 5; i++) stk(G.kasse, i % 2 ? M.hvid : M.roed, vogn, -0.84 + i * 0.42, 2.06, 0.06, 0.42, 0.1, 1.45).rotation.x = -0.18;   // baldakinen, stribet på tværs
    stk(G.cyl, mStaal, vogn, -0.12, 1.3, -0.04, 0.2, 0.27, 0.2);                              // kaffebeholderen med låg og hane
    stk(G.cyl, M.messing, vogn, -0.12, 1.58, -0.04, 0.21, 0.025, 0.21);
    stk(G.lilleKugle, M.messing, vogn, -0.12, 1.63, -0.04, 0.055, 0.05, 0.055);
    stk(G.kasse, M.sort, vogn, -0.12, 1.14, 0.16, 0.08, 0.06, 0.1);
    stk(G.cyl, M.messing, vogn, -0.12, 1.09, 0.19, 0.016, 0.1, 0.016);
    stk(G.cyl, tm('#b3262a'), vogn, -0.68, 1.2, 0.08, 0.085, 0.16, 0.085);                    // en termokande ved siden af
    stk(G.cyl, M.sort, vogn, -0.68, 1.37, 0.08, 0.07, 0.03, 0.07);
    for (let i = 0; i < 4; i++) stk(G.cyl, mKrus, vogn, -0.52, 1.08 + i * 0.07, -0.12, 0.05, 0.05, 0.05);   // en stak krus
    for (const [cx, cz] of [[0.3, 0.16], [0.62, 0.02], [0.14, 0.04]]) stk(G.cyl, mKrus, vogn, cx, 1.08, cz, 0.046, 0.05, 0.046);
    stk(G.kasse, M.trae, vogn, 0.87, 1.07, 0.06, 0.42, 0.06, 0.32);                           // et fad med småkager
    for (let i = 0; i < 6; i++) stk(G.lilleKugle, M.mandel, vogn, 0.73 + (i % 3) * 0.14, 1.12, -0.02 + (i > 2 ? 0.13 : 0), 0.05, 0.02, 0.05, false);
    const kaffeLys = [];
    for (let i = 0; i < 5; i++) { const sp = new THREE.Sprite(glodMat(i % 2 ? '#ffd27a' : '#ff9a3c', 0.85)); sp.position.set(-0.8 + i * 0.4, 1.9, 0.62); sp.scale.setScalar(0.26); vogn.add(sp); kaffeLys.push(sp); }
    const kaffeDamp = [0, 1, 2].map(i => { const sp = new THREE.Sprite(dampMat()); vogn.add(sp); return { s: sp, f: i / 3 }; });
    const kopDamp = [0, 1].map(i => { const sp = new THREE.Sprite(dampMat()); vogn.add(sp); return { s: sp, f: i / 2 }; });
    // de to frivillige i blå flyverdragter
    const FLY = '#2f5fa8';
    const flyverdragt = (o) => demonstrant(Object.assign({
      coat: FLY, trousers: FLY, dyneaerme: true,
      toej: [dyne(FLY, [0.78, 0.92, 1.06, 1.2, 1.34, 1.48]), lynlaas('#1b2b4a', 0.72, 1.6, 0.024), lommer('#27508c', 1.0)],
      vanter: ['#e8dcc6', FLY], stoevle: ['#2a1d14', '#e8dcc6'],
    }, o));
    const skaenker = placer(flyverdragt({ skin: '#e9bd99', hair: '#6b4a2f', hairStyle: 'kort', scale: 1.02, ben: 1,
      hue: [strikhue('#b3262a', HV, HV, HV)], ansigt: [skaeg('#5a3c26'), kinder()],
      arm: [null, krus(HV)], boej: [1.15, 1.35] }), vogn, 0.5, -0.8, 0);
    const byder = placer(flyverdragt({ skin: '#f4d2b8', hair: '#b4612f', kvinde: true, long: true, hairStyle: 'hestehale', scale: 0.96, ben: -1,
      hue: [strikhue('#e0a63a', '#e0a63a', HV, '#b3262a')], ansigt: [kinder()],
      arm: [null, krus(HV)], boej: [1.05, 1.3] }), vogn, 1.45, 0.3, -0.55);
    colCirc(...e.ver(5.9, 0.9), 1.45, 2.2);
    colCirc(...e.ver(6.68, 0.52), 0.45, 2.2);
    colCirc(...e.ver(6.82, 2.06), 0.45, 2.2);
    const [vognX, vognZ] = e.ver(6.2, 1.2);

    // damp: ånde fra alle og fra kruset, i ét punktsæt
    const N = folk.length * 2 + 3, dPos = new Float32Array(N * 3), dFarve = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) dFarve.set([0.93, 0.95, 0.98, 0], i * 4);
    const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3)); dGeo.setAttribute('color', new THREE.BufferAttribute(dFarve, 4));
    const damp = new THREE.Points(dGeo, new THREE.PointsMaterial({ size: 0.2, map: TX.glow, transparent: true, depthWrite: false, vertexColors: true }));
    damp.frustumCulled = false; damp.userData.fri = true; g.add(damp);
    const putDamp = (k, w, a) => { g.worldToLocal(w); dPos[k * 3] = w.x; dPos[k * 3 + 1] = w.y; dPos[k * 3 + 2] = w.z; dFarve[k * 4 + 3] = a; };

    // hjælpere: en arm, der peger hånden mod et punkt (i personens egne koordinater), og et blik mod et punkt i verden.
    // Albuen er bagt ind i armen med en fast bøjning (boej), så det er kun skulderen, der drejer.
    const va = new THREE.Vector3(), vb = new THREE.Vector3(), tw = new THREE.Vector3(), ida = new THREE.Vector3();
    function grib(f, i, x, y, z) {
      const sh = f.arms[i], phi = -f.elbows[i].rotation.x, A = 0.3, B = 0.3;
      vb.set(0, -A - B * Math.cos(phi), B * Math.sin(phi)).normalize();
      sh.quaternion.setFromUnitVectors(vb, va.set(x, y, z).sub(sh.position).normalize());
    }
    const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), qC = new THREE.Quaternion(), eu = new THREE.Euler();
    function lodret(f, i, rx, rz) {   // what the hand holds stands upright, turned the way the person faces
      const h = f.elbows[i].userData.hold; if (!h) return;
      h.parent.updateWorldMatrix(true, false); h.parent.getWorldQuaternion(qA).invert(); f.root.getWorldQuaternion(qB);
      h.quaternion.copy(qA.multiply(qB).multiply(qC.setFromEuler(eu.set(rx, 0, rz))));
    }
    const lokal = (f, w) => { f.g.updateWorldMatrix(true, false); return f.g.worldToLocal(w); };
    function blik(f, w, ud) { lokal(f, w).sub(f.head.position); ud[0] = Math.atan2(w.x, w.z); ud[1] = -Math.atan2(w.y, Math.hypot(w.x, w.z)); return ud; }
    const BL = [0, 0], klem = (x, a) => Math.max(-a, Math.min(a, x));
    const lomme = (d, i, t) => { const s = i ? 1 : -1; grib(d.f, i, s * 0.165, 1.0 + Math.sin(t * 0.7 + d.p + i) * 0.01, 0.16); };
    let varNaer = false, hilsT = 99, snakT = 0, taler = 0;

    // kaffevognen: damp fra beholderen, lys i baldakinen, og de to frivillige, der skænker og byder frem
    let bYaw = 0, bPitch = 0, byderAtt = 0, budt = false, sYaw = 0;
    const kaffeUpd = (t, dt, pos) => {
      const dV = Math.hypot(pos.x - vognX, pos.z - vognZ), taet = dV < 9;
      for (const d of kaffeDamp) {   // dampen op fra kaffebeholderen
        const k = (t * 0.3 + d.f) % 1;
        d.s.position.set(-0.6 + Math.sin(k * 5 + d.f * 9) * 0.07, 1.64 + k * 0.85, -0.04 + k * 0.07);
        d.s.scale.setScalar(0.2 + k * 0.5); d.s.material.opacity = Math.sin(k * Math.PI) * 0.24;
      }
      kaffeLys.forEach((sp, i) => { sp.material.opacity = 0.6 + Math.sin(t * 2.1 + i * 1.6) * 0.22; });
      // ham bag disken: koppen ned under hanen, op, og frem over disken. Så en ny kop, og forfra.
      const cy = (t * 0.13 + 0.2) % 1;
      const haeld = ramp(cy, 0.04, 0.16) * (1 - ramp(cy, 0.42, 0.54)), frem = ramp(cy, 0.58, 0.7) * (1 - ramp(cy, 0.88, 1));
      const hx = lerp(lerp(0.08, -0.4, haeld), -0.02, frem), hy = lerp(lerp(1.16, 1.12, haeld), 1.28, frem), hz = lerp(lerp(0.27, 0.45, haeld), 0.58, frem);
      grib(skaenker, 1, hx, hy + Math.sin(t * 1.4) * 0.008, hz);
      grib(skaenker, 0, -0.21, 1.06 + Math.sin(t * 0.8) * 0.015, 0.32);
      lodret(skaenker, 1, 0, 0);
      skaenker.g.rotation.z = Math.sin(t * 0.8) * 0.02; skaenker.g.rotation.x = 0.05 + haeld * 0.07;
      skaenker.g.scale.y = 1.02 * (1 + Math.sin(t * 1.5) * 0.005);
      sYaw += ((taet && frem > 0.3 ? 0.3 : -0.35 + haeld * 0.08) - sYaw) * (1 - Math.exp(-dt * 3));
      skaenker.head.rotation.set(0.22 - frem * 0.14, sYaw, 0);
      // hende ved siden af vognen: hun rækker koppen frem og kigger på Ida, når hun kommer forbi
      byderAtt += ((taet ? 1 : 0) - byderAtt) * (1 - Math.exp(-dt * 2.2));
      const raek = byderAtt, vip = Math.sin(t * 1.3);
      grib(byder, 1, lerp(0.13, 0.33, raek), lerp(1.14, 1.31, raek) + vip * 0.012, lerp(0.29, 0.54, raek));
      grib(byder, 0, -0.17, 1.02 + vip * 0.01, 0.17);
      lodret(byder, 1, 0, 0);
      byder.g.rotation.z = Math.sin(t * 0.9 + 1) * 0.022; byder.g.rotation.x = 0.02;
      byder.g.scale.y = 0.96 * (1 + Math.sin(t * 1.6 + 1) * 0.005);
      let tY = Math.sin(t * 0.25) * 0.5, tP = 0.04;
      if (byderAtt > 0.02) { blik(byder, tw.copy(ida), BL); if (Math.abs(BL[0]) < 1.7) { tY = lerp(tY, BL[0], byderAtt); tP = lerp(tP, BL[1], byderAtt); } }
      bYaw += (klem(tY, 1.1) - bYaw) * (1 - Math.exp(-dt * 4)); bPitch += (klem(tP, 0.4) - bPitch) * (1 - Math.exp(-dt * 4));
      byder.head.rotation.set(bPitch, bYaw, Math.sin(t * 0.6) * 0.04);
      const kop = byder.elbows[1].userData.hold;   // lidt damp op fra koppen, hun holder frem
      if (kop) for (const d of kopDamp) {
        const k = (t * 0.5 + d.f) % 1;
        kop.localToWorld(tw.set(0, 0.1, 0.045)); vogn.worldToLocal(tw);
        d.s.position.set(tw.x + Math.sin(t * 2 + d.f * 6) * 0.02, tw.y + k * 0.3, tw.z);
        d.s.scale.setScalar(0.1 + k * 0.26); d.s.material.opacity = Math.sin(k * Math.PI) * 0.18;
      }
      if (dV < 6.5 && !budt) { budt = true; H.toast?.('Kaffe? Den er lige brygget, og den koster ingenting.'); }
      if (dV > 13) budt = false;
    };

    return (t, dt, pos) => {
      // Ida: tæt på og foran dem?
      const lx = (pos.x - e.x), lz = (pos.z - e.z), dI = Math.hypot(lx, lz);
      const naer = dI < 9;
      if (naer && !varNaer) hilsT = 0;
      varNaer = naer; hilsT += dt;
      ida.set(pos.x, g.position.y + 1.2, pos.z);
      // banneret blafrer, og de to ved stængerne løfter det lidt i hver sin takt
      for (let i = 0; i < kludPos.count; i++) kludPos.setZ(i, Math.sin(kludX[i] * 2.2 + t * 2.4) * 0.05 * (0.4 + Math.abs(kludX[i]) / 2));
      kludPos.needsUpdate = true;
      banner.position.y = 0.03 + Math.sin(t * 0.9) * 0.025 + Math.max(0, Math.sin(t * 0.31)) ** 6 * 0.12;
      banner.rotation.z = Math.sin(t * 0.63) * 0.02; banner.rotation.x = Math.sin(t * 0.8 + 1) * 0.025;
      banner.updateMatrixWorld(true);
      // de to, der snakker, skiftes til at tale
      snakT -= dt; if (snakT <= 0) { taler = 1 - taler; snakT = 3 + Math.random() * 4; }
      let k = 0;
      for (const d of folk) {
        const { f, rolle, p } = d, s = Math.sin(t * d.w + p), barnet = rolle === 'barn';
        // vægt, vejrtrækning og lidt kulde
        if (!barnet) { f.g.rotation.z = s * 0.022; f.g.position.x = s * 0.012; f.g.rotation.x = d.lean + Math.sin(t * 0.37 + p * 2) * 0.012; }
        else { f.g.rotation.z = s * 0.05; f.g.rotation.x = Math.sin(t * 1.3 + p) * 0.04; }
        f.g.scale.y = d.sc * (1 + Math.sin(t * d.aand + p) * 0.005);
        if (d.o.kold) f.g.position.y = Math.max(0, Math.sin(t * 7 + p)) * 0.025 * (Math.sin(t * 0.4 + p) > 0.2 ? 1 : 0);
        // opmærksomhed: de vender sig mod Ida én efter én
        d.att += ((naer && hilsT > d.i * 0.22 ? 1 : 0) - d.att) * (1 - Math.exp(-dt * 3));
        if (naer && hilsT > d.i * 0.22 + 0.5 && hilsT - dt <= d.i * 0.22 + 0.5 && (rolle === 'stang' || rolle === 'klap' || rolle === 'far' || rolle === 'snak')) d.nik = 0;
        // blikket: frem, på en nabo, på partneren eller rundt på pladsen
        d.next -= dt;
        if (d.next <= 0) {
          const r = Math.random(); d.next = 1.8 + Math.random() * 3.5; d.mal = null;
          if (d.partner && r < 0.75) d.mal = d.partner.f.head;
          else if (r < 0.45 || !d.naboer.length) { d.tY = (Math.random() - 0.5) * 0.7; d.tP = 0.02 + (Math.random() - 0.5) * 0.12; }
          else if (r < 0.8) d.mal = d.naboer[Math.floor(Math.random() * d.naboer.length)];
          else { d.tY = (Math.random() - 0.5) * 1.8; d.tP = -0.05; }
          if (barnet) { d.mal = null; d.tY = (Math.random() - 0.5) * 1.4; d.tP = -0.1 + Math.random() * 0.2; }
        }
        let tY = d.tY, tP = d.tP;
        if (d.mal) { blik(f, d.mal.getWorldPosition(tw), BL); tY = BL[0]; tP = BL[1]; }
        if (d.att > 0.01) { blik(f, tw.copy(ida), BL); if (Math.abs(BL[0]) < 1.7) { tY = lerp(tY, BL[0], d.att); tP = lerp(tP, BL[1], d.att); } }
        d.yaw += (klem(tY, 1.2) - d.yaw) * (1 - Math.exp(-dt * 4)); d.pitch += (klem(tP, 0.45) - d.pitch) * (1 - Math.exp(-dt * 4));
        if (rolle !== 'stang' && rolle !== 'far' && !barnet) f.root.rotation.y = d.ry + klem(d.yaw, 0.8) * 0.3 * d.att;
        d.nik += dt;
        let nik = d.nik < 1.1 ? Math.sin(d.nik * 11.4) * 0.13 * (1 - d.nik / 1.1) : 0;
        if (d.partner && taler !== snak.indexOf(d)) nik += Math.max(0, Math.sin(t * 2.6 + p)) ** 8 * 0.1;   // den, der lytter, nikker
        f.head.rotation.set(d.pitch + nik, d.yaw, Math.sin(t * 0.5 + p) * 0.04 + (d.partner ? 0.06 * Math.sign(d.yaw) : 0));
        // armene
        const hilser = d.att > 0.5 && hilsT < 6;
        if (rolle === 'stang') {
          const side = d.lx < 0 ? -1 : 1;
          for (let a = 0; a < 2; a++) {
            const hoej = (a === 1) === (side < 0);   // the inner hand holds higher
            lokal(f, banner.localToWorld(tw.set(side * 2.02, hoej ? 1.4 : 1.08, -0.02)));
            grib(f, a, tw.x, tw.y, tw.z);
          }
        } else if (rolle === 'klap') {
          const klapper = ((t * 0.11 + p / 6.3) % 1) < 0.4 || hilser, ab = klapper ? Math.abs(Math.sin(t * 8.5 + p)) : 0;
          const x = 0.052 + ab * 0.075, y = 1.2 + (klapper ? 0.05 : 0), gn = klapper ? 0 : Math.sin(t * 7) * 0.02;
          grib(f, 0, -x, y + gn, 0.3); grib(f, 1, x, y - gn, 0.3);
        } else if (rolle === 'skilt') {
          const h = d.o.hand, sd = h ? 1 : -1, pump = Math.max(0, Math.sin(t * 0.8 + p)) ** 3 * 0.2 + (hilser ? 0.12 + Math.sin(t * 6) * 0.06 : 0);
          grib(f, h, sd * 0.11, 1.2 + pump + Math.sin(t * 2.1 + p) * 0.015, 0.31);
          lomme(d, 1 - h, t); lodret(f, h, Math.sin(t * 1.3 + p) * 0.05, Math.sin(t * 0.9 + p) * 0.08 - sd * 0.05);
        } else if (rolle === 'termo') {
          const cy = (t * 0.1 + p / 6.3) % 1, drik = ramp(cy, 0.5, 0.58) * (1 - ramp(cy, 0.76, 0.84));
          grib(f, 1, lerp(0.07, 0.04, drik), lerp(1.2, 1.56, drik), lerp(0.3, 0.27, drik));
          f.head.rotation.x -= drik * 0.22;
          const gest = taler === 1 && !drik;
          if (gest) grib(f, 0, -0.2 + Math.sin(t * 2.3) * 0.08, 1.22 + Math.sin(t * 3.1 + 1) * 0.07, 0.3);
          else grib(f, 0, lerp(-0.035, -0.17, drik), lerp(1.18, 1.0, drik), lerp(0.3, 0.16, drik));
          lodret(f, 1, -drik * 1.1, 0);
        } else if (rolle === 'snak') {
          if (taler === 0) grib(f, 1, 0.2 + Math.sin(t * 2.3 + p) * 0.08, 1.22 + Math.sin(t * 3.1) * 0.07, 0.3); else lomme(d, 1, t);
          grib(f, 0, -0.21, 0.93 + Math.sin(t * 0.8 + p) * 0.012 - hd.att * 0.03, 0.27 + hd.att * 0.05);   // venstre hånd holder hundesnoren
        } else if (rolle === 'vink' || barnet) {
          const vil = ((t * 0.08 + p / 6.3) % 1) < 0.25 || hilser;
          d.vink += ((vil ? 1 : 0) - d.vink) * (1 - Math.exp(-dt * 4));
          const sd = 1, w = d.vink;
          if (!barnet) lomme(d, 0, t);
          else { lokal(f, far.f.head.localToWorld(tw.set(-0.02, 0.17, 0.02))); grib(f, 0, tw.x, tw.y, tw.z); }   // den anden hånd på fars hue
          const hx = lerp(sd * 0.17, sd * 0.36 + Math.sin(t * 8 + p) * 0.08 * w, w), hy = lerp(1.0, 2.0, w), hz = lerp(0.16, 0.16, w);
          grib(f, 1, hx, hy, hz);
        } else if (rolle === 'far') {   // fars hænder holder barnets ben
          for (let a = 0; a < 2; a++) { lokal(f, barn.f.legs[a].knee.localToWorld(tw.set(0, -0.2, 0.02))); grib(f, a, tw.x, tw.y, tw.z); }
        }
        // ånde i kulden: et lille pust ud ad munden ved hver udånding
        const cyA = ((t * d.aand + p) / 6.283) % 1;
        for (let n = 0; n < 2; n++) {
          const kk = (cyA - n * 0.09) / 0.42;
          if (kk <= 0 || kk >= 1) { dFarve[k * 4 + 3] = 0; k++; continue; }
          f.head.localToWorld(tw.set(0, -0.075 - kk * 0.05, 0.17 + kk * 0.24));
          tw.y += kk * 0.06; putDamp(k++, tw, Math.sin(kk * Math.PI) * 0.22);
        }
      }
      // lygterne svinger i stængerne og blafrer
      for (const { l, flamme, s } of lygter) {
        l.rotation.z = Math.sin(t * 1.15 + s) * 0.07 - banner.rotation.z;
        l.rotation.x = Math.sin(t * 0.87 + s * 2) * 0.05 - banner.rotation.x;
        flamme.material.opacity = 0.72 + Math.sin(t * 7.3 + s) * 0.1 + Math.sin(t * 13.1 + s * 3) * 0.06;
      }
      // hunden: snuser i sneen, kigger sig omkring og logrer. Når Ida kommer, retter den sig op og logrer hurtigt.
      hd.att += ((naer ? 1 : 0) - hd.att) * (1 - Math.exp(-dt * 2.2));
      hd.naeste -= dt;
      if (hd.naeste <= 0) { hd.naeste = 2.5 + Math.random() * 4; hd.snusMaal = Math.random() < 0.55 ? 1 : 0; hd.kigY = (Math.random() - 0.5) * 1.3; }
      hd.snus += (hd.snusMaal * (1 - hd.att) - hd.snus) * (1 - Math.exp(-dt * 2.4));
      hund.updateMatrixWorld(true);
      tw.copy(ida); hund.worldToLocal(tw);
      const dYaw = Math.atan2(tw.x, tw.z - 0.3), dPitch = -Math.atan2(tw.y - 0.62, Math.max(0.3, Math.hypot(tw.x, tw.z - 0.3)));
      let maalY = hd.kigY + Math.sin(t * 0.7) * 0.1, maalP = lerp(-0.02, 0.72, hd.snus) + Math.sin(t * 2.6) * 0.05 * hd.snus;
      if (hd.att > 0.02 && Math.abs(dYaw) < 1.5) { maalY = lerp(maalY, dYaw, hd.att); maalP = lerp(maalP, dPitch, hd.att); }
      hd.yaw += (klem(maalY, 1.1) - hd.yaw) * (1 - Math.exp(-dt * 5));
      hd.pitch += (klem(maalP, 0.85) - hd.pitch) * (1 - Math.exp(-dt * 5));
      hoved.rotation.set(hd.pitch, hd.yaw, Math.sin(t * 0.9) * 0.07 + hd.snus * Math.sin(t * 3.1) * 0.08);
      krop.rotation.x = 0.1 * hd.snus + Math.sin(t * 1.5) * 0.012;
      krop.rotation.y = hd.yaw * 0.25;
      const ivrig = hd.att * (hilsT < 7 ? 1 : 0.45);
      hale.rotation.y = Math.sin(t * (5 + 11 * ivrig + 2 * hd.snus)) * (0.28 + 0.45 * ivrig);
      hale.rotation.x = -0.25 * ivrig;
      hund.position.y = Math.max(0, Math.sin(t * 5.5)) ** 4 * 0.075 * ivrig;
      hund.rotation.y = 0.3 + hd.yaw * 0.35 * hd.att;
      hund.updateMatrixWorld(true);
      // snoren mellem hendes hånd og halsbåndet
      const ejer = folk.find(d => d.rolle === 'snak');
      ejer.f.g.updateMatrixWorld(true);
      g.worldToLocal(ejer.f.g.localToWorld(hA.set(-0.21, 0.93, 0.27)));
      g.worldToLocal(krop.localToWorld(hB.set(0, 0.14, 0.4)));
      hM.copy(hA).add(hB).multiplyScalar(0.5); hM.y -= 0.2 - ivrig * 0.1;
      saetSnor(snor[0], hA, hM); saetSnor(snor[1], hM, hB);
      // damp fra kruset
      const termo = folk.find(d => d.rolle === 'termo');
      for (let n = 0; n < 3; n++) {
        const kk = (t * 0.45 + n / 3) % 1;
        termo.f.elbows[1].userData.hold.localToWorld(tw.set(0, 0.09, 0.045)); tw.y += kk * 0.35; tw.x += Math.sin(t * 2 + n * 2) * 0.03 * kk;
        putDamp(k++, tw, Math.sin(kk * Math.PI) * 0.16);
      }
      dGeo.attributes.position.needsUpdate = true; dGeo.attributes.color.needsUpdate = true;
      kaffeUpd(t, dt, pos);
    };
  });

  // ---------------------------------------------------------------- 3. Julemanden og koret (Slotspladsen, ved Tårnet)
  // Julemanden står ved en gryde på et stativ og ringer med en messingklokke. Bag ham synger fire i vintertøj med åbne
  // nodehæfter »Glade jul« (Franz Gruber, 1818). De vugger i takt, munden åbner sig på hver tone, og ånden damper i kulden.
  // Melodien spiller stille, når Ida er tæt på og lyden er slået til. Når hun kommer helt hen, vinker julemanden.
  // Bygget med demonstranternes tøj og ansigter (afsnit 6), så den står efter dem i filen.
  const pelsBort = (pels) => (g, head, part, m, foran) => {   // the white fur edge down the front and round the hem of Santa's coat
    const pts = []; for (let k = 0; k <= 10; k++) { const y = 0.84 + 0.78 * k / 10; pts.push(new THREE.Vector3(0, y, foran(y) + 0.012)); }
    part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.032, 6), m(pels), g, 0, 0, 0, 0);
    ring(part, m, pels, g, foran(0.86) / ZF + 0.012, 0.038, 0.86, ZF, 6, 26);
  };
  const pelsAerme = (pels) => (sh, part, m, el) => { ring(part, m, pels, el, 0.062, 0.026, -0.24, 1, 6, 16); };
  const klokke = () => (sh, part, m, el) => {   // a brass hand bell with a wooden handle, hanging from the right hand
    const h = holdGruppe(el, 0.0);
    stk(new THREE.CylinderGeometry(0.016, 0.02, 0.12, 8), M.moerktTrae, h, 0, 0.02, 0.0, 1, 1, 1, false).userData.fri = true;
    const kl = stk(new THREE.CylinderGeometry(0.035, 0.085, 0.13, 16, 1, true), tm('#d9b25a'), h, 0, -0.1, 0.0, 1, 1, 1, false); kl.userData.fri = true; kl.material.side = THREE.DoubleSide;
    stk(G.kugle, tm('#8a6a2a'), h, 0, -0.17, 0.0, 0.024, 0.024, 0.024, false).userData.fri = true;
  };
  const hefte = (farve) => (g, head, part, m, foran) => {   // an open songbook held in front of the chest, tilted up to the eyes
    const b = new THREE.Group(); b.position.set(0, 1.2, foran(1.2) + 0.2); b.rotation.x = -0.75; g.add(b);
    for (const s of [-1, 1]) {
      const d = part(BG(0.15, 0.2, 0.012), m(farve), b, s * 0.073, 0, 0, 0); d.rotation.y = -s * 0.22;
      const p = part(BG(0.135, 0.185, 0.006), m('#f7f2e6'), b, s * 0.07, 0, 0.009, 0); p.rotation.y = -s * 0.22;
      for (let k = 0; k < 5; k++) { const l = part(BG(0.1, 0.004, 0.002), m('#3a3a40'), b, s * 0.07, 0.07 - k * 0.035, 0.013, 0); l.rotation.y = -s * 0.22; }
    }
  };
  // »Glade jul«: [halvtone over C4, ottendedele]. Melodien er fra 1818 og fri at bruge.
  const GLADE_JUL = (() => {
    const N = { C4: 0, D4: 2, E4: 4, F4: 5, G4: 7, A4: 9, B4: 11, C5: 12, D5: 14, E5: 16, F5: 17 };
    const linje = s => s.trim().split(/\s+/).map(x => { const [n, d] = x.split(':'); return [N[n], +d]; });
    const a = linje('G4:3 A4:1 G4:2 E4:6 G4:3 A4:1 G4:2 E4:6 D5:4 D5:2 B4:6 C5:4 C5:2 G4:6');
    const b = linje('A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6');
    const c = linje('D5:4 D5:2 F5:3 D5:1 B4:2 C5:6 E5:6 C5:2 G4:2 E4:2 G4:3 F4:1 D4:2 C4:10');
    return [...a, ...b, ...b, ...c, [null, 6]];
  })();
  scene(63, -50, Math.PI / 2, (g, e) => {
    const HV = '#f4f1ea';
    const julemand = demonstrant({ coat: '#b3262a', trousers: '#b3262a', skin: '#f0c9ab', hair: HV, bryn: '#e8e4da', hairStyle: 'kort', scale: 1.06, ben: -1,
      hue: [strikhue('#b3262a', HV, HV)], ansigt: [skaeg(HV), briller('#d9b25a'), kinder('#e98a80')],
      toej: [pelsBort(HV), baelte('#1a1412', '#d9b25a', 1.08)], vanter: ['#1a1412', HV], stoevle: ['#1a1412', HV],
      arm: [pelsAerme(HV), flere(pelsAerme(HV), klokke())], boej: [0.5, 1.1] });
    placer(julemand, g, 0, 0, 0);
    // gryden på et stativ
    const stativ = new THREE.Group(); stativ.position.set(0.85, 0, 0.35); g.add(stativ);
    for (let i = 0; i < 3; i++) { const a = i * 2.09, b = stk(G.cyl, M.jern, stativ, Math.sin(a) * 0.25, 0.55, Math.cos(a) * 0.25, 0.015, 1.15, 0.015, false); b.rotation.set(Math.cos(a) * 0.22, 0, -Math.sin(a) * 0.22); }
    // the kettle: a red pot with a gold rim and a handle, hanging from the top of the tripod on a short chain
    const gryde = new THREE.Group(); gryde.position.y = 0.66; gryde.userData.fri = true; stativ.add(gryde);
    const guld = tm('#d9b25a');
    stk(new THREE.CylinderGeometry(0.2, 0.16, 0.26, 18), M.roed, gryde, 0, 0, 0, 1, 1, 1).userData.fri = true;
    const rand = stk(TG(0.2, 0.018, 6, 22), guld, gryde, 0, 0.13, 0, 1, 1, 1, false); rand.rotation.x = Math.PI / 2; rand.userData.fri = true;
    const hank = stk(TG(0.2, 0.01, 5, 18, Math.PI), M.jern, gryde, 0, 0.13, 0, 1, 1, 1, false); hank.userData.fri = true;
    stk(G.cyl, M.jern, gryde, 0, 0.36, 0, 0.008, 0.26, 0.008, false).userData.fri = true;
    stk(new THREE.BoxGeometry(0.16, 0.012, 0.03), M.kul, gryde, 0, 0.135, 0, 1, 1, 1, false).userData.fri = true;   // the slot for coins
    colCirc(...e.ver(0.85, 0.35), 0.35, 1.2);
    // koret: fire i en lille bue bag ham
    const kor = [
      [-1.25, -0.75, 0.25, { coat: '#24303a', trousers: '#2b2a30', skin: '#f2c6a4', hair: '#3b2a20', hairStyle: 'kort', scale: 1.04, ben: 1, hue: [pelshue('#3a2a20', '#d9cdb6')], ansigt: [skaeg('#3b2a20', false)], toej: [knapper('#c9c4b8', [0.95, 1.1, 1.25, 1.4]), halstoerklaede('#c0392b', HV), hefte('#7a1f24')], vanter: ['#3a2a20'], stoevle: ['#2a1d14'] }],
      [-0.42, -1.15, 0.08, { coat: '#4a3a5a', trousers: '#2b2a30', skin: '#e9bd99', hair: '#a8794c', kvinde: true, long: true, hairStyle: 'bob', scale: 0.96, ben: -1, hue: [strikhue('#e0a63a', '#e0a63a', HV, '#b3262a')], toej: [knapper('#e0a63a', [0.9, 1.05, 1.2, 1.35]), halstoerklaede('#e0a63a', '#4a3a5a'), hefte('#1f2a44')], vanter: [HV, '#e0a63a'], stoevle: ['#3a2a20', '#e8dcc6'] }],
      [0.42, -1.15, -0.08, { coat: '#2f3a2f', trousers: '#2b2a30', skin: '#7d4f36', hair: '#1f1a18', kvinde: true, long: true, hairStyle: 'lang', scale: 0.98, ben: 1, hue: [oerevarmere('#f1e6d6')], toej: [baelte('#1e261e', '#d9b25a', 1.1), halstoerklaede(HV, '#2f3a2f'), hefte('#2f5fa8')], vanter: ['#b3262a', HV], stoevle: ['#1f1b1a', '#e8dcc6'] }],
      [1.25, -0.75, -0.25, { coat: '#5a3a24', trousers: '#24303a', skin: '#f4d2b8', hair: '#d8d4ca', hairStyle: 'skaldet', bryn: '#bdb8ae', scale: 1.0, ben: -1, hue: [strikhue('#2f5fa8', '#2f5fa8', HV, HV)], ansigt: [briller('#5a4a3a'), skaeg('#e4e0d6')], toej: [lommer('#4a3020', 1.0), halstoerklaede('#3e7d4a', HV), hefte('#3e2a1a')], vanter: ['#3e7d4a'], stoevle: ['#2a1d14'] }],
    ].map(([lx, lz, ry, o], i) => {
      const f = placer(demonstrant(Object.assign(o, { boej: [1.55, 1.55] })), g, lx, lz, ry);
      const mund = new THREE.Mesh(SG(0.026, 10, 8), tm('#5a2320')); mund.userData.fri = true; mund.position.set(0, -0.076, 0.13); mund.scale.set(1, 0.25, 0.5); f.head.add(mund);
      return { f, i, lx, lz, ry, o, mund, p: Math.random() * 6.3, sc: f.g.scale.y };
    });
    colCirc(...e.ver(0, -0.9), 1.7, 2.0);
    // ånden: én sky pr. sanger, og den stiger på hver tone
    const N = kor.length, dPos = new Float32Array(N * 3), dFarve = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) dFarve.set([0.93, 0.95, 0.98, 0], i * 4);
    const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3)); dGeo.setAttribute('color', new THREE.BufferAttribute(dFarve, 4));
    const damp = new THREE.Points(dGeo, new THREE.PointsMaterial({ size: 0.24, map: TX.glow, transparent: true, depthWrite: false, vertexColors: true }));
    damp.frustumCulled = false; damp.userData.fri = true; g.add(damp);
    const va = new THREE.Vector3(), vb = new THREE.Vector3(), tw = new THREE.Vector3();
    function grib(f, i, x, y, z) {   // the shoulder turns so the hand (with its fixed elbow bend) reaches a point in the person's own frame
      const sh = f.arms[i], phi = -f.elbows[i].rotation.x, A = 0.3, B = 0.3;
      vb.set(0, -A - B * Math.cos(phi), B * Math.sin(phi)).normalize();
      sh.quaternion.setFromUnitVectors(vb, va.set(x, y, z).sub(sh.position).normalize());
    }
    const qA = new THREE.Quaternion(), qB = new THREE.Quaternion();
    function lodret(f, i) { const h = f.elbows[i].userData.hold; if (!h) return; h.parent.updateWorldMatrix(true, false); h.parent.getWorldQuaternion(qA).invert(); f.root.getWorldQuaternion(qB); h.quaternion.copy(qA.multiply(qB)); }
    // melodien
    const BEAT = 0.3, takt = GLADE_JUL.reduce((s, [, d]) => s + d, 0) * BEAT;
    let node = 0, nodeT = 0, aaben = 0, ringT = 0, vinkT = 9, varNaer = false;
    const hz = n => 261.63 * Math.pow(2, n / 12);
    return (t, dt, pos) => {
      const dI = Math.hypot(pos.x - e.x, pos.z - e.z), naer = dI < 7;
      if (naer && !varNaer) vinkT = 0; varNaer = naer; vinkT += dt;
      // the song: the next note when its time has come; louder the closer Ida is
      nodeT -= dt;
      if (nodeT <= 0) {
        const [n, d] = GLADE_JUL[node]; node = (node + 1) % GLADE_JUL.length; nodeT += d * BEAT; if (nodeT < 0) nodeT = d * BEAT;
        if (n !== null) {
          aaben = 1;
          const vol = Math.max(0, 1 - dI / 26) ** 1.5;
          if (vol > 0.02 && H.tone) { const f0 = hz(n), dur = d * BEAT * 0.92; H.tone(f0, f0 * 1.002, 0, dur, 0.05 * vol, 'triangle'); H.tone(f0 / 2, f0 / 2, 0, dur, 0.025 * vol, 'sine'); }
        }
      }
      aaben = Math.max(0, aaben - dt * 2.2);
      const sving = Math.sin(t * Math.PI / (BEAT * 3));   // one sway for every bar (6/8)
      kor.forEach((d, i) => {
        const { f, p } = d;
        f.g.rotation.z = sving * 0.045; f.g.position.x = sving * 0.015;
        f.g.scale.y = d.sc * (1 + Math.sin(t * 1.6 + p) * 0.004);
        f.head.rotation.set(-0.18 + Math.sin(t * 0.7 + p) * 0.03 + aaben * 0.05, Math.sin(t * 0.3 + p) * 0.08, sving * 0.06);
        d.mund.scale.set(1 - aaben * 0.25, 0.22 + aaben * 0.75, 0.5);
        const s = d.o.scale || 1, by = 1.2, bz = 0.32;
        grib(f, 0, -0.12, by - 0.02, bz); grib(f, 1, 0.12, by - 0.02, bz);
        // the breath rises from the mouth on each note
        const k = i, a = aaben * 0.45;
        f.head.getWorldPosition(tw); tw.y += -0.05 * s; const fw = vb.set(Math.sin(f.root.rotation.y + g.rotation.y), 0, Math.cos(f.root.rotation.y + g.rotation.y));
        tw.addScaledVector(fw, 0.22 + (1 - aaben) * 0.25); tw.y += (1 - aaben) * 0.15; g.worldToLocal(tw);
        dPos.set([tw.x, tw.y, tw.z], k * 3); dFarve[k * 4 + 3] = a;
      });
      dGeo.attributes.position.needsUpdate = true; dGeo.attributes.color.needsUpdate = true;
      // Santa: rings the bell two beats in three, and waves when Ida comes close
      const jf = julemand;
      jf.g.rotation.z = sving * 0.025; jf.g.scale.y = 1.06 * (1 + Math.sin(t * 1.3) * 0.005);
      if (vinkT < 3.2) {
        const v = Math.sin(vinkT * 9); grib(jf, 0, -0.45, 1.95 + v * 0.03, 0.15 + v * 0.06);
        const ry = e.g.rotation.y, dx = pos.x - e.x, dz = pos.z - e.z, lx = dx * Math.cos(ry) - dz * Math.sin(ry), lz = dx * Math.sin(ry) + dz * Math.cos(ry);
        jf.head.rotation.set(0.05, Math.max(-1, Math.min(1, Math.atan2(lx, lz))), 0.08 * v);
      } else { grib(jf, 0, -0.2, 1.0, 0.12); jf.head.rotation.set(-0.05, Math.sin(t * 0.4) * 0.25, sving * 0.05); }
      const ring_ = Math.sin(t * 7.5);
      grib(jf, 1, 0.34, 1.12 + ring_ * 0.1, 0.32); lodret(jf, 1);
      jf.elbows[1].userData.hold && (jf.elbows[1].userData.hold.rotation.z += ring_ * 0.35);
      ringT -= dt;
      if (ringT <= 0) { ringT = BEAT * 2; const vol = Math.max(0, 1 - dI / 20) ** 2; if (vol > 0.02 && H.tone) H.tone(2093, 2080, 0, 0.35, 0.02 * vol, 'sine'); }
      gryde.rotation.y = Math.sin(t * 0.8) * 0.2;
    };
  });

  // ---------------------------------------------------------------- 9. Skøjtebanen på Højbro Plads
  // En lille skøjtebane med hvid bande, et rødt håndlistebånd og lyskæder mellem fire lygtepæle. Fem løber rundt mod uret:
  // to med hænderne på ryggen, en far med sin datter i hånden, og en nybegynder, der vakler langs banden med armene ude.
  // I midten står en pige, der en gang imellem laver en piruet. Skøjterne skraber på isen, når Ida er tæt på.
  // Banden er lukket, så Ida kan stå ved den og kigge, men ikke gå ud på isen.
  scene(-5, -227, 0, (g, e) => {
    const HV = '#f4f1ea', A = 7, B = 5, R = 2.2;   // the rink: half length, half width and corner radius
    const form = new THREE.Shape();
    form.moveTo(-A + R, -B); form.lineTo(A - R, -B); form.quadraticCurveTo(A, -B, A, -B + R); form.lineTo(A, B - R); form.quadraticCurveTo(A, B, A - R, B);
    form.lineTo(-A + R, B); form.quadraticCurveTo(-A, B, -A, B - R); form.lineTo(-A, -B + R); form.quadraticCurveTo(-A, -B, -A + R, -B);
    const isMat = new THREE.MeshStandardMaterial({ color: '#d7e8f0', roughness: 0.08, metalness: 0.25 }); isMat.userData.sne = true;
    const is = new THREE.Mesh(new THREE.ShapeGeometry(form, 12), isMat); is.rotation.x = -Math.PI / 2; is.position.y = 0.035; is.receiveShadow = true; is.userData.fri = true; g.add(is);
    // the board round the edge: short white planks with a red rail, and the posts for the lights at the corners
    const kant = form.getSpacedPoints(64);
    for (let i = 0; i < kant.length - 1; i++) {
      const p0 = kant[i], p1 = kant[i + 1], mx = (p0.x + p1.x) / 2, mz = -(p0.y + p1.y) / 2, L = Math.hypot(p1.x - p0.x, p1.y - p0.y), ry = Math.atan2(p1.x - p0.x, -(p1.y - p0.y)) + Math.PI / 2;
      const b = stk(G.kasse, M.hvid, g, mx, 0.5, mz, 0.08, 1.0, L + 0.04); b.rotation.y = ry - Math.PI / 2;
      const r = stk(G.kasse, M.roed, g, mx, 1.03, mz, 0.16, 0.07, L + 0.04); r.rotation.y = ry - Math.PI / 2;
      if (i % 2 === 0) colCirc(...e.ver(mx, mz), 0.45, 1.1);
    }
    const pael = [[-A - 0.6, -B - 0.6], [A + 0.6, -B - 0.6], [A + 0.6, B + 0.6], [-A - 0.6, B + 0.6]];
    for (const [x, z] of pael) { stk(G.cyl, M.jern, g, x, 1.8, z, 0.05, 3.6, 0.05); stk(G.kugle, M.jern, g, x, 3.62, z, 0.08, 0.08, 0.08); colCirc(...e.ver(x, z), 0.2, 3.6); }
    // lyskæderne hænger i en bue mellem pælene
    const lys = [];
    for (let k = 0; k < 4; k++) { const [x0, z0] = pael[k], [x1, z1] = pael[(k + 1) % 4]; for (let i = 1; i < 14; i++) { const u = i / 14; lys.push([x0 + (x1 - x0) * u, 3.5 - Math.sin(u * Math.PI) * 0.9, z0 + (z1 - z0) * u]); } }
    const lp = new Float32Array(lys.length * 3), lc = new Float32Array(lys.length * 3), FARVER = [[1, 0.82, 0.48], [1, 0.42, 0.37], [0.56, 0.85, 1], [0.65, 0.91, 0.56]];
    lys.forEach((p, i) => { lp.set(p, i * 3); lc.set(FARVER[i % 4], i * 3); });
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setAttribute('color', new THREE.BufferAttribute(lc, 3));
    const lyskaede = new THREE.Points(lg, new THREE.PointsMaterial({ size: 0.45, map: TX.glow, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    lyskaede.userData.fri = true; g.add(lyskaede);
    // skøjter: en hvid eller sort støvle og en blank klinge, på skinnebenet
    const skoejte = (farve) => (f, P) => { for (const l of f.legs) { P.part(new THREE.CylinderGeometry(0.072, 0.07, 0.2, 12), P.m(farve), l.knee, 0, -0.35, 0.006); P.part(BG(0.1, 0.07, 0.26), P.m(farve), l.knee, 0, -0.43, 0.05); P.part(BG(0.012, 0.05, 0.36), P.m('#c9ced4'), l.knee, 0, -0.49, 0.05); } };
    const loeber = (o, arme) => demonstrant(Object.assign({ grupper: f => [f.g, ...f.hips], boej: arme.boej }, o, {
      foer2: (f, P) => { skoejte(o.skoejte || '#f4f1ea')(f, P); f.g.rotation.x = 0.22; for (const [k, a] of f.arms.entries()) { a.rotation.x = arme.x[k]; a.rotation.z = arme.z[k]; } for (const l of f.legs) l.knee.rotation.x = 0.3; } }));
    const RYG = { x: [0.55, 0.55], z: [-0.15, 0.15], boej: [1.3, 1.3] }, UD = { x: [-0.1, -0.1], z: [-1.2, 1.2], boej: [0.25, 0.25] };
    const folk = [
      { o: { coat: '#2f3a4a', trousers: '#24303a', skin: '#f0c9ab', hair: '#d8d4ca', hairStyle: 'skaldet', scale: 1.02, hue: [strikhue('#b3262a', '#b3262a', HV, HV)], ansigt: [skaeg('#e4e0d6'), kinder()], toej: [halstoerklaede('#b3262a', HV), knapper('#c9c4b8', [0.95, 1.1, 1.25, 1.4])], vanter: ['#3a2a20'], skoejte: '#1a1412' }, arme: RYG, a: 5.2, b: 3.3, v: 1.9, th: 0 },
      { o: { coat: '#c0392b', trousers: '#2b2a30', skin: '#f4d2b8', hair: '#b4612f', kvinde: true, long: true, hairStyle: 'lang', scale: 0.97, hue: [oerevarmere(HV)], toej: [halstoerklaede(HV, '#c0392b'), baelte('#6a1a1e', '#d9b25a', 1.1)], vanter: [HV] }, arme: RYG, a: 5.2, b: 3.3, v: 2.3, th: 2.6 },
      { o: { coat: '#2f5f3a', trousers: '#2b2f36', skin: '#c98d62', hair: '#2b2420', hairStyle: 'kort', scale: 1.04, dyneaerme: true, hue: [strikhue('#e0a63a', '#e0a63a', HV, '#2f5f3a')], toej: [dyne('#2f5f3a', [0.95, 1.1, 1.25, 1.4]), lynlaas('#1e3a24', 0.9, 1.6, 0.024)], vanter: ['#e0a63a'], skoejte: '#1a1412' }, arme: { x: [0, 0], z: [-0.12, 0.55], boej: [0.35, 0.2] }, a: 4.2, b: 2.4, v: 1.3, th: 4.2, par: 0 },
      { o: { coat: '#e0a63a', trousers: '#2f5fa8', skin: '#c98d62', hair: '#2b2420', barn: true, kvinde: true, hairStyle: 'hestehale', dyneaerme: true, hue: [strikhue('#b3262a', HV, HV, HV)], toej: [dyne('#e0a63a', [0.98, 1.12, 1.26, 1.4])], vanter: ['#b3262a'] }, arme: { x: [-0.1, 0], z: [-1.0, 0.12], boej: [0.2, 0.3] }, a: 4.2, b: 2.4, v: 1.3, th: 4.2, par: 1 },
      { o: { coat: '#4a5a6a', trousers: '#2d3340', skin: '#f2c6a4', hair: '#6b4a2f', hairStyle: 'kort', scale: 1.0, hue: [pelshue('#3a2a20', '#d9cdb6')], ansigt: [briller('#5a4a3a')], toej: [halstoerklaede('#3e7d4a', HV), lommer('#3a4a58', 1.0)], vanter: ['#3e7d4a'], skoejte: '#1a1412' }, arme: UD, a: 6.1, b: 4.1, v: 0.55, th: 1.2, ny: true },
      { o: { coat: '#7a3f8f', trousers: '#2b2a30', skin: '#f4d2b8', hair: '#e8c98a', barn: true, kvinde: true, hairStyle: 'knold', dyneaerme: true, hue: [strikhue(HV, HV, '#7a3f8f', '#7a3f8f')], toej: [dyne('#7a3f8f', [0.98, 1.12, 1.26, 1.4])], vanter: [HV] }, arme: { x: [-0.2, -0.2], z: [-0.9, 0.9], boej: [0.3, 0.3] }, a: 0.9, b: 0.6, v: 0.5, th: 0, piruet: true },
    ].slice(0, GFX.lav ? 5 : 6);
    for (const d of folk) { d.f = placer(loeber(d.o, d.arme), g, 0, 0, 0); d.f.g.position.y = -0.03; d.fase = Math.random() * 6.3; d.skr = 0; }
    let piruetT = 0;
    return (t, dt, pos) => {
      const dI = Math.hypot(pos.x - e.x, pos.z - e.z), vol = H.sus ? Math.max(0, 1 - dI / 22) ** 1.5 : 0;
      piruetT = (piruetT + dt) % 14;
      for (const d of folk) {
        const f = d.f;
        if (d.piruet) {   // stands still, then spins for two and a half seconds with the arms pulled in
          const spin = piruetT > 10 && piruetT < 12.5, k = spin ? Math.sin((piruetT - 10) / 2.5 * Math.PI) : 0;
          d.rot = (d.rot || 0) + dt * k * 14; f.root.position.set(Math.cos(t * 0.25) * d.a, 0, Math.sin(t * 0.25) * d.b); f.root.rotation.y = d.rot + t * 0.25;
          f.arms[0] && (f.arms[0].rotation.z = -0.9 + k * 0.8); f.arms[1] && (f.arms[1].rotation.z = 0.9 - k * 0.8);
          f.g.rotation.x = 0.05; f.hips[0].rotation.x = -k * 0.6; f.hips[1].rotation.x = 0;
          if (spin && !d.lyd && vol > 0.03) { d.lyd = true; H.sus(2.5, 0.025 * vol, 3400, 1.5, 2600); } if (!spin) d.lyd = false;
          continue;
        }
        // round the rink against the clock; the speed rises and falls with each stroke
        const fase = t * (d.ny ? 1.4 : 2.6) * (d.v / 2) + d.fase, slag = Math.sin(fase);
        d.th += dt * d.v * (1 + slag * 0.12) / Math.hypot(d.a * Math.sin(d.th), d.b * Math.cos(d.th));
        const x = Math.cos(d.th) * d.a, z = -Math.sin(d.th) * d.b, tx = -Math.sin(d.th) * d.a, tz = -Math.cos(d.th) * d.b;
        const sideX = -tz / Math.hypot(tx, tz), sideZ = tx / Math.hypot(tx, tz), side = d.par === 1 ? 0.75 : d.par === 0 ? -0.0 : 0;
        f.root.position.set(x + sideX * side, 0, z + sideZ * side); f.root.rotation.y = Math.atan2(tx, tz);
        // the push: one leg goes out and back while the body leans over the other
        const v = Math.max(0, slag), h = Math.max(0, -slag);
        f.hips[0].rotation.set(0.35 * v, 0, -0.03 - 0.32 * v); f.hips[1].rotation.set(0.35 * h, 0, 0.03 + 0.32 * h);
        f.g.rotation.z = slag * (d.ny ? 0.05 : 0.11); f.g.rotation.x = d.ny ? 0.08 + Math.sin(t * 3.1 + d.fase) * 0.08 : 0.22;
        f.g.position.y = -0.03 - (d.ny ? 0 : 0.03 * (1 - Math.abs(slag)));
        if (d.ny) { f.g.rotation.z += Math.sin(t * 4.3 + d.fase) * 0.06; }   // the beginner wobbles
        // a scrape for each stroke
        const s_ = slag > 0 ? 1 : -1;
        if (s_ !== d.skr) { d.skr = s_; if (vol > 0.03) H.sus(d.ny ? 0.2 : 0.38, (d.ny ? 0.008 : 0.016) * vol, 2400, 1.1, 1500); }
      }
      lyskaede.material.opacity = 0.85 + Math.sin(t * 1.7) * 0.1;
    };
  });

  // ---------------------------------------------------------------- 10. Nissen i kajakken (Slotsholmskanalen, under Højbro)
  // En nisse i en rød kajak padler frem og tilbage ad kanalen fra Ved Stranden, under Højbro og videre langs Slotsholmen.
  // Han padler med en lang dobbeltpagaj, kajakken vugger, vandet sprøjter ved hvert tag og et kølvand af skum følger efter.
  // På fordækket ligger en lille krans, og bag ham en gave og en lygte. Når Ida er tæt på, holder han en pause og vinker.
  if (H.KANAL) for (let ki = 0; ki < 10; ki++) {   // ten kayaks, each a little different, spread out along the canal
    const HV = '#f4f1ea', WL = H.WL, g = new THREE.Group(); gruppe.add(g);
    const kurve = new THREE.CatmullRomCurve3(H.KANAL.slice(5, 12).map(([x, z]) => new THREE.Vector3(x, 0, z))), L = kurve.getLength();
    // kajakken: et smalt skrog med spidse ender, rødt dæk, sort cockpitkant og hvide dækliner
    const km = (c, o) => { const m = tm(c).clone(); if (o) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.emissiveIntensity; } m.userData.sne = true; return m; };   // no snow on the kayak: it would hide the red deck
    const kajak = new THREE.Group(); g.add(kajak);
    const skrogProfil = []; for (let i = 0; i <= 20; i++) { const t = i / 20; skrogProfil.push(new THREE.Vector2(Math.max(0.002, 0.33 * Math.pow(Math.sin(Math.PI * t), 0.75)), (t - 0.5) * 3.6)); }
    const skrogG = new THREE.LatheGeometry(skrogProfil, 18); skrogG.rotateX(Math.PI / 2);
    const skrog = new THREE.Mesh(skrogG, km('#b3262a')); skrog.scale.set(1, 0.55, 1); skrog.position.y = 0.05; kajak.add(skrog);
    const koel = new THREE.Mesh(skrogG, km('#e8e2d6')); koel.scale.set(1.01, 0.3, 1.0); koel.position.y = -0.02; kajak.add(koel);
    const kant = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.035, 6, 22), km('#1a1412')); kant.rotation.x = Math.PI / 2; kant.scale.set(1, 1.6, 1); kant.position.set(0, 0.22, -0.1); kajak.add(kant);
    const hul = new THREE.Mesh(new THREE.CircleGeometry(0.26, 18), km('#2a1d14')); hul.rotation.x = -Math.PI / 2; hul.scale.set(1, 1.55, 1); hul.position.set(0, 0.215, -0.1); kajak.add(hul);
    for (const sd of [-1, 1]) for (const [z0, z1] of [[0.45, 1.5], [-0.65, -1.5]]) { const lin = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, Math.abs(z1 - z0), 4), km(HV)); lin.rotation.x = Math.PI / 2; lin.position.set(sd * 0.11, 0.2, (z0 + z1) / 2); kajak.add(lin); }
    // en lille krans med rødt bånd på fordækket, og en gave og en lygte på bagdækket
    const krans = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.04, 6, 16), km('#2f5f3a')); krans.rotation.x = Math.PI / 2; krans.position.set(0, 0.21, 0.95); kajak.add(krans);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), km('#c0392b')); b.position.set(Math.cos(a) * 0.11, 0.25, 0.95 + Math.sin(a) * 0.11); kajak.add(b); }
    const gave = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.22), km('#2f5fa8')); gave.position.set(0, 0.29, -0.95); gave.rotation.y = 0.3; kajak.add(gave);
    for (const ry of [0.3, 0.3 + Math.PI / 2]) { const bd = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.165, 0.035), km('#e0a63a')); bd.position.copy(gave.position); bd.rotation.y = ry; kajak.add(bd); }
    const stang = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 5), km('#3a2a20')); stang.position.set(0, 0.47, -1.3); kajak.add(stang);
    const lygte = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.11, 8), km('#ffd27a', { emissive: '#ffb347', emissiveIntensity: 0.9 })); lygte.position.set(0, 0.78, -1.3); kajak.add(lygte);
    const lysG = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: '#ffcf7a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 })); lysG.position.set(0, 0.78, -1.3); lysG.scale.setScalar(0.7); lysG.userData.fri = true; kajak.add(lysG);
    saml(kajak);
    // nissen: grå vadmel, rødt halstørklæde, hvidt skæg og en lang, rød nissehue med kvast
    const nissehue = (farve, kant) => (g2, head, part, m) => {
      const r = part(new THREE.TorusGeometry(0.15, 0.04, 6, 18), m(kant), head, 0, 0.11, -0.01); r.rotation.x = Math.PI / 2;
      const k = new THREE.Group(); k.position.set(0, 0.12, -0.01); k.rotation.x = -0.45; head.add(k);
      part(new THREE.ConeGeometry(0.15, 0.34, 16), m(farve), k, 0, 0.17, 0);
      const spids = new THREE.Group(); spids.position.set(0, 0.32, 0); spids.rotation.x = -0.9; k.add(spids);
      part(new THREE.ConeGeometry(0.06, 0.22, 10), m(farve), spids, 0, 0.1, 0);
      part(new THREE.SphereGeometry(0.055, 10, 8), m(kant), spids, 0, 0.22, 0);
    };
    const nisse = demonstrant({ coat: '#7c838a', trousers: '#5a4a3a', skin: '#f2c6a4', hair: HV, bryn: '#e8e4da', hairStyle: 'kort', scale: 0.66, ben: -1,
      grupper: f => [f.g, f.head, ...f.arms],
      hue: [nissehue('#c22a2f', HV)], ansigt: [skaeg(HV), kinder('#e98a80')], toej: [halstoerklaede('#c22a2f', HV), baelte('#3a2a20', '#d9b25a', 1.08), knapper('#3a2a20', [0.98, 1.13, 1.28])],
      vanter: ['#c22a2f', HV], boej: [0.7, 0.7],
      foer2: f => { for (const l of f.legs) l.hip.rotation.x = -1.45; } });   // the legs go forward inside the kayak
    placer(nisse, kajak, 0, 0, -0.1); nisse.root.position.y = 0.2 - 0.62 * 0.66;   // he sits with his hips down in the cockpit
    // pagajen: en lang skaft med et blad i hver ende (i nissens egen ramme, så hænderne kan gribe den)
    const aare = new THREE.Group(); nisse.g.add(aare); aare.userData.fri = true;
    const skaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 3.2, 6), tm('#c9a26a')); skaft.rotation.z = Math.PI / 2; aare.add(skaft);
    for (const sd of [-1, 1]) { const bl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 6), tm('#e0a63a')); bl.scale.set(1.35, 0.85, 0.12); bl.position.x = sd * 1.65; bl.rotation.x = sd * 0.5; aare.add(bl); }
    saml(aare);
    const va = new THREE.Vector3(), vb = new THREE.Vector3(), vg = new THREE.Vector3(), vw = new THREE.Vector3();
    function grib(f, i, p) { const sh = f.arms[i], phi = -f.elbows[i].rotation.x, A = 0.3, B = 0.3; vb.set(0, -A - B * Math.cos(phi), B * Math.sin(phi)).normalize(); sh.quaternion.setFromUnitVectors(vb, va.copy(p).sub(sh.position).normalize()); }
    // skum: kølvand og sprøjt
    const NS = 60, sp = new Float32Array(NS * 3), sl = new Float32Array(NS), sv = new Float32Array(NS * 3);
    for (let i = 0; i < NS; i++) sp[i * 3 + 1] = -99;
    const sG = new THREE.BufferGeometry(); sG.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const skum = new THREE.Points(sG, new THREE.PointsMaterial({ color: '#ffffff', size: 0.22, map: TX.glow, transparent: true, opacity: 0.85, depthWrite: false })); skum.frustumCulled = false; gruppe.add(skum);
    let ni = 0; const skumUd = (x, y, z, vx, vy, vz, liv) => { sp.set([x, y, z], ni * 3); sv.set([vx, vy, vz], ni * 3); sl[ni] = liv; ni = (ni + 1) % NS; };
    const spd = 1.2 + (ki * 7 % 10) * 0.07, sideB = 3.2 + (ki % 3) * 1.5, afstB = 22 + ki * 13;
    let hilst = false, s = 8 + (L - 16) * ki / 10, ret = ki % 2 ? 1 : -1, vend = 0, faseP = 0, vinkT = 9, varNaer = false, sidsteDyp = 0, kurs = 0;
    // As soon as Ida comes near Højbro he is put on the canal a few strokes from the bridge, so he paddles in under it in front of her
    const BRO = [-12.3, -166.7]; let sBro = 0, bm = 1e9, kom = false;
    for (let i = 0; i <= 200; i++) { const q = kurve.getPointAt(i / 200); const d_ = Math.hypot(q.x - BRO[0], q.z - BRO[1]); if (d_ < bm) { bm = d_; sBro = i / 200 * L; } }
    const nærBro = p => Math.hypot(p.x - BRO[0], p.z - BRO[1]);
    const e = { navn: 'kajak', x: 0, z: 0, g, t: 0, kurve, L, sæt: v => { s = v; }, afst: p => {
      const dB = nærBro(p);
      if (dB < 65) { if (!kom) { kom = true; const q = kurve.getPointAt(s / L); if (Math.hypot(q.x - BRO[0], q.z - BRO[1]) > 40) { vend = 0; if (sBro - afstB >= 8) { s = sBro - afstB; ret = 1; } else { s = Math.min(L - 8, sBro + afstB); ret = -1; } } } }
      else if (dB > 120) kom = false;
      const q = kurve.getPointAt(s / L, v3); return Math.hypot(p.x - q.x, p.z - q.z); }, upd: null };   // he only paddles on while Ida is within sight
    e.upd = (t, dt, pos) => {
      // frem og tilbage ad kanalen; for enden vender han langsomt rundt
      if (vend > 0) { vend -= dt; if (vend <= 0) ret = -ret; }
      else { s += ret * spd * dt; if (s > L - 8 || s < 8) { s = Math.max(8, Math.min(L - 8, s)); vend = 3.5; } }
      const u = s / L, p = kurve.getPointAt(u), tg = kurve.getTangentAt(u), sideX = -tg.z, sideZ = tg.x;
      const side = sideB * ret * (vend > 0 ? 1 - 2 * sm(1 - vend / 3.5) : 1);   // keeps to the right of the big boats' line; crosses over while he turns
      g.position.set(p.x + sideX * side, WL, p.z + sideZ * side);
      const maal = Math.atan2(tg.x * ret, tg.z * ret) + (vend > 0 ? (1 - vend / 3.5) * Math.PI : 0);
      kurs += Math.atan2(Math.sin(maal - kurs), Math.cos(maal - kurs)) * Math.min(1, dt * 2); kajak.rotation.y = kurs;
      // Ida close by: he stops paddling and waves for a few seconds, once per pass
      const dI = Math.hypot(pos.x - g.position.x, pos.z - g.position.z), naer = dI < 12;
      if (naer && !varNaer) { vinkT = 0; if (!hilst) { hilst = true; if (!gruppe.userData.kajakHilst) { gruppe.userData.kajakHilst = true; H.toast?.('Nissen i kajakken: Glædelig jul fra kanalen!'); } } } varNaer = naer; vinkT += dt;
      const vinker = vinkT < 3;
      faseP += dt * (vinker || vend > 0 ? 1.2 : 4.0);
      const roll = vinker ? 0.05 : Math.sin(faseP) * 0.55, yaw = vinker ? 0 : Math.cos(faseP) * 0.3;
      kajak.rotation.z = Math.sin(faseP) * 0.05 + Math.sin(t * 1.3) * 0.02; kajak.position.y = Math.sin(t * 1.7) * 0.03;
      aare.position.set(0, 1.08, 0.36); aare.rotation.set(0, yaw, roll);
      // the hands hold the shaft a little inside the blades
      for (const [i, sd] of [[0, -1], [1, 1]]) {
        if (vinker && i === 1) { const w = Math.sin(vinkT * 9); grib(nisse, 1, vg.set(0.45, 1.85 + w * 0.04, 0.12 + w * 0.06)); continue; }
        vg.set(sd * 0.36, 0, 0).applyEuler(aare.rotation).add(aare.position); grib(nisse, i, vg);
      }
      nisse.head.rotation.set(-0.08, vinker ? Math.max(-0.9, Math.min(0.9, Math.atan2(pos.x - g.position.x, pos.z - g.position.z) - kurs)) : Math.sin(t * 0.5) * 0.25, 0);
      // a splash where the blade dips, and the wake behind the stern
      const dyp = roll > 0.42 ? 1 : roll < -0.42 ? -1 : 0;
      if (dyp && dyp !== sidsteDyp && !vinker && vend <= 0) {
        aare.updateMatrixWorld(true); vw.set(-dyp * 1.65, 0, 0).applyMatrix4(aare.matrixWorld);
        for (let k = 0; k < 6; k++) skumUd(vw.x, WL + 0.05, vw.z, (Math.random() - 0.5) * 0.8, 0.8 + Math.random() * 0.6, (Math.random() - 0.5) * 0.8, 0.7);
        if (H.sus && dI < 25) H.sus(0.28, 0.02 * Math.max(0, 1 - dI / 25) ** 1.5, 900, 0.8, 600);
      }
      sidsteDyp = dyp;
      if (Math.random() < dt * 14 && vend <= 0) { const bx = g.position.x - Math.sin(kurs) * 1.8, bz = g.position.z - Math.cos(kurs) * 1.8; skumUd(bx + (Math.random() - 0.5) * 0.4, WL + 0.02, bz + (Math.random() - 0.5) * 0.4, -Math.cos(kurs) * (Math.random() - 0.5) * 0.3, 0, Math.sin(kurs) * (Math.random() - 0.5) * 0.3, 2.2); }
      for (let i = 0; i < NS; i++) { if (sl[i] <= 0) { sp[i * 3 + 1] = -99; continue; } sl[i] -= dt; sp[i * 3] += sv[i * 3] * dt; sp[i * 3 + 2] += sv[i * 3 + 2] * dt; if (sv[i * 3 + 1]) { sv[i * 3 + 1] -= 4 * dt; sp[i * 3 + 1] = Math.max(WL + 0.02, sp[i * 3 + 1] + sv[i * 3 + 1] * dt); } }
      sG.attributes.position.needsUpdate = true; skum.visible = true;
      lysG.material.opacity = 0.7 + Math.sin(t * 6) * 0.08;
    };
    g.visible = false; EP.push(e);
  }

  // ---------------------------------------------------------------- 7. Cyklister i Tøjhusgade
  // Den lange, lige gade fra porten ved Rigsdagsgården mod broen over Frederiksholms Kanal. Nogle cyklister kører frem
  // og tilbage i højre side af vejen, hver i sin jakke og hue. En har lygte på, en har et juletræ på bagagebæreren, en
  // har pakker. De kommer ind gennem porten i den ene ende eller over broen i den anden, og når de er kørt ud af
  // gaden, venter de lidt og kommer tilbage den anden vej. Står Ida i vejen, svinger de udenom eller bremser og venter.
  // Ida kan ikke støde ind i dem (ingen kollision), og de kører aldrig igennem hende.
  {
    const A = [-3, 114], B = [-134, 198];                 // gadens midterlinje (OpenStreetMap: Tøjhusgade)
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L;
    const hx = -uz, hz = ux;                              // højre side, når man kører fra A mod B
    const S0 = -16, S1 = L + 46, BANE = 2.5;              // fra lige inden for porten til over broen; 2,5 m fra midten
    const hojde = []; for (let s = S0 - 2; s <= S1 + 2; s++) hojde.push(groundAt(A[0] + ux * s, A[1] + uz * s, 1.5));
    const hAt = s => { const k = Math.max(0, Math.min(hojde.length - 1.001, s - S0 + 2)), i = Math.floor(k); return lerp(hojde[i], hojde[i + 1], k - i); };
    const g = new THREE.Group(); gruppe.add(g);
    const renMat = c => { const m = tm(c).clone(); m.onBeforeCompile = () => {}; m.userData.sne = true; return m; };   // cykler uden sne på
    const CM = { daek: renMat('#26282c'), sort: renMat('#1d1e22'), staal: renMat('#a9adb3'), lygte: renMat('#f2ecd0') };
    const FARVE_M = renMat('#ffffff'); FARVE_M.vertexColors = true;
    function samlFarver(grp) {   // hele stellet med bagagen bliver ét mesh med farverne i hjørnerne: ét kald at tegne pr. cykel
      grp.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(grp.matrixWorld).invert(), dele = [];
      grp.traverse(m => { if (m.isMesh) dele.push(m); });
      const geos = dele.map(m => { const g2 = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g2.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)); if (g2.attributes.color) return g2;   // allerede samlet (et stel)
        const c = m.material.color, n = g2.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3); g2.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g2; });
      for (const m of dele) m.parent.remove(m);
      let n = 0; for (const d of geos) n += d.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let i = 0;
      for (const d of geos) { pos.set(d.attributes.position.array, i * 3); nor.set(d.attributes.normal.array, i * 3); col.set(d.attributes.color.array, i * 3); i += d.attributes.position.count; d.dispose(); }
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); bg.setAttribute('color', new THREE.BufferAttribute(col, 3)); bg.computeBoundingSphere();
      for (const c of [...grp.children]) grp.remove(c);
      const mm = new THREE.Mesh(bg, FARVE_M); mm.castShadow = skygge; grp.add(mm);
    }
    const Y = new THREE.Vector3(0, 1, 0), va = new THREE.Vector3(), vb = new THREE.Vector3();
    const ror = (mat, parent, a, b, r) => {   // et rør fra a til b ([x, y, z])
      va.set(...a); vb.set(...b); const l = va.distanceTo(vb), m = new THREE.Mesh(G.cyl, mat);
      m.position.copy(va).add(vb).multiplyScalar(0.5); m.scale.set(r, l, r); m.quaternion.setFromUnitVectors(Y, vb.sub(va).normalize());
      m.castShadow = skygge; parent.add(m); return m;
    };
    const R_ = 0.33, AKSEL = 0.355, BB = [0.3, -0.04], KRANK = 0.16;   // hjulradius, akselhøjde, krankboks (y, z), krank
    const hjulGeo = new THREE.TorusGeometry(R_, 0.028, 5, lav ? 14 : 18), egerGeo = new THREE.BoxGeometry(0.012, R_ * 2, 0.012);
    function cykel(farve, o = {}) {
      const c = new THREE.Group(), ramme = new THREE.Group(); c.add(ramme);
      const F = renMat(farve), P = (y, z, x = 0) => [x, y, z];
      const bag = P(AKSEL, -0.52), for_ = P(AKSEL, 0.52), bb = P(BB[0], BB[1]), sadelR = P(0.8, -0.2), hovedT = P(0.82, 0.36), hovedB = P(0.6, 0.41);
      ror(F, ramme, bb, sadelR, 0.02); ror(F, ramme, bb, hovedB, 0.022); ror(F, ramme, hovedB, hovedT, 0.024);
      if (o.dame) ror(F, ramme, P(0.42, -0.02), P(0.7, 0.38), 0.018); else ror(F, ramme, P(0.76, -0.19), P(0.78, 0.37), 0.019);
      for (const s of [-1, 1]) { ror(F, ramme, P(BB[0], BB[1], s * 0.03), P(AKSEL, -0.52, s * 0.06), 0.013); ror(F, ramme, P(0.78, -0.2, s * 0.02), P(AKSEL, -0.52, s * 0.06), 0.012); ror(F, ramme, P(0.6, 0.41, s * 0.03), P(AKSEL, 0.52, s * 0.05), 0.014); }
      ror(CM.staal, ramme, P(0.8, -0.2), P(0.88, -0.215), 0.014);                               // sadelpind
      stk(G.kasse, CM.sort, ramme, 0, 0.9, -0.22, 0.11, 0.05, 0.24);                            // sadlen
      ror(CM.staal, ramme, hovedT, P(1.02, 0.29), 0.014);                                        // frempind
      ror(CM.staal, ramme, P(1.03, 0.28, -0.27), P(1.03, 0.28, 0.27), 0.012);                    // styret
      for (const s of [-1, 1]) ror(CM.sort, ramme, P(1.03, 0.28, s * 0.2), P(1.03, 0.28, s * 0.3), 0.02);   // håndtag
      // bagagebærer og skærme
      stk(G.kasse, CM.staal, ramme, 0, 0.72, -0.5, 0.13, 0.015, 0.36);
      for (const s of [-1, 1]) ror(CM.staal, ramme, P(0.72, -0.66, s * 0.06), P(AKSEL, -0.52, s * 0.06), 0.008);
      for (const [z0, y0] of [[-0.52, AKSEL], [0.52, AKSEL]]) { const sk = new THREE.Mesh(new THREE.TorusGeometry(R_ + 0.05, 0.03, 3, 8, Math.PI * 0.75), F); sk.position.set(0, y0, z0); sk.rotation.y = Math.PI / 2; sk.rotation.z = z0 < 0 ? Math.PI * 0.2 : Math.PI * 0.05; sk.scale.z = 0.7; ramme.add(sk); }
      if (o.lygte) { stk(G.cyl, CM.lygte, ramme, 0, 0.83, 0.43, 0.04, 0.07, 0.04).rotation.x = Math.PI / 2; }
      if (o.kurv) { stk(G.kasse, renMat('#8a5a33'), ramme, 0, 0.82, 0.56, 0.32, 0.2, 0.26); }
      if (o.trae) {   // et lille juletræ på tværs af bagagebæreren, toppen bagud, med en rød snor om
        const t = new THREE.Group(); t.position.set(0, 0.86, -0.4); ramme.add(t);
        const gr = renMat('#1f5a37');
        for (let i = 0; i < 3; i++) { const k = new THREE.Mesh(G.kegle, gr); k.position.set(0, 0, -0.12 - i * 0.22); k.rotation.x = -Math.PI / 2; k.scale.set(0.2 - i * 0.04, 0.42, 0.2 - i * 0.04); k.castShadow = skygge; t.add(k); }
        ror(renMat('#4a3323'), t, [0, 0, 0.2], [0, 0, -0.05], 0.03);
        const snor = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.012, 4, 10), renMat('#b3262a')); snor.position.set(0, -0.02, -0.1); t.add(snor);
      }
      if (o.pakker) {
        stk(G.kasse, renMat('#b3262a'), ramme, 0, 0.82, -0.47, 0.26, 0.18, 0.3);
        stk(G.kasse, renMat('#2f6a45'), ramme, 0.02, 0.97, -0.5, 0.18, 0.13, 0.2).rotation.y = 0.3;
        const baand = renMat('#e8c25a'); stk(G.kasse, baand, ramme, 0, 0.82, -0.47, 0.27, 0.19, 0.03); stk(G.kasse, baand, ramme, 0, 0.82, -0.47, 0.03, 0.19, 0.31);
      }
      samlFarver(ramme);
      // hjulene (dæk og to eger, et mesh pr. hjul) og pedalerne drejer
      const hjul = [-0.52, 0.52].map(z0 => {
        const h = new THREE.Group(); h.position.set(0, AKSEL, z0); c.add(h);
        const d = new THREE.Mesh(hjulGeo, CM.daek); d.rotation.y = Math.PI / 2; h.add(d);
        for (const a of [0, Math.PI / 2]) { const e = new THREE.Mesh(egerGeo, CM.daek); e.rotation.x = a; h.add(e); }
        saml(h); h.children.forEach(m => { m.castShadow = skygge; }); return h;
      });
      const krank = new THREE.Group(); krank.position.set(0, BB[0], BB[1]); c.add(krank);
      for (const s of [-1, 1]) {
        stk(G.kasse, CM.sort, krank, s * 0.09, s * KRANK / 2, 0, 0.02, KRANK, 0.025);
        stk(G.kasse, CM.sort, krank, s * 0.13, s * KRANK, 0, 0.09, 0.02, 0.06);
      }
      stk(G.cyl, CM.sort, krank, 0.06, 0, 0, 0.09, 0.012, 0.09).rotation.z = Math.PI / 2;   // klingen
      saml(krank);
      let glod = null;
      if (o.lygte) { glod = new THREE.Sprite(glodMat('#fff1b8', 0.85)); glod.position.set(0, 0.83, 0.52); glod.scale.setScalar(0.55); c.add(glod); }
      return { c, hjul, krank, glod };
    }
    // rytteren: hofterne lige over sadlen, lænet lidt frem, hænderne på styret
    const LAEN = 0.3, HOFTE = [0.92, -0.22], STYR = [1.03, 0.27];
    const rodY = HOFTE[0] - 0.86 * Math.cos(LAEN), rodZ = HOFTE[1] - 0.86 * Math.sin(LAEN);
    const skulder = [rodY + 1.53 * Math.cos(LAEN), rodZ + 1.53 * Math.sin(LAEN)];
    const ARM = -Math.atan2(STYR[1] - skulder[1], skulder[0] - STYR[0]) - LAEN;
    function rytter(o) {
      const f = demonstrant(Object.assign({ gang: true }, o, { grupper: f2 => [f2.g, f2.head, ...f2.hips, ...f2.legs.map(l => l.knee)], boej: [0.08, 0.08],   // armene står stille og bages ind i kroppen (færre ting at tegne)
        foer2: f2 => { f2.g.rotation.x = LAEN; for (const [k, a] of f2.arms.entries()) { a.rotation.x = ARM; a.rotation.z = (k ? 1 : -1) * 0.03; } for (const l of f2.legs) l.hip.rotation.z = 0; } }));
      f.root.position.set(0, rodY, rodZ); return f;
    }
    // benene følger pedalerne: to led (lår og skinneben, 0,42 m hver)
    const L1 = 0.42, L2 = 0.43, cl = Math.cos(LAEN), sl = Math.sin(LAEN);
    function ben(leg, phi) {
      const py = BB[0] + Math.cos(phi) * KRANK - rodY, pz = BB[1] + Math.sin(phi) * KRANK - rodZ;   // pedalen i forhold til figurens fødder
      let dy = py * cl + pz * sl - 0.86, dz = -py * sl + pz * cl;                                    // ind i den lænede krop, fra hoften
      let D = Math.hypot(dy, dz); const Dm = L1 + L2 - 0.01; if (D > Dm) { dy *= Dm / D; dz *= Dm / D; D = Dm; }
      const a = Math.atan2(-dz, -dy), b = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D))));
      const th = a - b, ky = -L1 * Math.cos(th), kz = -L1 * Math.sin(th);
      leg.hip.rotation.x = th; leg.knee.rotation.x = Math.atan2(-(dz - kz), -(dy - ky)) - th;
    }
    const FOLK = [
      { cyk: ['#2f5fa8', { lygte: true }], o: { coat: '#2f5f3a', trousers: '#2b2f36', skin: '#e9bd99', hair: '#3b2a20', hairStyle: 'kort', dyneaerme: true, hue: [strikhue('#b3262a', '#b3262a', '#f4f1ea', '#f4f1ea')], ansigt: [skaeg('#3b2a20', false)], toej: [dyne('#2f5f3a', [0.95, 1.08, 1.21, 1.34]), lynlaas('#1e3a24', 0.9, 1.6, 0.024), halstoerklaede('#e0a63a', '#2f5f3a')], vanter: ['#2b2f36'], stoevle: ['#2a1d14'] }, v: 4.2, s: 40, dir: 1 },
      { cyk: ['#e6dcc4', { dame: true, trae: true }], o: { coat: '#b3262a', trousers: '#24303a', skin: '#f4d2b8', hair: '#a8794c', kvinde: true, long: true, hairStyle: 'lang', hue: [oerevarmere('#eef0ee')], toej: [knapper('#e8dcc6', [0.9, 1.05, 1.2, 1.35]), baelte('#6a1a1e', '#d9b25a', 1.1), halstoerklaede('#eef0ee', '#b3262a')], vanter: ['#eef0ee', '#b3262a'], stoevle: ['#1f1b1a', '#e8dcc6'] }, v: 3.4, s: 125, dir: -1 },
      { cyk: ['#24221f', { pakker: true }], o: { coat: '#4a5a6a', trousers: '#2d3340', skin: '#f0c9ab', hair: '#8c8c88', hairStyle: 'skaldet', hue: [strikhue('#2f5fa8', '#2f5fa8', '#eef0ee', '#eef0ee')], ansigt: [briller('#5a4a3a'), skaeg('#bdbab4')], toej: [haette('#4a5a6a', '#cbb89a'), lynlaas('#2d3a46', 0.9, 1.6), halstoerklaede('#b3262a', '#eef0ee')], vanter: ['#8a5a33'], stoevle: ['#2a1d14'] }, v: 3.8, s: 95, dir: 1 },
      { cyk: ['#8a2a2e', { dame: true, kurv: true }], o: { coat: '#7d4f8a', trousers: '#2b2a30', skin: '#7d4f36', hair: '#1f1a18', kvinde: true, hairStyle: 'knold', dyneaerme: true, hue: [strikhue('#eef0ee', '#eef0ee', '#7d4f8a')], toej: [dyne('#7d4f8a', [0.95, 1.08, 1.21, 1.34]), lynlaas('#4a2a54', 0.9, 1.58, 0.024), halstoerklaede('#e0a63a', '#7d4f8a')], vanter: ['#e0a63a'], stoevle: ['#3a2a20', '#efe4cf'] }, v: 4.6, s: 15, dir: -1 },
    ].slice(0, lav ? 3 : 4);
    const CY = FOLK.map(F_ => {
      const b = cykel(...F_.cyk), f = rytter(F_.o); b.c.add(f.root); g.add(b.c);
      return Object.assign(b, { f, s: F_.s, dir: F_.dir, v0: F_.v, v: F_.v, off: 0, pause: 0, phi: Math.random() * 6, rot: 0 });
    });
    // tre parkerede cykler op ad husmuren i højre side (set fra porten), bagt sammen til ét mesh
    const parkeret = new THREE.Group(); g.add(parkeret);
    for (const [s, farve, o] of [[21.5, '#3e7d4a', { kurv: true }], [22.7, '#6f7780', {}], [88, '#2f5fa8', { dame: true }]]) {
      const b = cykel(farve, o), p = b.c, x = A[0] + ux * s + hx * 6.4, z = A[1] + uz * s + hz * 6.4;
      p.position.set(x, groundAt(x, z, 1.5), z); p.rotation.set(0, Math.atan2(ux, uz) + (s > 50 ? Math.PI : 0), s > 50 ? -0.1 : 0.1, 'YXZ');
      b.hjul.forEach(h => { h.rotation.x = s; }); parkeret.add(p);
    }
    samlFarver(parkeret); parkeret.children.forEach(m => { m.receiveShadow = true; });
    // afstand fra Ida til gaden (vist og animeret kun, når hun er tæt på)
    const afst = (x, z) => { const s = Math.max(S0, Math.min(S1, (x - A[0]) * ux + (z - A[1]) * uz)); return Math.hypot(x - A[0] - ux * s, z - A[1] - uz * s); };
    const e = { x: A[0], z: A[1], g, t: 0, afst: p => afst(p.x, p.z) };
    e.upd = (t, dt, pos) => {
      for (const c of CY) {
        if (c.pause > 0) {   // ude af gaden: vent lidt og kom så tilbage den anden vej
          c.c.visible = false; c.pause -= dt;
          if (c.pause <= 0) { c.dir = -c.dir; c.s = c.dir > 0 ? S0 : S1; c.v = c.v0 = 3.3 + Math.random() * 1.4; c.off = 0; }
          continue;
        }
        const fx = ux * c.dir, fz = uz * c.dir, rx = hx * c.dir, rz = hz * c.dir;   // frem og højre for cyklisten
        const lx = A[0] + ux * c.s + rx * BANE, lz = A[1] + uz * c.s + rz * BANE;      // midt i højre vejbane
        // hvor står Ida i forhold til cyklisten?
        const ia = (pos.x - lx) * fx + (pos.z - lz) * fz, il = (pos.x - lx) * rx + (pos.z - lz) * rz;
        let offM = 0, vM = c.v0;
        if (ia > -0.6 && ia < 9 && Math.abs(il - c.off) < 1.3) {
          const mod = CY.some(o => o !== c && o.pause <= 0 && o.dir !== c.dir && Math.abs((o.s - c.s) * c.dir - 6) < 10);   // modkørende tæt på
          const venstre = il - 1.35, hoejre = il + 1.35;
          if (venstre >= (mod ? -1.2 : -3.4)) offM = venstre; else if (hoejre <= 1.2) offM = hoejre;
          else vM = Math.max(0, (ia - 3.2) * 1.5);   // ingen plads: brems og vent lidt foran hende
          if (ia < 4 && Math.abs(il - c.off) < 0.95) vM = Math.min(vM, Math.max(0, (ia - 1.6) * 1.2));   // for tæt på: brems
        } else if (ia > -0.6 && ia < 4.5 && Math.abs(il - c.off) < 0.95) vM = Math.max(0, (ia - 1.6) * 1.2);
        for (const o of CY) if (o !== c && o.pause <= 0 && o.dir === c.dir) { const gap = (o.s - c.s) * c.dir; if (gap > 0 && gap < 3.5) vM = Math.min(vM, o.v * (gap < 2.2 ? 0.5 : 1)); }   // ikke ind i den foran
        c.v += Math.max(-5 * dt, Math.min(1.6 * dt, vM - c.v)); if (c.v < 0.02) c.v = 0;
        const ds = c.v * dt, doff = Math.max(-0.45 * ds, Math.min(0.45 * ds, offM - c.off)); c.off += doff;   // svinger kun, mens den ruller
        c.s += c.v * dt * c.dir;
        if (c.s > S1 || c.s < S0) { c.pause = 2 + Math.random() * 7; c.c.visible = false; continue; }
        // placering, retning, hældning på broen og en lille krængning i svinget
        const x = A[0] + ux * c.s + rx * (BANE + c.off), z = A[1] + uz * c.s + rz * (BANE + c.off);
        const h = hAt(c.s), fald = (hAt(c.s + c.dir * 0.5) - hAt(c.s - c.dir * 0.5));
        c.c.position.set(x, h, z);
        c.c.rotation.set(-Math.atan(fald), Math.atan2(fx, fz) - (ds > 1e-4 ? Math.atan(doff / ds) : 0), 0, 'YXZ');
        const kant = Math.min(c.s - S0, S1 - c.s);   // de vokser frem bag porten og over broen
        c.c.scale.setScalar(sm(kant / 3)); c.c.visible = Math.hypot(pos.x - x, pos.z - z) < (lav ? 90 : 130);
        if (!c.c.visible) continue;
        const stop = 1 - Math.min(1, c.v / 0.6);
        c.c.rotation.z = stop * 0.1;    // står stille: cyklen hælder lidt, og hun sætter foden i jorden
        for (const hj of c.hjul) hj.rotation.x += c.v * dt / R_;
        c.phi += c.v * dt / R_ / 2.4; c.krank.rotation.x = c.phi;
        ben(c.f.legs[0], c.phi + Math.PI); ben(c.f.legs[1], c.phi);
        if (stop > 0.5) { c.f.legs[0].hip.rotation.x = lerp(c.f.legs[0].hip.rotation.x, -0.2, stop); c.f.legs[0].knee.rotation.x = lerp(c.f.legs[0].knee.rotation.x, 0.15, stop); }
        c.f.g.rotation.z = Math.sin(c.phi) * 0.03 * (1 - stop);
        if (c.glod) c.glod.material.opacity = 0.75 + Math.sin(t * 9 + c.s) * 0.05;
      }
    };
    e.cy = CY; g.visible = false; EP.push(e);
  }

  // ---------------------------------------------------------------- 8. H.C. Andersen i Bibliotekshaven
  // En høj, tynd herre i lang sort frakke, lys vest, sort halsklud og høj hat går langsomt rundt om bassinet på grusstien
  // med sin stok. Han har en rød blomst i knaphullet og grå handsker. En gang imellem står han lidt og kigger på
  // springvandet. Når Ida kommer tæt på, vender han sig mod hende, løfter hatten med en lille bukken, sætter den på igen
  // og går videre. Højst én gang hver gang han går forbi hende.
  // Ydelse: han er ti bagte dele (krop, hoved, hat, to arme, en underarm og fire bendele), og han tegnes kun, når Ida er
  // tæt på og udenfor.
  if (H.GARDEN) {
    const GD = H.GARDEN, S = 1.06, K = 1.17;               // overall size and how much longer his legs are
    const LEG = 0.84 * (K - 1);                             // the extra leg length (in his own measure)
    const HC = { coat: '#2b2c35', lapel: '#41434f', trousers: '#6d6862', vest: '#dccb9f', vestK: '#a88c52', shirt: '#f4f1ea', cravat: '#1b1a1f',
      hat: '#1f1e24', band: '#46404a', skin: '#efc9a8', hair: '#7a5434', glove: '#cfc8ba', cane: '#4a3323', knob: '#d9b25a', rose: '#c0262d', leaf: '#2f6b3a', button: '#17171b' };
    // the path: a loop round the pond on the gravel, in the garden's own frame, well clear of the pond, the statue and the benches
    const LOOP = [[0, -15], [9.6, -13.6], [14.9, -8.4], [15.8, 0], [14.9, 8.6], [10.4, 14.4], [0, 15.6], [-10.4, 14.6], [-15.2, 9.2], [-15.8, 0], [-14.9, -8.6], [-9.6, -13.8]];
    const kurve = new THREE.CatmullRomCurve3(LOOP.map(([x, z]) => { const p = GD.at(x, z); return new THREE.Vector3(p[0], 0, p[1]); }), true, 'centripetal');
    const NS = 480, sti = kurve.getSpacedPoints(NS), LEN = kurve.getLength();
    for (const p of sti) p.y = groundAt(p.x, p.z, 0.3);
    const paaSti = (s, ud) => {   // position and heading at arc length s
      const k = (((s / LEN) % 1) + 1) % 1 * NS, i = Math.floor(k), a = sti[i], b = sti[(i + 1) % NS], f = k - i;
      ud.set(lerp(a.x, b.x, f), lerp(a.y, b.y, f), lerp(a.z, b.z, f)); return Math.atan2(b.x - a.x, b.z - a.z);
    };
    const KIG = LEN * 0.6;   // where he stops for a while and looks at the fountain
    const springvand = GD.at(0, 0);

    // shapes on the body: a curved patch round the body's axis with radius R(y), from angle a0(y) to a1(y) (0 is straight ahead)
    function flade(y0, y1, R, a0, a1, ny = 8, na = 10) {
      const pos = [], idx = [];
      for (let i = 0; i <= ny; i++) { const y = lerp(y0, y1, i / ny), r = R(y); for (let j = 0; j <= na; j++) { const a = lerp(a0(y), a1(y), j / na); pos.push(r * Math.sin(a), y, r * ZF * Math.cos(a)); } }
      for (let i = 0; i < ny; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + 1, c = a + na + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return geo;
    }
    const kurveR = pts => y => {   // a radius that follows [radius, height] points, top down
      for (let i = 1; i < pts.length; i++) if (y >= pts[i][1]) { const [r0, y0] = pts[i - 1], [r1, y1] = pts[i]; return lerp(r1, r0, (y - y1) / (y0 - y1)); }
      return pts[pts.length - 1][0];
    };
    const nuance = (c, dl) => '#' + new THREE.Color(c).offsetHSL(0, 0, dl).getHexString();
    const drejet = (pts, seg) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
    // bakes the matrix fn(mesh) (in the frame of rod) into the parts under rod, except those under the groups in stop
    const _inv = new THREE.Matrix4();
    function form(rod, fn, stop = new Set()) {
      rod.updateMatrixWorld(true); _inv.copy(rod.matrixWorld).invert();
      const ud = [];
      rod.traverse(x => { if (!x.isMesh || !x.userData.fig || x.userData.fast) return; for (let p = x.parent; p && p !== rod; p = p.parent) if (stop.has(p)) return; ud.push(x); });
      for (const x of ud) {
        const geo = x.geometry.clone(); geo.applyMatrix4(fn(x).multiply(new THREE.Matrix4().multiplyMatrices(_inv, x.matrixWorld)));
        x.geometry.dispose(); x.geometry = geo; x.parent.remove(x); rod.add(x); x.position.set(0, 0, 0); x.rotation.set(0, 0, 0); x.scale.set(1, 1, 1);
      }
    }
    const skal = (sx, sy, sz) => () => new THREE.Matrix4().makeScale(sx, sy, sz);

    // the left hand holds the cane: it touches the ground just in front of him when the arm swings forward
    const ARM_FREM = -0.22, ALBUE_V = 0.42, STOK_HAELD = 0.12;
    let hat = null, P_ = null;
    const f = menneske({
      coat: HC.coat, trousers: HC.trousers, skin: HC.skin, hair: HC.hair, hairStyle: 'kort', shoes: '#141316', ingenKrave: true,
      scale: S, skygge, detalje: GFX.lav ? 'lav' : undefined,
      extra: (g, head, part, m, foran) => {
        P_ = { part, m };
        const krop = y => foran(y) / ZF;
        // the waistcoat in the opening of the coat, the shirt above it and the coat's lapels on both sides
        const vV = y => 0.03 + (y - 1.1) / 0.43 * 0.52, lapB = y => 0.07 + (y - 1.1) / 0.43 * 0.3, sk = y => Math.max(0, (y - 1.37) / 0.17 * 0.34);
        part(flade(1.1, 1.53, y => krop(y) + 0.004, y => -vV(y), y => vV(y)), m(HC.vest), g, 0, 0, 0, 0);
        part(flade(1.37, 1.545, y => krop(y) + 0.008, y => -sk(y), y => sk(y), 5, 6), m(HC.shirt), g, 0, 0, 0, 0);
        for (const s of [-1, 1]) {
          part(flade(1.08, 1.54, y => krop(y) + 0.013, s < 0 ? (y => -vV(y) - lapB(y)) : vV, s < 0 ? (y => -vV(y)) : (y => vV(y) + lapB(y)), 8, 5), m(HC.lapel), g, 0, 0, 0, 0);
        }
        for (const y of [1.17, 1.25, 1.33]) part(SG(0.011, 8, 6), m(HC.vestK), g, 0, y, krop(y) * ZF + 0.01, 0);   // waistcoat buttons
        for (const s of [-1, 1]) { const a = s * 0.1; part(SG(0.016, 8, 6), m(HC.button), g, krop(1.08) * Math.sin(a), 1.08, krop(1.08) * ZF * Math.cos(a) + 0.012, 0); }
        // the watch chain across the waistcoat
        part(streg([0, 1.25, krop(1.25) * ZF + 0.012], [0.07, 1.215, krop(1.215) * ZF - 0.006], 0.004, 4), m(HC.knob), g, 0, 0, 0, 0);
        // the long skirt of the frock coat, open at the front so the legs can move
        const skoedR = kurveR([[0.198, 1.07], [0.212, 0.95], [0.226, 0.84], [0.242, 0.66], [0.258, 0.47], [0.262, 0.43]]);
        const aab = y => lerp(0.92, 0.16, Math.max(0, Math.min(1, (y - 0.43) / 0.64)));
        part(flade(0.43, 1.07, skoedR, aab, y => Math.PI * 2 - aab(y), 10, lav ? 16 : 24), m(HC.coat), g);
        for (const s of [-1, 1]) part(SG(0.014, 8, 6), m(HC.button), g, s * 0.06, 1.06, -0.19, 0);   // two buttons at the back of the waist
        // the neck, the black neckcloth with a bow and the white collar points of the shirt
        part(new THREE.CylinderGeometry(0.05, 0.053, 0.13, 12), m(HC.skin), g, 0, 1.69, 0, 0);
        ring(part, m, HC.cravat, g, 0.062, 0.03, 1.615, 0.95, 6, 20, 1);
        ring(part, m, HC.cravat, g, 0.058, 0.026, 1.655, 0.95, 6, 20, 1);
        part(SG(0.022, 10, 8), m(HC.cravat), g, 0, 1.6, 0.085).scale.set(1, 0.8, 0.7);
        for (const s of [-1, 1]) {
          const v = part(SG(0.036, 10, 8), m(HC.cravat), g, s * 0.036, 1.6, 0.078); v.scale.set(1, 0.55, 0.4); v.rotation.z = s * 0.25;
          const sn = part(new THREE.BoxGeometry(0.018, 0.075, 0.006), m(HC.cravat), g, s * 0.018, 1.545, 0.08); sn.rotation.set(-0.15, 0, s * 0.18);   // the ends hang down
          const k = part(new THREE.BoxGeometry(0.045, 0.075, 0.01), m(HC.shirt), g, s * 0.066, 1.672, 0.07); k.rotation.set(-0.3, s * 0.5, s * 0.5);   // the high collar points by the chin
        }
        // the coat's collar, rolled round the back of the neck
        { const c = part(TG(0.1, 0.03, 6, 16, Math.PI * 1.25), m(HC.lapel), g, 0, 1.6, -0.005); c.rotation.set(Math.PI / 2 - 0.35, 0, Math.PI * 0.125 + Math.PI); c.scale.set(1, 0.9, 1.3); }
        // a red flower in the buttonhole of the left lapel, with two leaves
        { const y = 1.43, a = vV(y) + lapB(y) * 0.5, r = krop(y) + 0.03, x = r * Math.sin(a), z = r * ZF * Math.cos(a);
          for (let i = 0; i < 5; i++) { const b = i * 1.26; part(SG(0.016, 8, 6), m(HC.rose), g, x + Math.cos(b) * 0.012, y + Math.sin(b) * 0.012, z + 0.004, 0); }
          part(SG(0.014, 8, 6), m('#8e1a20'), g, x, y, z + 0.014, 0);
          for (const s of [-1, 1]) { const l = part(SG(0.018, 6, 4), m(HC.leaf), g, x + s * 0.017, y - 0.02, z - 0.004, 0); l.scale.set(0.5, 1, 0.3); l.rotation.z = s * 0.7; } }
        // the face: a long chin and the big nose
        part(SG(0.072, 14, 10), m(HC.skin), head, 0, -0.118, 0.052).scale.set(0.82, 0.85, 0.8);
        { const n = part(SG(0.03, 14, 10), m(nuance(HC.skin, -0.03)), head, 0, -0.018, 0.15); n.scale.set(0.72, 1.35, 1.25); n.rotation.x = -0.55; }   // one smooth, long nose
        for (const s of [-1, 1]) part(SG(0.009, 8, 6), m(nuance(HC.skin, -0.1)), head, s * 0.014, -0.05, 0.168, 0);   // nostrils
        // the wavy brown hair at the sides and the back (the hat covers the top)
        for (const s of [-1, 1]) for (const [x, y, z, r, rz] of [[0.132, 0.03, -0.01, 0.042, 0.3], [0.138, -0.03, -0.035, 0.04, -0.2], [0.124, -0.075, -0.06, 0.034, 0.35], [0.112, 0.01, -0.085, 0.045, 0]]) {
          const l = part(CG(r, r * 1.2, 10), m(HC.hair), head, s * x, y, z); l.rotation.z = s * rz; l.scale.set(0.75, 1, 1);
        }
        part(SG(0.1, 14, 10), m(HC.hair), head, 0, -0.035, -0.08).scale.set(1.18, 0.85, 0.75);
        // the top hat (its own part, so he can take it off)
        hat = new THREE.Group(); hat.position.set(0, 0.07, -0.004); hat.rotation.x = -0.1; head.add(hat);
        const hg = drejet([[0.001, 0.008], [0.112, 0.008], [0.114, 0], [0.168, 0.003], [0.186, 0.018], [0.181, 0.029], [0.165, 0.024], [0.118, 0.021],
          [0.113, 0.07], [0.11, 0.15], [0.113, 0.22], [0.12, 0.27], [0.117, 0.283], [0.001, 0.285]], lav ? 16 : 26);
        const hp = hg.attributes.position;
        for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), z = hp.getZ(i), r = Math.hypot(x, z); if (r > 0.12) hp.setY(i, hp.getY(i) + 0.05 * (r - 0.12) / 0.066 * (x * x) / (r * r)); }   // the brim curls up at the sides
        hg.computeVertexNormals();
        part(hg, m(HC.hat), hat).scale.set(0.94, 1, 1.08);
        part(drejet([[0.1135, 0.026], [0.1158, 0.026], [0.1146, 0.068], [0.1122, 0.068]], lav ? 16 : 26), m(HC.band), hat, 0, 0, 0, 0).scale.set(0.94, 1, 1.08);
      },
      arm: [-1, 1].map(s => (sh, part, m, el) => {
        // grey gloves and a white shirt cuff
        part(SG(0.054, 10, 8), m(HC.glove), el, 0, -0.3, 0.004).scale.set(0.82, 1.12, 0.64);
        const tu = part(CG(0.017, 0.032, 6), m(HC.glove), el, -s * 0.03, -0.285, 0.024); tu.rotation.z = s * 0.5;
        ring(part, m, HC.shirt, el, 0.05, 0.011, -0.225, 1, 5, 14, 0);
        if (s < 0) return;
        // the cane in the left hand, with a brass knob
        const tot = ARM_FREM - ALBUE_V, haand = new THREE.Vector3(0, -0.3, 0.02);
        const albue = 1.53 - 0.3 * Math.cos(ARM_FREM), hy = albue - 0.3 * Math.cos(tot);
        const L = (hy + LEG + 0.02) / Math.cos(STOK_HAELD);
        const d = new THREE.Vector3(0, -Math.cos(STOK_HAELD), Math.sin(STOK_HAELD)).applyAxisAngle(new THREE.Vector3(1, 0, 0), -tot);
        const top = haand.clone().addScaledVector(d, -0.13), bund = haand.clone().addScaledVector(d, L);
        const st = part(new THREE.CylinderGeometry(0.011, 0.009, L + 0.13, 8), m(HC.cane), el); st.position.copy(top).add(bund).multiplyScalar(0.5);
        st.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d);
        const kn = part(SG(0.022, 10, 8), m(HC.knob), el); kn.position.copy(top);
        const fe = part(new THREE.CylinderGeometry(0.01, 0.01, 0.04, 8), m('#b9b4a8'), el, 0, 0, 0, 0); fe.position.copy(bund).addScaledVector(d, -0.02); fe.quaternion.copy(st.quaternion);
        for (const x of [st, kn, fe]) x.userData.fast = true;   // not made thinner with the arm
      }),
      foer: f => {
        f.head.rotation.order = 'YXZ';
        // tall and thin: a narrower body, thin arms and long thin legs; a long face
        const ben = new Set([f.head, ...f.arms, ...f.hips]);
        form(f.g, skal(0.86, 1, 0.88), ben);
        f.head.position.y += 0.03;
        form(f.head, skal(0.93, 1.06, 1), new Set([hat]));
        for (const [i, sh] of f.arms.entries()) { sh.position.x = (i ? 1 : -1) * 0.228; form(sh, skal(0.84, 1, 0.84), new Set([f.elbows[i]])); form(f.elbows[i], skal(0.84, 1, 0.84)); }
        for (const [i, l] of f.legs.entries()) {
          l.hip.position.x = (i ? 1 : -1) * 0.088;
          form(l.hip, skal(0.8, K, 0.82), new Set([l.knee]));
          l.knee.position.y = -0.42 * K;
          const [skin, ...sko] = l.knee.children.filter(x => x.isMesh);
          form(l.knee, x => x === skin ? new THREE.Matrix4().makeScale(0.8, K, 0.82) : sko.includes(x) ? new THREE.Matrix4().makeTranslation(0, -0.42 * (K - 1), 0).multiply(new THREE.Matrix4().makeScale(1, 1, 1.12)) : new THREE.Matrix4());
        }
        f.elbows[1].rotation.x = -ALBUE_V;   // the cane arm's elbow is baked with its bend
      },
      grupper: f => [f.g, f.head, hat, f.arms[0], f.elbows[0], f.arms[1], ...f.hips, ...f.legs.map(l => l.knee)],
    });
    const g = new THREE.Group(); gruppe.add(g); g.add(f.root);
    const hjem = { p: hat.position.clone(), q: hat.quaternion.clone() }, hatHjem = new THREE.Object3D(); hatHjem.position.copy(hjem.p); hatHjem.quaternion.copy(hjem.q); f.head.add(hatHjem);
    const Y0 = LEG * S, HOFTE = 0.86 * S, BENL = (0.84 * K + 0.05) * S;
    const A = 0.3, SKRIDT = 4 * BENL * Math.sin(A);        // one full step cycle (two steps)
    const V = 0.78;                                         // a slow stroll

    // the right arm: two-bone reach for the hand to a point in his own frame, with the elbow out to the side
    const vS = new THREE.Vector3(), vD = new THREE.Vector3(), vE = new THREE.Vector3(), vP = new THREE.Vector3(), vX = new THREE.Vector3(), vY = new THREE.Vector3(), vZ = new THREE.Vector3();
    const mR = new THREE.Matrix4(), qIK = new THREE.Quaternion(), qGaa = new THREE.Quaternion(), eGaa = new THREE.Euler();
    function naa(T) {   // sets qIK and returns the elbow bend
      vS.copy(f.arms[0].position); vD.copy(T).sub(vS); const d = Math.max(0.2, Math.min(0.595, vD.length())); vD.normalize();
      const phi = Math.acos(Math.max(-1, Math.min(1, d * d / 0.18 - 1)));
      vP.set(-1, -0.55, 0.25).normalize(); vP.addScaledVector(vD, -vP.dot(vD)).normalize();
      const a = d / 2, h = Math.sqrt(Math.max(0, 0.09 - a * a));
      vE.copy(vS).addScaledVector(vD, a).addScaledVector(vP, h);                     // the elbow
      vY.copy(vS).sub(vE).normalize();
      const hand = vX.copy(vS).addScaledVector(vD, d).sub(vE).divideScalar(0.3);        // forearm direction
      vZ.copy(hand).addScaledVector(vY, Math.cos(phi)).divideScalar(Math.max(0.05, Math.sin(phi))).normalize();
      vZ.addScaledVector(vY, -vZ.dot(vY)).normalize(); vX.crossVectors(vY, vZ);
      qIK.setFromRotationMatrix(mR.makeBasis(vX, vY, vZ));
      return phi;
    }
    const tw = new THREE.Vector3(), mal = new THREE.Vector3(), grebPkt = new THREE.Vector3(-0.035, 0.05, 0.14), here = new THREE.Vector3();
    const iEgen = w => { f.g.updateWorldMatrix(true, false); return f.g.worldToLocal(w); };
    const vinkel = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
    const REPLIK = ['God aften!', 'God aften, lille frøken!', 'Glædelig jul!', 'Sikke en aften til et eventyr.'];
    const st = { s: LEN * 0.15, v: V, fase: 0, yaw: 0, mode: 'gaa', T: 0, hilst: 0, gaaet: 99, vaek: true, kigT: 0, kigget: false, hy: 0, hp: 0, ik: 0, bue: 0, hatHaand: false, hatTilbage: 0, gange: 0 };
    st.yaw = paaSti(st.s, here);
    // a greeting: turn to her, lift the hat off with a small bow, put it back on, walk on
    const KF = [[0, 'greb'], [1.15, 'greb'], [1.55, 'op'], [2.05, 'ud'], [2.85, 'ud'], [3.3, 'op'], [3.75, 'greb']];
    const e = { x: here.x, z: here.z, g, t: 0, afst: p => Math.hypot(p.x - here.x, p.z - here.z), hc: { st, f, hat, sti, LEN } };
    e.upd = (t, dt, pos) => {
      const dx = pos.x - here.x, dz = pos.z - here.z, dI = Math.hypot(dx, dz), tilIda = Math.atan2(dx, dz);
      // where on the path, and is Ida in the way?
      const vej = paaSti(st.s, tw);
      const foran = dx * Math.sin(vej) + dz * Math.cos(vej), side = Math.abs(dx * Math.cos(vej) - dz * Math.sin(vej));
      if (dI > 7) st.vaek = true;
      if (st.mode === 'gaa' && dI < 4.2 && st.vaek && st.gaaet > 12 && Math.abs(vinkel(st.yaw, tilIda)) < 2.1 && pos.y < 1) {
        st.mode = 'hils'; st.T = 0; st.vaek = false; st.gaaet = 0; st.gange++;
      }
      if (st.mode === 'gaa' && !st.kigget && ((st.s - KIG) % LEN + LEN) % LEN < 0.5) { st.mode = 'kig'; st.kigT = 0; st.kigget = true; }
      if (st.mode === 'kig' && ((st.kigT += dt) > 5 || dI < 3)) st.mode = 'gaa';
      if (st.kigget && ((st.s - KIG) % LEN + LEN) % LEN > LEN * 0.5) st.kigget = false;
      // speed: stop to greet or to look, and wait if Ida stands right in front of him
      let vM = st.mode === 'gaa' ? V : 0;
      if (st.mode === 'gaa' && foran > 0 && foran < 1.6 && side < 0.8) vM = 0;
      st.v += Math.max(-1.6 * dt, Math.min(0.8 * dt, vM - st.v));
      const ds = Math.max(0, st.v) * dt; st.s = (st.s + ds) % LEN; st.gaaet += ds;
      st.fase += ds / SKRIDT * Math.PI * 2;
      const vejYaw = paaSti(st.s, here);
      // turn: along the path, toward Ida while greeting, half toward the fountain while looking
      let yM = vejYaw;
      if (st.mode === 'hils' && st.T < 4.1) yM = tilIda;
      if (st.mode === 'kig') yM = vejYaw + vinkel(vejYaw, Math.atan2(springvand[0] - here.x, springvand[1] - here.z)) * 0.6;
      st.yaw += vinkel(st.yaw, yM) * (1 - Math.exp(-dt * (st.mode === 'hils' ? 3.2 : 2.2)));
      f.root.position.copy(here); f.root.rotation.y = st.yaw;
      e.x = here.x; e.z = here.z;
      // the lanky walk: long legs, the knee bends in the swing, a little bob and sway
      const w = Math.min(1, st.v / (V * 0.7)), ph = st.fase;
      const hofte = [], knae = [];
      for (let i = 0; i < 2; i++) {
        const p = ph + i * Math.PI, sv = Math.cos(p);
        hofte[i] = -A * Math.sin(p) * w - 0.03 * w; knae[i] = (0.6 * Math.max(0, sv) ** 1.4 + 0.06) * w;
        f.legs[i].hip.rotation.set(hofte[i], 0, (i ? 1 : -1) * 0.025); f.legs[i].knee.rotation.x = knae[i];
      }
      const stoette = Math.cos(ph) < 0 ? 0 : 1;   // the leg on the ground
      const bob = BENL * (Math.cos(hofte[stoette]) - 1) - 0.012 * w * Math.abs(Math.sin(ph * 2));
      // the bow: from the hips, while the legs stay upright
      let bue = 0;
      if (st.mode === 'hils') { const T = st.T; bue = ramp(T, 1.5, 2.05) * (1 - ramp(T, 2.85, 3.35)); }
      const B = bue * 0.36 + 0.035 + 0.02 * w;
      f.g.rotation.set(B, Math.sin(ph) * 0.05 * w, Math.sin(ph) * 0.022 * w);
      f.g.position.set(0, Y0 + bob + HOFTE * (1 - Math.cos(B)), -HOFTE * Math.sin(B));
      for (const l of f.legs) l.hip.rotation.x -= B;
      // the head: ahead, at Ida when she is near, at the fountain when he stops to look
      let hY = Math.sin(t * 0.31) * 0.25 * w, hP = 0.05;
      if (st.mode === 'kig') { hY = vinkel(st.yaw, Math.atan2(springvand[0] - here.x, springvand[1] - here.z)); hP = 0.15; }
      const rel = vinkel(st.yaw, tilIda);
      if (dI < 8 && Math.abs(rel) < 1.6) { hY = rel; hP = Math.atan2(2.05 - 1.1, Math.max(0.5, dI)); }
      st.hy += (Math.max(-1.1, Math.min(1.1, hY)) - st.hy) * (1 - Math.exp(-dt * 3));
      st.hp += (Math.max(-0.2, Math.min(0.5, hP)) - st.hp) * (1 - Math.exp(-dt * 3));
      const nik = st.mode === 'hils' ? bue * 0.22 : 0;
      f.head.rotation.set(st.hp + nik - B * 0.4, st.hy, Math.sin(t * 0.47) * 0.03);
      // arms: the cane arm swings with the right leg and plants the cane, the right arm swings free
      const aL = lerp(ARM_FREM, -0.05 + 0.17 * Math.sin(ph), w);
      f.arms[1].rotation.set(aL, 0, 0.07);
      eGaa.set(-0.2 * Math.sin(ph) * w + 0.03, 0, -0.08); qGaa.setFromEuler(eGaa);
      let albue = 0.22;
      if (st.mode === 'hils') {
        const T = st.T;
        st.ik = ramp(T, 0.45, 1.15) * (1 - ramp(T, 3.8, 4.45));
        // where the hand goes: to the hat on his head, up, and out to the side with the hat
        f.head.updateMatrixWorld(true);
        const greb = iEgen(hatHjem.localToWorld(mal.copy(grebPkt))).clone();
        const op = greb.clone().add(tw.set(0.02, 0.15, 0.06)), ud = tw.set(-0.42, 1.24, 0.26).clone();
        const P = { greb, op, ud };
        let k = 0; while (k < KF.length - 1 && T > KF[k + 1][0]) k++;
        const [t0, a] = KF[k], [t1, b] = KF[Math.min(k + 1, KF.length - 1)];
        mal.copy(P[a]).lerp(P[b], t1 > t0 ? sm((T - t0) / (t1 - t0)) : 1);
        const phi = naa(mal);
        f.arms[0].quaternion.copy(qGaa).slerp(qIK, st.ik); albue = lerp(albue, phi, st.ik);
        // the hat goes into the hand and back onto the head
        if (!st.hatHaand && T >= 1.15 && T < 3.75) { f.elbows[0].rotation.x = -albue; f.elbows[0].updateMatrixWorld(true); f.elbows[0].attach(hat); st.hatHaand = true; }
        if (st.hatHaand && T >= 3.75) { f.head.attach(hat); st.hatHaand = false; st.hatTilbage = 1; }
        if (T > 1.6 && T - dt <= 1.6 && H.toast && (st.gange === 1 || Math.random() < 0.35)) {
          const el = document.getElementById('toast');
          if (!el || el.hidden) H.toast('H.C. Andersen: ' + (st.gange === 1 ? REPLIK[0] : REPLIK[Math.floor(Math.random() * REPLIK.length)]));
        }
        if ((st.T += dt) > 4.6) { st.mode = 'gaa'; st.ik = 0; }
      } else f.arms[0].quaternion.copy(qGaa);
      f.elbows[0].rotation.x = -albue;
      if (st.hatTilbage > 0) {   // settle the hat in its place
        st.hatTilbage = Math.max(0, st.hatTilbage - dt * 4);
        hat.position.lerp(hjem.p, 1 - st.hatTilbage); hat.quaternion.slerp(hjem.q, 1 - st.hatTilbage);
        if (!st.hatTilbage) { hat.position.copy(hjem.p); hat.quaternion.copy(hjem.q); }
      }
      // breathing
      f.g.scale.y = S * (1 + Math.sin(t * 1.6) * 0.004);
    };
    g.visible = false; EP.push(e);
  }

  // ---------------------------------------------------------------- 11. Julemarkedet på pladsen ved Thorvaldsens Museum
  // Pladsen mellem Vindebrogade og Christiansborg, hvor der i mordgåden ligger en vandpyt. To rækker træboder med sne på
  // tagene og en lyskæde langs gavlen, et juletræ midt på markedet og ståborde ved gløggboden. Der er mange mennesker:
  // kunder i kø ved boderne, venner med krus ved bordene, en familie ved træet, sælgere bag diskene, og folk, der slentrer
  // op og ned ad gangen og standser ved en bod. De, der går, venter, hvis Ida står i vejen.
  // Ydelse: alle boderne bliver lagt sammen til ét mesh pr. materiale, skiltene til ét mesh, lysene til to punktsæt, og alle
  // de stående mennesker bliver bagt til ét mesh (bagFigur). Kun dem, der går, og tre sælgere bevæger sig.
  if (H.bagFigur) scene(-177, -2, 0.63, (g, e) => {
    const HV = '#f4f1ea', faa = lav || GFX.lav, R = 5.3, KOS = Math.cos(0.63), SIN = Math.sin(0.63);   // R: fra midten af gangen til boderne
    let fr = 20261128; const rnd = () => (fr = (fr * 16807) % 2147483647) / 2147483647;   // samme marked hver gang
    const valg = a => a[Math.floor(rnd() * a.length)];
    const mork = (c, d = -0.08) => '#' + new THREE.Color(c).offsetHSL(0, 0, d).getHexString();
    const renM = new Map(), ren = c => { if (!renM.has(c)) { const m = tm(c).clone(); m.userData.sne = true; renM.set(c, m); } return renM.get(c); };   // ingen sne under taget
    const pkt = (lx, side, x, y, z) => [lx - side * x, y, side * (R - z)];   // et punkt i en bod -> markedets koordinater
    const lysP = [], lysF = [], gloedP = [];
    const FARVER = [[1, 0.82, 0.48], [1, 0.42, 0.37], [1, 0.9, 0.62], [0.65, 0.91, 0.56]];
    const lyspaere = (p, k) => { lysP.push(...p); lysF.push(...FARVER[k % 4]); };

    // ---- boderne: [plads langs gangen, side (-1: mod Vindebrogade, 1: mod Christiansborg), skilt, væg, varer]
    const BODER = [
      [-18.5, -1, 'ÆBLESKIVER', '#7a2a24', 'pande'], [-14, -1, 'JULEPYNT', '#2f4f3a', 'pynt'], [-9.5, -1, 'GLØGG', '#8a2a24', 'gryde'],
      [9.5, -1, 'HONNINGHJERTER', '#7a4f2e', 'hjerter'], [14, -1, 'STRIK OG VANTER', '#2f4f3a', 'strik'], [18.5, -1, 'PEBERNØDDER', '#7a2a24', 'poser'], [23, -1, 'KRANSE', '#7a4f2e', 'kranse'],
      [-18.5, 1, 'KAKAO', '#2f4f3a', 'gryde'], [-14, 1, 'LYS', '#7a4f2e', 'lys'], [-9.5, 1, 'RØDE PØLSER', '#7a2a24', 'poelser'],
      [9.5, 1, 'KERAMIK', '#2f4f3a', 'skaale'], [14, 1, 'JULETRÆER', '#7a4f2e', 'traeer'], [18.5, 1, 'OST OG SPEGEPØLSE', '#8a2a24', 'ost'], [23, 1, 'KONFEKT', '#2f4f3a', 'konfekt'],
    ];
    // skiltene: ét lærred med en linje til hver bod
    const NS = 16, cv = document.createElement('canvas'); cv.width = 512; cv.height = 64 * NS; const c = cv.getContext('2d');
    BODER.forEach(([, , navn], k) => {
      const y0 = k * 64; c.fillStyle = '#3a2618'; c.fillRect(0, y0, 512, 64); c.fillStyle = '#f3e8c6'; c.fillRect(6, y0 + 6, 500, 52);
      c.strokeStyle = k % 2 ? '#2f5f3a' : '#9a2a26'; c.lineWidth = 4; c.strokeRect(12, y0 + 12, 488, 40);
      c.fillStyle = k % 2 ? '#24502f' : '#9a2a26'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 34px Georgia, serif'; c.fillText(navn, 256, y0 + 34, 460);
    });
    const sTex = new THREE.CanvasTexture(cv); sTex.anisotropy = 4; if ('colorSpace' in sTex) sTex.colorSpace = THREE.SRGBColorSpace;
    const sMat = new THREE.MeshBasicMaterial({ map: sTex }); sMat.userData.sne = true;
    const skiltPos = [], skiltUV = [], skiltIdx = [];
    const boder = new THREE.Group(); g.add(boder);
    const tri = (() => { const s = new THREE.Shape(); s.moveTo(-1.62, 0); s.lineTo(1.62, 0); s.lineTo(0, 0.86); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }); })();
    const lysTrae = tm('#c9a26a'), moerk = tm('#3a2618'), tag = tm('#4a3323'), gran = tm('#2f5f3a');
    BODER.forEach(([lx, side, , vaeg, varer], k) => {
      const b = new THREE.Group(); b.position.set(lx, 0, side * R); b.rotation.y = side > 0 ? Math.PI : 0; boder.add(b);
      const V = tm(vaeg), V2 = tm(mork(vaeg, -0.06));
      stk(G.kasse, moerk, b, 0, 0.06, 0, 3.2, 0.12, 2.0);
      stk(G.kasse, V, b, 0, 1.15, -0.95, 3.2, 2.3, 0.1);
      for (const s of [-1, 1]) { stk(G.kasse, V, b, s * 1.55, 1.15, 0, 0.1, 2.3, 2.0); stk(G.kasse, lysTrae, b, s * 1.6, 1.15, 0.98, 0.14, 2.3, 0.14); }
      for (let i = 0; i < 5; i++) stk(G.kasse, V2, b, -1.2 + i * 0.6, 0.48, 0.97, 0.04, 0.9, 0.03);   // brædderne i disken
      stk(G.kasse, V, b, 0, 0.48, 0.92, 3.0, 0.95, 0.1);
      stk(G.kasse, ren('#b08a5a'), b, 0, 0.99, 0.85, 3.3, 0.07, 0.6);
      stk(G.kasse, V, b, 0, 2.2, 0.98, 3.3, 0.25, 0.12);
      // saddeltaget med gavlen ud mod gangen. Sneen lægger sig selv på tagfladerne
      for (const s of [-1, 1]) { const t = stk(G.kasse, tag, b, s * 0.9, 2.77, 0.1, 2.02, 0.09, 2.8); t.rotation.z = -s * 0.441; }
      stk(G.kasse, moerk, b, 0, 3.17, 0.1, 0.14, 0.12, 2.82);
      for (const z of [0.96, -1.02]) { const m = new THREE.Mesh(tri, V); m.position.set(0, 2.3, z); b.add(m); }
      for (const s of [-1, 1]) { const gl = stk(G.kasse, gran, b, s * 0.88, 2.74, 1.47, 2.0, 0.13, 0.13); gl.rotation.z = -s * 0.441; }   // en grangirlande langs gavlen
      for (let i = 0; i < 5; i++) for (const s of [-1, 1]) stk(G.lilleKugle, M.roed, b, s * (0.2 + i * 0.38), 3.13 - (0.2 + i * 0.38) * 0.472, 1.53, 0.06, 0.06, 0.06, false);
      // hylder med varer på bagvæggen
      for (const y of [1.45, 1.9]) { stk(G.kasse, ren('#b08a5a'), b, 0, y, -0.75, 2.8, 0.05, 0.36); for (let i = 0; i < 7; i++) stk(G.kasse, ren(valg(['#b3262a', '#e0a63a', HV, '#2f5fa8', '#3e7d4a', '#8a5a33'])), b, -1.2 + i * 0.4 + rnd() * 0.1, y + 0.1, -0.75, 0.22, 0.16 + rnd() * 0.1, 0.2, false); }
      // varerne på disken
      const D = (geo, farve, x, y, z, sx, sy = sx, sz = sx) => stk(geo, ren(farve), b, x, y, z, sx, sy, sz, false);
      if (varer === 'pande') { D(G.cyl, '#2a2422', -0.6, 1.08, 0.8, 0.42, 0.08, 0.42); for (let i = 0; i < 12; i++) D(G.lilleKugle, '#c98d4a', -0.6 + Math.cos(i * 0.52) * (i % 2 ? 0.26 : 0.13), 1.15, 0.8 + Math.sin(i * 0.52) * (i % 2 ? 0.26 : 0.13), 0.07); D(G.kasse, HV, 0.6, 1.06, 0.8, 0.5, 0.06, 0.35); }
      if (varer === 'gryde') { D(G.cyl, '#8a3a2a', -0.55, 1.2, 0.75, 0.3, 0.36, 0.3); D(G.cyl, '#5a1a22', -0.55, 1.385, 0.75, 0.27, 0.02, 0.27); for (let i = 0; i < 6; i++) D(G.cyl, i % 2 ? HV : '#b3262a', 0.2 + (i % 3) * 0.28, 1.08, 0.7 + Math.floor(i / 3) * 0.25, 0.06, 0.12, 0.06); }
      if (varer === 'pynt') for (let i = 0; i < 9; i++) { const x = -1.3 + i * 0.32; D(G.cyl, '#d9b25a', x, 1.95 - (i % 3) * 0.12, 0.95, 0.006, 0.4, 0.006); D(G.lilleKugle, ['#b3262a', '#d9b25a', '#2f5fa8', HV][i % 4], x, 1.7 - (i % 3) * 0.12, 0.95, 0.08); }
      if (varer === 'hjerter') for (let i = 0; i < 8; i++) { const x = -1.3 + i * 0.37; D(G.cyl, HV, x, 1.95, 0.95, 0.006, 0.35, 0.006); const h = D(G.kasse, '#8a4a22', x, 1.68, 0.95, 0.22, 0.22, 0.03); h.rotation.z = Math.PI / 4; D(G.kasse, HV, x, 1.68, 0.97, 0.12, 0.03, 0.01); }
      if (varer === 'strik') for (let i = 0; i < 7; i++) D(G.kasse, ['#b3262a', HV, '#2f5fa8', '#e0a63a', '#3e7d4a'][i % 5], -1.2 + i * 0.4, 1.07, 0.8, 0.3, 0.1, 0.3);
      if (varer === 'poser') for (let i = 0; i < 8; i++) D(G.kegle, i % 2 ? HV : '#e8dcc6', -1.2 + i * 0.34, 1.14, 0.8, 0.08, 0.22, 0.08).rotation.z = Math.PI;
      if (varer === 'kranse') for (let i = 0; i < 4; i++) { const t = D(new THREE.TorusGeometry(1, 0.35, 6, 14), '#2f5f3a', -1.05 + i * 0.7, 1.66, 0.97, 0.24); D(G.lilleKugle, '#b3262a', -1.05 + i * 0.7, 1.43, 0.99, 0.06); t.rotation.y = 0; }
      if (varer === 'lys') for (let i = 0; i < 10; i++) D(G.cyl, ['#f4f1ea', '#b3262a', '#e8dcc6'][i % 3], -1.25 + i * 0.27, 1.12 + (i % 3) * 0.04, 0.8, 0.05, 0.2 + (i % 3) * 0.08, 0.05);
      if (varer === 'poelser') { D(G.kasse, '#3a3c40', -0.4, 1.12, 0.78, 1.2, 0.18, 0.45); for (let i = 0; i < 6; i++) { const p = D(G.cyl, '#c0392b', -0.85 + i * 0.18, 1.23, 0.78, 0.035, 0.34, 0.035); p.rotation.x = Math.PI / 2; } }
      if (varer === 'skaale') for (let i = 0; i < 6; i++) D(G.kugle, ['#3f6f8f', '#c9b48a', '#7a3f2a'][i % 3], -1.1 + i * 0.44, 1.05, 0.8, 0.17, 0.09, 0.17);
      if (varer === 'ost') for (let i = 0; i < 5; i++) D(G.cyl, i % 2 ? '#a82a2a' : '#e8c25a', -1.1 + i * 0.55, 1.1, 0.8, 0.18, 0.15, 0.18);
      if (varer === 'konfekt') for (let i = 0; i < 6; i++) { D(G.kasse, ['#b3262a', '#2f5fa8', '#e0a63a'][i % 3], -1.1 + i * 0.44, 1.08, 0.8, 0.3, 0.11, 0.3); D(G.kasse, HV, -1.1 + i * 0.44, 1.09, 0.8, 0.31, 0.112, 0.05); }
      if (varer === 'traeer') for (let i = 0; i < 4; i++) { const t = stk(G.kegle, gran, b, 2.0 + (i % 2) * 0.45, 0.85, -0.6 + i * 0.4, 0.38, 1.6, 0.38); t.rotation.z = -0.18; }
      // skiltet på gavlen (lægges sammen med de andre skilte til sidst)
      const [sx, sy, sz] = pkt(lx, side, 0, 2.56, 1.08), ux = -side, nz = -side, v0 = 1 - (k + 1) / NS, v1 = 1 - k / NS, n0 = skiltPos.length / 3;
      for (const [a, h, u, v] of [[-1, -1, 0, v0], [1, -1, 1, v0], [1, 1, 1, v1], [-1, 1, 0, v1]]) { skiltPos.push(sx + ux * a * 1.0, sy + h * 0.16, sz + nz * 0.0); skiltUV.push(u, v); }
      skiltIdx.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3);
      // lyskæden langs gavlen og en varm glød inde i boden
      for (let i = 0; i <= 10; i++) { const u = i / 10, x = -1.8 + u * 3.6, y = 3.2 - Math.abs(x) * 0.472 - 0.02; lyspaere(pkt(lx, side, x, y, 1.56), i + k); }
      gloedP.push(...pkt(lx, side, 0, 1.6, 0.1));
      for (const x of [-0.85, 0.85]) colCirc(...e.ver(...[pkt(lx, side, x, 0, 0)[0], pkt(lx, side, x, 0, 0)[2]]), 1.12, 3.2);
      if (H.camBox) {   // kameraet bliver foran boden i stedet for at gå ind i den (en kasse for hver halvdel)
        for (const [xa, xb] of [[-1.6, 0], [0, 1.6]]) { const hj = [[xa, -1.0], [xb, -1.0], [xa, 0.9], [xb, 0.9]].map(([x, z]) => { const q = pkt(lx, side, x, 0, z); return e.ver(q[0], q[2]); });
          H.camBox({ t: 'b', x0: Math.min(...hj.map(p => p[0])), x1: Math.max(...hj.map(p => p[0])), z0: Math.min(...hj.map(p => p[1])), z1: Math.max(...hj.map(p => p[1])), bot: -1, top: 3.2 + g.position.y }); }
      }
    });
    for (const b of [...boder.children]) { b.updateMatrix(); for (const ch of [...b.children]) { ch.applyMatrix4(b.matrix); boder.add(ch); } boder.remove(b); }
    { const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(skiltPos, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(skiltUV, 2)); sg.setIndex(skiltIdx);
      const sm_ = new THREE.Mesh(sg, sMat); sm_.userData.fri = true; g.add(sm_); }
    // lyskæder på tværs af gangen mellem boderne overfor hinanden
    for (const lx of [-18.5, -14, -9.5, 9.5, 14, 18.5, 23]) for (let i = 1; i < 14; i++) { const u = i / 14; lyspaere([lx + Math.sin(u * 9) * 0.05, 3.25 - Math.sin(u * Math.PI) * 0.7, -R + 1.5 + u * (2 * R - 3)], i); }

    // ---- juletræet midt på markedet med pakker under og en stjerne i toppen
    const fast = boder;   // alt det faste bliver lagt sammen med boderne
    stk(G.cyl, M.moerktTrae, fast, 0, 0.5, 0, 0.16, 1.0, 0.16);
    for (let i = 0; i < 4; i++) { const r = 1.85 - i * 0.42; stk(G.kegle, gran, fast, 0, 1.55 + i * 1.0, 0, r, 1.9 - i * 0.15, r); }
    stk(new THREE.OctahedronGeometry(1, 0), ren('#e8c25a'), fast, 0, 5.45, 0, 0.22, 0.3, 0.08);
    for (let i = 0; i < 70; i++) { const u = i / 70, a = u * Math.PI * 13, rr_ = 1.85 * (1 - u * 0.85) + 0.05; lyspaere([Math.cos(a) * rr_, 0.75 + u * 4.2, Math.sin(a) * rr_], i); }
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, r_ = 1.25 + (i % 2) * 0.35, s = 0.32 + (i % 3) * 0.1; stk(G.kasse, ren(['#b3262a', '#2f5fa8', '#e0a63a', HV][i % 4]), fast, Math.cos(a) * r_, s / 2, Math.sin(a) * r_, s, s * 0.8, s).rotation.y = a; }
    gloedP.push(0, 5.45, 0);
    colCirc(...e.ver(0, 0), 1.9, 5.5);
    // ståbordene ved gløggboden og overfor
    const BORDE = [[-5.6, -3.4], [-5.2, 3.3], [5.4, -3.3], [5.8, 3.4]];
    for (const [x, z] of BORDE) {
      stk(G.cyl, M.jern, fast, x, 0.03, z, 0.32, 0.06, 0.32); stk(G.cyl, M.jern, fast, x, 0.55, z, 0.04, 1.05, 0.04); stk(G.cyl, ren('#8a5a33'), fast, x, 1.1, z, 0.42, 0.05, 0.42);
      stk(G.cyl, ren(HV), fast, x + 0.1, 1.16, z - 0.05, 0.05, 0.08, 0.05, false); lysP.push(x + 0.1, 1.24, z - 0.05); lysF.push(1, 0.75, 0.4);   // et fyrfadslys
      colCirc(...e.ver(x, z), 0.45, 1.15);
    }
    // boderne, træet og bordene bliver to mesh med farverne i hjørnerne: et, hvor sneen lægger sig, og et under tagene uden sne
    {
      fast.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(fast.matrixWorld).invert(), dele = { sne: [], ren: [] };
      const renSet = new Set(renM.values()); fast.traverse(m => { if (m.isMesh) dele[renSet.has(m.material) ? 'ren' : 'sne'].push(m); });
      for (const [k, liste] of Object.entries(dele)) {
        let n = 0; const geos = liste.map(m => { const g2 = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g2.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)); g2.userData.c = m.material.color; n += g2.attributes.position.count; return g2; });
        const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let i = 0;
        for (const d of geos) { const cnt = d.attributes.position.count, c_ = d.userData.c; pos.set(d.attributes.position.array, i * 3); nor.set(d.attributes.normal.array, i * 3); for (let j = 0; j < cnt; j++) col.set([c_.r, c_.g, c_.b], (i + j) * 3); i += cnt; d.dispose(); }
        const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); bg.setAttribute('color', new THREE.BufferAttribute(col, 3)); bg.computeBoundingSphere();
        const mat = tm('#ffffff').clone(); mat.vertexColors = true; mat.userData = k === 'ren' ? { sne: true } : {};   // tm-materialet kan allerede have fået sne: kopien skal have sin egen
        const mm = new THREE.Mesh(bg, mat); mm.castShadow = skygge; mm.receiveShadow = true; mm.userData.fri = true; g.add(mm);
      }
      g.remove(fast);
    }
    // lysene: små pærer i kæderne og en varm glød i hver bod
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lysP, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(lysF, 3));
    const lysMat = new THREE.PointsMaterial({ size: 0.34, map: TX.glow, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const lyskaede = new THREE.Points(lg, lysMat); lyskaede.userData.fri = true; g.add(lyskaede);
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gloedP, 3));
    const gloedMat = new THREE.PointsMaterial({ size: 2.6, map: TX.glow, color: '#ffb35a', transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending });
    const gloed = new THREE.Points(gg, gloedMat); gloed.userData.fri = true; g.add(gloed);

    // ---- menneskene. gaest() finder på en person i vintertøj; o kan bestemme noget af det
    const FRAKKER = ['#2f3a4a', '#7a2a24', '#2f5f3a', '#3a4a5a', '#6a3a5a', '#c0392b', '#24304a', '#8a5a33', '#4a5a6a', '#2f6f6a', '#e0a63a', '#5b4636', '#6a3a7a', '#d9622b', '#3e5e3a', '#9a8a78'];
    const BUKSER = ['#2b2a30', '#2d3340', '#24303a', '#3a3a40', '#2b2f36', '#3b4f70'];
    const HUDE = ['#f2c6a4', '#e9bd99', '#f4d2b8', '#d9a984', '#c98d62', '#a86f4c', '#7d4f36'];
    const HAAR = ['#3b2a20', '#6b4a2f', '#a8794c', '#d9c08a', '#2b2420', '#8c5a3c', '#1f1a18', '#b4612f', '#d8d4ca'];
    const PYNT = ['#b3262a', HV, '#e0a63a', '#2f5fa8', '#3e7d4a', '#d9cdb6', '#6f7780', '#7a3f8f'];
    // let: lettere tøj til de mange (en enkel hue, menneskets eget halstørklæde og knapper)
    function gaest(o = {}) {
      const let_ = !!o.let, barn = !!o.barn, kv = o.kvinde ?? rnd() < 0.5, coat = o.coat || valg(FRAKKER), p1 = valg(PYNT), p2 = valg(PYNT.filter(x => x !== p1));
      const hair = barn ? valg(HAAR.slice(0, 8)) : valg(HAAR), hk = rnd(), dj = barn || rnd() < 0.35;
      const hue = let_ ? (hk < 0.55 || barn ? [hue_(p1, rnd() < 0.5 ? p1 : HV)] : hk < 0.7 ? [pelshue(valg(['#5b4636', '#3a2a20', '#e8dcc6']), '#d9cdb6', false)] : hk < 0.8 && !kv ? [hat(valg(['#2b2420', '#3a3f48', '#5b4636']))] : [])
        : hk < 0.45 || barn ? [strikhue(p1, rnd() < 0.5 ? p1 : HV, rnd() < 0.7 ? p2 : null, rnd() < 0.5 ? p2 : null)] : hk < 0.6 ? [pelshue(valg(['#5b4636', '#3a2a20', '#e8dcc6']), '#d9cdb6', rnd() < 0.6)]
        : hk < 0.72 && kv ? [oerevarmere(p1)] : hk < 0.82 && !kv ? [hat(valg(['#2b2420', '#3a3f48', '#5b4636']))] : [];
      const ansigt = kv ? [] : [kinder()];
      if (!kv && !barn && rnd() < 0.35) ansigt.push(skaeg(hair, rnd() < 0.6));
      if (!barn && rnd() < 0.25) ansigt.push(briller(valg(['#5a4a3a', '#24221f', '#8a2a2a'])));
      const toej = let_ ? [knapper('#d9cdb6', [1.0, 1.2, 1.4])] : dj ? [dyne(coat, [0.95, 1.08, 1.21, 1.34]), lynlaas(mork(coat, -0.15), 0.9, 1.58, 0.024)] : [knapper('#d9cdb6', [0.95, 1.1, 1.25, 1.4], rnd() < 0.5 ? [0] : [-0.06, 0.06]), lommer(mork(coat), 1.0)];
      const tk = rnd() < 0.6 ? p2 : null;
      if (tk && !let_) toej.push(halstoerklaede(p2, rnd() < 0.5 ? p1 : null));
      return Object.assign({ coat, trousers: valg(BUKSER), skin: valg(HUDE), hair, kvinde: kv, long: kv && !barn && !dj && rnd() < 0.5, barn, dyneaerme: dj && !let_, toerklaede: let_ ? tk : undefined, ingenKrave: !!(let_ && !tk), scale: barn ? 1 : 0.93 + rnd() * 0.13,
        hairStyle: barn ? (kv ? 'hestehale' : 'kort') : kv ? valg(['bob', 'lang', 'hestehale', 'knold']) : valg(['kort', 'kort', 'skaldet']),
        hue, ansigt, toej, vanter: [p1, p2], enkleVanter: let_, stoevle: [valg(['#2a1d14', '#3a2a20', '#1f1b1a', '#5a3a24'])], ben: rnd() < 0.5 ? valg([-1, 1]) : 0 }, o);
    }
    // et krus i hånden: det holdes lodret, selv om armen er bøjet
    const hue_ = (farve, kant) => (g2, head, part, m) => {   // en strikhue med få hjørner
      part(new THREE.SphereGeometry(0.16, 10, 5, 0, Math.PI * 2, 0, Math.PI * 0.52), m(farve), head, 0, 0.03, -0.004).scale.set(1, 1.08, 1.04);
      part(new THREE.TorusGeometry(0.148, 0.03, 4, 12), m(kant), head, 0, 0.045, -0.004).rotation.x = Math.PI / 2;
      part(new THREE.SphereGeometry(0.05, 6, 4), m(kant), head, 0, 0.21, -0.01);
    };
    const KRUS = ['#b3262a', HV, '#2f5fa8', '#e0a63a'];
    const krusH = (vinkel) => (sh, part, m, el) => { const h = new THREE.Group(); h.position.set(0, -0.33, 0.03); h.rotation.x = vinkel; el.add(h); part(new THREE.CylinderGeometry(0.038, 0.032, 0.1, 10), m(valg(KRUS)), h, 0, 0.04, 0.05, 0); };
    const MED_KRUS = (o, arm = 1) => { const ax = -0.4, bj = 1.45; o.boej = arm ? [0.25, bj] : [bj, 0.25]; o.arm = arm ? [null, krusH(bj - ax)] : [krusH(bj - ax), null];
      o.foer2 = f => { f.arms[arm].rotation.x = ax; f.arms[arm].rotation.z = (arm ? 1 : -1) * 0.12; }; return o; };

    // de stående: én gruppe, der bliver bagt til ét mesh til sidst
    const folk = new THREE.Group(); folk.userData.fri = true; g.add(folk);
    const staa = (lx, lz, ry, o) => { const f = demonstrant(Object.assign({ bag: false, detalje: faa ? 'fjern' : 'lav', skygge: false }, o)); placer(f, folk, lx, lz, ry); if (!o.barn) colCirc(...e.ver(lx, lz), 0.3, 1.8); return f; };
    const mod = side => side > 0 ? 0 : Math.PI;   // vender mod boderne i den side
    // sælgerne bag diskene (tre af dem bevæger sig og bliver lavet for sig nedenfor)
    const LEVENDE = ['GLØGG', 'ÆBLESKIVER', 'JULEPYNT'];
    for (const [lx, side, navn] of BODER) if (!LEVENDE.includes(navn) && (!faa || rnd() < 0.7)) staa(lx + (rnd() - 0.5) * 0.8, side * (R + 0.15), mod(-side), gaest({ let: true, boej: [0.5, 0.5], foer2: f => { f.g.rotation.x = 0.08; } }));
    // kunder ved boderne: én eller to i kø, nogle med et barn
    for (const [lx, side] of BODER) {
      const n = faa ? (rnd() < 0.6 ? 1 : 0) : 1 + (rnd() < 0.55 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const x = lx + (i ? (rnd() < 0.5 ? -0.75 : 0.75) : (rnd() - 0.5) * 0.6), z = side * (R - 1.55 - i * 0.55);
        staa(x, z, mod(side) + (rnd() - 0.5) * 0.5, gaest(rnd() < 0.3 ? MED_KRUS({ let: true }) : { let: true }));
        if (!faa && i === 0 && rnd() < 0.25) staa(x + 0.5, z - side * 0.1, mod(side) + 0.2, gaest({ let: true, barn: true }));
      }
    }
    // venner med krus ved ståbordene
    for (const [bx, bz] of BORDE) {
      const n = faa ? 2 : 3, a0 = rnd() * 6.3;
      for (let i = 0; i < n; i++) { const a = a0 + i * (Math.PI * 2 / n) + (rnd() - 0.5) * 0.4, x = bx + Math.sin(a) * 0.72, z = bz + Math.cos(a) * 0.72; staa(x, z, a + Math.PI, MED_KRUS(gaest({ let: true }), i % 2)); }
    }
    // en familie, der kigger op i juletræet, og et par, der står og snakker
    for (const [x, z, o] of [[-2.2, -4.3, {}], [-1.3, -4.5, { barn: true }], [-0.4, -4.45, { barn: true }], [0.5, -4.3, {}]].slice(0, faa ? 3 : 4)) { const f = staa(x, z, Math.atan2(-x, -z), gaest(Object.assign({ let: true }, o))); f.head.rotation.x = -0.35; }
    if (!faa) { staa(2.6, 4.45, 2.2, gaest({ let: true, kvinde: true })); staa(3.4, 3.95, -1.0, MED_KRUS(gaest({ let: true, kvinde: false }))); }
    folk.updateMatrixWorld(true); H.bagFigur([folk], { skygge: !faa });
    if (faa) for (const m of [...folk.children]) if (m.material && m.material.side === THREE.BackSide) folk.remove(m);   // uden den mørke kant på telefonen: halvt så mange trekanter

    // tre sælgere, der bevæger sig: gløgg i krus med en øse, æbleskiver, der vendes med en pind, og en, der vinker
    const saelger = (navn, o) => { const [lx, side] = BODER.find(b => b[2] === navn); return placer(demonstrant(gaest(Object.assign({ grupper: f => [f.g, f.head, ...f.arms], boej: [0.6, 1.0] }, o))), g, lx, side * (R + 0.15), mod(-side)); };
    const oese = (sh, part, m, el) => { part(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), m('#9aa0a6'), el, 0, -0.5, 0.08, 0); part(new THREE.SphereGeometry(0.06, 8, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), m('#9aa0a6'), el, 0, -0.75, 0.08, 0); };
    const pind = (sh, part, m, el) => { part(new THREE.CylinderGeometry(0.006, 0.006, 0.3, 4), m('#c9a26a'), el, 0, -0.42, 0.06, 0); };
    const S1 = saelger('GLØGG', { arm: [null, oese], toej: [forklaede('#f1e6d6', '#b3262a')] });
    const S2 = saelger('ÆBLESKIVER', { arm: [null, pind], hue: [strikhue('#b3262a', HV, HV)] });
    const S3 = saelger('JULEPYNT', {});
    S1.g.rotation.x = S2.g.rotation.x = 0.1;

    // ---- dem, der går: en runde op ad den ene side af gangen og ned ad den anden, uden om juletræet
    const A = -21, B = 25.5, bane = lx => 1.45 + 1.4 * Math.exp(-((lx / 3.6) ** 2));
    const rute = []; for (let x = A; x <= B; x += 1.5) rute.push(new THREE.Vector3(x, 0, -bane(x)));
    for (let i = 1; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 6; rute.push(new THREE.Vector3(B + Math.cos(a) * 1.45, 0, Math.sin(a) * 1.45)); }
    for (let x = B; x >= A; x -= 1.5) rute.push(new THREE.Vector3(x, 0, bane(x)));
    for (let i = 1; i < 6; i++) { const a = Math.PI / 2 + i * Math.PI / 6; rute.push(new THREE.Vector3(A + Math.cos(a) * 1.45, 0, Math.sin(a) * 1.45)); }
    const kurve = new THREE.CatmullRomCurve3(rute, true), LK = kurve.getLength();
    const gaar = (o) => demonstrant(Object.assign(gaest(Object.assign({ let: true }, o)), { grupper: f => [f.g, ...f.hips], boej: [0.2, 0.2], ben: 0,
      foer2: f => { for (const [k, a] of f.arms.entries()) { a.rotation.x = 0.05; a.rotation.z = (k ? 1 : -1) * 0.1; } } }));
    const GAAR = [{}, { foelge: { barn: true } }, {}, { foelge: {} }, {}, {}, { foelge: { barn: true } }, {}].slice(0, faa ? 5 : 8).map((w, i) => {
      const f = placer(gaar({}), g, 0, 0, 0), d = { f, s: (i / (faa ? 5 : 8)) * LK + rnd() * 3, v0: 0.95 + rnd() * 0.35, v: 1, fase: rnd() * 6.3, pause: 0, kold: 2 + rnd() * 6, vend: 0 };
      if (w.foelge) d.med = placer(gaar(w.foelge), g, 0, 0, 0);
      return d;
    });
    const fod = (f, ph, amp, bob) => { const s = Math.sin(ph); f.hips[0].rotation.x = s * amp; f.hips[1].rotation.x = -s * amp; f.g.position.y = Math.abs(Math.cos(ph)) * bob; f.g.rotation.z = s * 0.025; };
    const tp = new THREE.Vector3(), tt = new THREE.Vector3();
    let sagt = false;
    e.afst = p => { const dx = p.x - e.x, dz = p.z - e.z, lx = dx * KOS - dz * SIN, lz = dx * SIN + dz * KOS; return Math.hypot(Math.max(0, A - 2 - lx, lx - B - 2), Math.max(0, Math.abs(lz) - R - 1)); };
    return (t, dt, pos) => {
      const dx = pos.x - e.x, dz = pos.z - e.z, ix = dx * KOS - dz * SIN, iz = dx * SIN + dz * KOS;   // Ida i markedets koordinater
      if (!sagt && ix > A && ix < B && Math.abs(iz) < R) { sagt = true; H.toast?.('Julemarked! Det dufter af gløgg og æbleskiver.'); }
      if (sagt && e.afst(pos) > 30) sagt = false;
      lysMat.opacity = 0.85 + Math.sin(t * 1.6) * 0.1; gloedMat.opacity = 0.42 + Math.sin(t * 5.3) * 0.03 + Math.sin(t * 8.1) * 0.02;
      // sælgerne
      S1.arms[1].rotation.x = -0.6 + Math.sin(t * 1.8) * 0.35; S1.arms[1].rotation.z = 0.2 + Math.sin(t * 0.9) * 0.15;
      S2.arms[1].rotation.x = -0.7 + Math.sin(t * 4.5) * 0.12; S2.arms[1].rotation.z = 0.3 + Math.cos(t * 4.5) * 0.1; S2.head.rotation.x = 0.3;
      const vink = Math.max(0, Math.sin(t * 0.5)) ** 4; S3.arms[1].rotation.x = -vink * 2.6; S3.arms[1].rotation.z = 0.08 + Math.sin(t * 9) * 0.35 * vink; S3.head.rotation.y = Math.sin(t * 0.37) * 0.4;
      for (const w of GAAR) {
        const u = (w.s % LK + LK) % LK / LK; kurve.getPointAt(u, tp); kurve.getTangentAt(u, tt);
        // venter, hvis Ida står lige foran
        const ax = ix - tp.x, az = iz - tp.z, frem = ax * tt.x + az * tt.z, ud = Math.abs(ax * tt.z - az * tt.x);
        let vM = w.v0; if (frem > -0.3 && frem < 1.8 && ud < 0.9) vM = 0;
        for (const o of GAAR) if (o !== w) { const gap = ((o.s - w.s) % LK + LK) % LK; if (gap < 1.4) vM = Math.min(vM, gap < 0.9 ? 0 : o.v); }
        // standser en gang imellem ved en bod og kigger
        w.kold -= dt;
        if (w.pause > 0) { w.pause -= dt; vM = 0; }
        else if (w.kold <= 0 && Math.abs(tp.x) > 8 && BODER.some(b => Math.abs(b[0] - tp.x) < 0.25 && b[1] === Math.sign(tp.z))) { w.pause = 2.5 + rnd() * 4; w.kold = 9 + rnd() * 14; }
        w.v += Math.max(-3 * dt, Math.min(1.5 * dt, vM - w.v)); if (w.v < 0.02) w.v = 0;
        w.s += w.v * dt; w.fase += w.v * dt * 5.2;
        const side = Math.sign(tp.z) || 1, vend = w.pause > 0 ? 1 : 0; w.vend += (vend - w.vend) * Math.min(1, dt * 3);
        const ry = Math.atan2(tt.x, tt.z), kig = side > 0 ? 0 : Math.PI;
        const dr = Math.atan2(Math.sin(kig - ry), Math.cos(kig - ry));
        const fl = [[w.f, 0]]; if (w.med) fl.push([w.med, 0.62]);
        for (const [f, off] of fl) {
          f.root.position.set(tp.x, 0, tp.z + Math.max(-1, Math.min(1, tp.z / 1.45)) * off);
          f.root.rotation.y = ry + dr * w.vend * 0.85;
          const k = Math.min(1, w.v / 0.6); fod(f, w.fase + (off ? 1.3 : 0), 0.34 * k, 0.025 * k);
          if (k < 0.1) { f.hips[0].rotation.x *= 0.5; f.hips[1].rotation.x *= 0.5; }
        }
      }
    };
  });

  // ---------------------------------------------------------------- 12. Mandelboden og gløggboden på Slotspladsen
  // To boder side om side ude på pladsen foran slottets hovedindgang. I den venstre bod bliver der brændt mandler i en
  // stor kobberpande med glød og damp, og der står kræmmerhuse klar i en træramme. I den højre bod står en kobberkedel
  // med hane, skåle med rosiner og mandler og en kurv med kanelstænger. Mellem boderne står et lille pyntet juletræ, og
  // der hænger en lyskæde fra tag til tag.
  // Mandelsælgeren rører i panden, gløggsælgeren skænker og rækker glasset frem, et par står ved et ståbord med
  // dampende glas, og en mor og et barn venter ved panden. Barnet hopper og peger.
  // Ydelse: det faste i hver bod bliver lagt sammen til få meshes, de to skilte deler ét lærred, og al damp er ét punktsæt.
  scene(65, -15, Math.atan2(0.845, -0.534), (g, e) => {
    const TRAE = '#7a4f2e', MTRAE = '#4a3323', ROD = '#b3262a', HVID = '#f4f1ea', GRON = '#1f5a37';
    const KOBBER = '#b8733a', MESSING = '#d9b25a', JERN = '#3a3c40', GRAN = '#2f5f3a', MANDEL = '#8a5a33';
    // det, der står under tagene, får ikke sne, så kobber og messing bliver ved med at skinne
    const renM = new Map(), ren = f => { if (!renM.has(f)) { const m = tm(f).clone(); m.userData.sne = true; renM.set(f, m); } return renM.get(f); };
    const B = (farve, x, y, z, sx, sy, sz, skyg = true) => stk(G.kasse, tm(farve), g, x, y, z, sx, sy, sz, skyg);
    const R = (farve, x, y, z, sx, sy, sz) => stk(G.kasse, ren(farve), g, x, y, z, sx, sy, sz, false);
    const RC = (farve, x, y, z, r, h) => stk(G.cyl, ren(farve), g, x, y, z, r, h, r, false);
    const RK = (farve, x, y, z, rx, ry2, rz) => stk(G.kugle, ren(farve), g, x, y, z, rx, ry2, rz, false);

    // ---- de to boder deler form: disk, fire stolper, stribet tag med takket kant og en liste foran
    const bygBod = (cx, stribe) => {
      B(TRAE, cx, 0.52, 0, 2.4, 1.04, 1.1);
      B(MTRAE, cx, 0.16, 0, 2.46, 0.12, 1.16, false);
      for (const s of [-1, 1]) B(HVID, cx + s * 1.16, 0.52, 0, 0.09, 1.06, 1.16, false);
      R(MTRAE, cx, 1.08, 0, 2.7, 0.09, 1.3);
      for (const s of [-1, 1]) for (const z of [-0.55, 0.55]) B(HVID, cx + s * 1.18, 1.72, z, 0.07, 1.22, 0.07, false);
      // dugen får ikke sne, så striberne lyser; i stedet ligger der en stribe fygesne langs bagkanten
      for (let i = 0; i < 7; i++) stk(G.kasse, ren(i % 2 ? HVID : stribe), g, cx - 1.2 + 0.4 * i, 2.38, 0.05, 0.4, 0.09, 1.84, false).rotation.x = -0.09;
      for (let i = 0; i < 7; i++) stk(G.kugle, ren(i % 2 ? HVID : stribe), g, cx - 1.2 + 0.4 * i, 2.22, 0.94, 0.21, 0.14, 0.025, false);
      stk(G.kasse, M.sne, g, cx, 2.52, -0.6, 2.84, 0.06, 0.46, false).rotation.x = -0.09;
      B(MTRAE, cx, 2.49, -0.86, 2.94, 0.1, 0.1, false);
      B(MTRAE, cx, 2.25, 0.96, 2.94, 0.1, 0.1, false);
    };
    const MX = -2.05, GX = 2.05;     // mandelboden til venstre, gløggboden til højre
    bygBod(MX, ROD); bygBod(GX, GRON);

    // ---- skiltene på de to diske. Ét lærred og ét mesh.
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d');
    for (const [y0, tekst, farve] of [[0, 'BRÆNDTE MANDLER', ROD], [256, 'GLØGG', GRON]]) {
      c.fillStyle = '#f4efe2'; c.fillRect(0, y0, 1024, 256);
      c.strokeStyle = farve; c.lineWidth = 13; c.strokeRect(10, y0 + 10, 1004, 236);
      c.fillStyle = farve; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '800 112px Georgia, serif'; c.fillText(tekst, 512, y0 + 130, 900);
    }
    const sTex = new THREE.CanvasTexture(cv); sTex.anisotropy = 4; if ('colorSpace' in sTex) sTex.colorSpace = THREE.SRGBColorSpace;
    const sMat = new THREE.MeshBasicMaterial({ map: sTex }); sMat.userData.sne = true;
    const sP = [], sU = [], sI = [];
    const skiltPaa = (w, h, x, y, z, v0, v1) => {
      const n0 = sP.length / 3;
      for (const [a, bq] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { sP.push(x + a * w / 2, y + bq * h / 2, z); sU.push((a + 1) / 2, bq < 0 ? v0 : v1); }
      sI.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3);
    };
    skiltPaa(1.9, 0.46, MX, 0.62, 0.557, 0.5, 1);    // BRÆNDTE MANDLER
    skiltPaa(1.4, 0.35, GX, 0.62, 0.557, 0, 0.5);    // GLØGG
    { const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sP, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(sU, 2)); sg.setIndex(sI);
      const sm = new THREE.Mesh(sg, sMat); sm.userData.fri = true; g.add(sm); }

    // ---- mandelboden: den store pande med glød, en træramme med kræmmerhuse og en skål sukker
    RC(JERN, MX - 0.35, 1.17, -0.1, 0.46, 0.08);
    RC(KOBBER, MX - 0.35, 1.26, -0.1, 0.44, 0.14);
    stk(new THREE.TorusGeometry(0.44, 0.035, 5, 16), ren(KOBBER), g, MX - 0.35, 1.33, -0.1, 1, 1, 1, false).rotation.x = Math.PI / 2;
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.07 + (i % 4) * 0.08;
      stk(G.lilleKugle, ren(MANDEL), g, MX - 0.35 + Math.cos(a) * r, 1.33, -0.1 + Math.sin(a) * r, 0.04, 0.028, 0.05, false); }
    { const sk = stk(G.cyl, ren(MTRAE), g, MX - 0.35, 1.36, 0.22, 0.016, 0.44, 0.016, false); sk.rotation.set(0.9, 0, 0.5); }   // træskeen ligger i panden
    R(MTRAE, MX + 0.72, 1.2, -0.08, 0.66, 0.16, 0.4);                                   // rammen med kræmmerhuse
    for (let i = 0; i < 5; i++) stk(G.kegle, ren(HVID), g, MX + 0.46 + i * 0.13, 1.33, -0.08 + (i % 2) * 0.12, 0.052, 0.2, 0.052, false).rotation.x = Math.PI;
    RC(HVID, MX + 0.98, 1.2, 0.26, 0.1, 0.14);                                          // skålen med sukker
    RK(MESSING, MX + 0.98, 1.27, 0.26, 0.1, 0.03, 0.1);
    const glod = new THREE.Sprite(glodMat('#ff9a3c', 0.7)); glod.position.set(MX - 0.35, 1.2, -0.1); glod.scale.setScalar(1.5); g.add(glod);

    // ---- gløggboden: kobberkedlen med hane, glassene, skålene med rosiner og mandler og kurven med kanelstænger
    RC(JERN, GX - 0.5, 1.16, -0.12, 0.34, 0.07);
    RC(KOBBER, GX - 0.5, 1.45, -0.12, 0.33, 0.52);
    RC('#8d4a24', GX - 0.5, 1.3, -0.12, 0.335, 0.06);
    RK(KOBBER, GX - 0.5, 1.72, -0.12, 0.17, 0.09, 0.17);
    RC(MESSING, GX - 0.5, 1.78, -0.12, 0.04, 0.05);
    stk(new THREE.TorusGeometry(0.19, 0.018, 4, 12, Math.PI), ren(JERN), g, GX - 0.5, 1.72, -0.12, 1, 1, 1, false).rotation.y = Math.PI / 2;
    { const h = stk(G.cyl, ren(MESSING), g, GX - 0.5, 1.3, 0.14, 0.018, 0.14, 0.018, false); h.rotation.x = Math.PI / 2; }   // hanen
    RC(MESSING, GX - 0.5, 1.26, 0.2, 0.015, 0.1);
    for (let i = 0; i < 6; i++) RC('#e8e4dc', GX + 0.18 + (i % 3) * 0.17, 1.2, -0.2 + Math.floor(i / 3) * 0.24, 0.06, 0.15);   // glassene
    for (const [bx, bz, f] of [[GX + 0.86, 0.24, '#5a3a4a'], [GX + 0.62, 0.3, MANDEL]]) {   // skålene med rosiner og mandler
      RC(HVID, bx, 1.18, bz, 0.11, 0.1);
      for (let i = 0; i < 5; i++) { const a = i * 1.3; stk(G.lilleKugle, ren(f), g, bx + Math.cos(a) * 0.045, 1.24, bz + Math.sin(a) * 0.045, 0.028, 0.022, 0.03, false); }
    }
    RC(MTRAE, GX - 0.95, 1.2, 0.26, 0.1, 0.14);                                         // kurven med kanelstænger
    for (let i = 0; i < 5; i++) { const s = stk(G.cyl, ren('#8a5a33'), g, GX - 0.95 + (i - 2) * 0.022, 1.36, 0.26, 0.014, 0.26, 0.014, false); s.rotation.set(0.12 * (i - 2), 0, 0.1 * (i - 2)); }

    // ---- et lille pyntet juletræ mellem boderne og en lyskæde fra tag til tag
    stk(G.cyl, tm(MTRAE), g, 0, 0.16, -0.1, 0.26, 0.32, 0.26);
    stk(new THREE.TorusGeometry(0.27, 0.025, 4, 14), tm(JERN), g, 0, 0.28, -0.1, 1, 1, 1, false).rotation.x = Math.PI / 2;
    for (let i = 0; i < 4; i++) { const r = 0.42 - i * 0.09; stk(G.kegle, tm(GRAN), g, 0, 0.56 + i * 0.36, -0.1, r, 0.6, r); }
    stk(new THREE.OctahedronGeometry(1, 0), tm(MESSING), g, 0, 1.78, -0.1, 0.1, 0.14, 0.05, false);
    for (let i = 0; i < 8; i++) { const a = i * 1.9, rr = 0.3 - i * 0.025;
      stk(G.lilleKugle, tm(i % 2 ? ROD : MESSING), g, Math.cos(a) * rr, 0.62 + i * 0.13, -0.1 + Math.sin(a) * rr, 0.055, 0.055, 0.055, false); }
    const paerer = [], NP = lav ? 7 : 13;
    for (let i = 0; i < NP; i++) { const u = i / (NP - 1), x = MX + 1.2 + u * (GX - 1.2 - (MX + 1.2));
      const s = new THREE.Sprite(glodMat(['#ffd27a', '#ff8d6b', '#ffe3a8', '#9fe08a'][i % 4], 0.9));
      s.position.set(x, 2.28 - Math.sin(u * Math.PI) * 0.45, 0.9); s.scale.setScalar(0.27); g.add(s); paerer.push(s); }

    // ---- ståbordet foran boderne
    stk(G.cyl, tm(MTRAE), g, 0.5, 0.5, 2.9, 0.06, 1.0, 0.06);
    stk(G.cyl, tm(MTRAE), g, 0.5, 1.02, 2.9, 0.42, 0.06, 0.42);
    stk(G.cyl, tm(JERN), g, 0.5, 0.03, 2.9, 0.3, 0.06, 0.3, false);
    for (const [bx, bz] of [[0.34, 2.78], [0.66, 3.0]]) { RC('#e8e4dc', bx, 1.13, bz, 0.06, 0.16); RC('#7a2230', bx, 1.19, bz, 0.052, 0.05); }

    colCirc(...e.ver(MX, 0), 1.5, 2.4);
    colCirc(...e.ver(GX, 0), 1.5, 2.4);
    colCirc(...e.ver(0, -0.1), 0.5, 2.0);
    colCirc(...e.ver(0.5, 2.9), 0.5, 1.1);

    // ---- folkene: de to sælgere, et par ved ståbordet og en mor med et barn ved panden
    const HV = '#f4f1ea';
    const ske = (sh, part, m, el) => { part(new THREE.CylinderGeometry(0.014, 0.019, 0.52, 6), m('#a8794c'), el, 0, -0.5, 0.06, 0); };
    const mSael = placer(demonstrant({ coat: '#7a2a24', trousers: '#2b2a30', skin: '#f2c6a4', hair: '#6b4a2f', kvinde: true, hairStyle: 'knold', scale: 0.99,
      hue: [strikhue(GRAN, GRAN, HV, MESSING)], ansigt: [kinder()], toej: [forklaede('#f1e6d6', ROD), halstoerklaede(MESSING, '#7a2a24')],
      vanter: [MESSING], stoevle: ['#3a2a20'], arm: [null, ske], boej: [0.9, 0.8] }), g, MX - 0.2, -1.0, 0);
    const gSael = placer(demonstrant({ coat: '#2b4f3a', trousers: '#2b2a30', skin: '#c98d62', hair: '#2b2420', hairStyle: 'kort', scale: 1.04,
      hue: [strikhue(ROD, HV, HV, MESSING)], ansigt: [skaeg('#2b2420', false)], toej: [forklaede('#e8dcc6', MTRAE), halstoerklaede(ROD, '#2b4f3a')],
      vanter: ['#e9bd99'], stoevle: ['#2a1d14'], arm: [null, krus('#e8e4dc')], boej: [1.1, 1.3] }), g, GX - 0.1, -1.0, 0);
    const g1 = placer(demonstrant({ coat: '#8a2a2a', trousers: '#2b2a30', skin: '#f4d2b8', hair: '#b4612f', kvinde: true, long: true, hairStyle: 'lang', scale: 0.97, ben: -1,
      hue: [pelshue('#5b4636', '#d9cdb6')], ansigt: [kinder()], toej: [knapper(MESSING, [0.88, 1.02, 1.16, 1.3], [-0.06, 0.06]), halstoerklaede('#e0a63a', '#8a2a2a')],
      vanter: [HV, ROD], stoevle: ['#1f1b1a', '#e8dcc6'], boej: [1.0, 1.4], arm: [null, krus('#7a2230')] }), g, -0.25, 3.15, 2.0);
    const g2 = placer(demonstrant({ coat: '#2f5fa8', trousers: '#2d3340', skin: '#7d4f36', hair: '#1f1a18', hairStyle: 'kort', scale: 1.05, ben: 1, dyneaerme: true,
      hue: [strikhue('#e0a63a', '#e0a63a', HV, ROD)], ansigt: [skaeg('#1f1a18')], toej: [dyne('#2f5fa8', [0.93, 1.06, 1.19, 1.32, 1.45]), lynlaas('#1d2a44', 0.9, 1.6, 0.024)],
      vanter: ['#e0a63a', ROD], stoevle: ['#5a3a24', '#e8dcc6'], boej: [1.3, 1.5], arm: [null, krus('#7a2230')] }), g, 1.3, 2.75, -2.1);
    const mor = placer(demonstrant({ coat: '#6a3a5a', trousers: '#2b2a30', skin: '#f4d2b8', hair: '#a8794c', kvinde: true, long: true, hairStyle: 'bob', scale: 0.96,
      hue: [strikhue('#d9d2c2', '#d9d2c2', ROD, ROD)], toej: [knapper('#e8dcc6', [0.9, 1.05, 1.2, 1.35]), baelte('#4a2a40', MESSING, 1.1), halstoerklaede('#e0a63a', '#6a3a5a')],
      vanter: [ROD, HV], stoevle: ['#2a1d14', '#e8dcc6'], boej: [1.1, 1.1] }), g, MX - 1.45, 1.15, 2.2);
    const barn = placer(demonstrant({ coat: '#e0a63a', trousers: '#2f5fa8', skin: '#f4d2b8', hair: '#d9c08a', barn: true, hairStyle: 'hestehale', kvinde: true, dyneaerme: true,
      hue: [strikhue(ROD, HV, HV, HV)], toej: [dyne('#e0a63a', [0.98, 1.12, 1.26, 1.4]), lynlaas('#2f5fa8', 0.9, 1.58, 0.024)],
      vanter: ['#2f5fa8', HV], stoevle: [ROD, HV], boej: [0.9, 0.6] }), g, MX - 0.95, 0.95, 2.5);
    for (const [x, z] of [[MX - 0.2, -1.0], [GX - 0.1, -1.0], [-0.25, 3.15], [1.3, 2.75], [MX - 1.45, 1.15], [MX - 0.95, 0.95]]) colCirc(...e.ver(x, z), 0.4, 2.0);

    // ---- dampen fra panden, kedlen og de fire glas
    const ND = lav ? 12 : 18, dPos = new Float32Array(ND * 3), dFarve = new Float32Array(ND * 4);
    for (let i = 0; i < ND; i++) dFarve.set([0.94, 0.96, 0.99, 0], i * 4);
    const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3)); dGeo.setAttribute('color', new THREE.BufferAttribute(dFarve, 4));
    const damp = new THREE.Points(dGeo, new THREE.PointsMaterial({ size: 0.26, map: TX.glow, transparent: true, depthWrite: false, vertexColors: true }));
    damp.frustumCulled = false; damp.userData.fri = true; g.add(damp);
    const tw = new THREE.Vector3();
    const sat = (k, x, y, z, a) => { if (k >= ND) return k; dPos[k * 3] = x; dPos[k * 3 + 1] = y; dPos[k * 3 + 2] = z; dFarve[k * 4 + 3] = a; return k + 1; };
    const satW = (k, w, a) => { g.worldToLocal(w); return sat(k, w.x, w.y, w.z, a); };
    const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), qC = new THREE.Quaternion(), eu = new THREE.Euler();
    function lodret(f, i, rx) {   // glasset i hånden står lodret, drejet den vej personen vender
      const h = f.elbows[i].userData.hold; if (!h) return;
      h.parent.updateWorldMatrix(true, false); h.parent.getWorldQuaternion(qA).invert(); f.root.getWorldQuaternion(qB);
      h.quaternion.copy(qA.multiply(qB).multiply(qC.setFromEuler(eu.set(rx, 0, 0))));
    }
    let sydT = 0, raabt = false;

    return (t, dt, pos) => {
      const dI = Math.hypot(pos.x - e.x, pos.z - e.z), naer = dI < 9;
      const vol = Math.max(0, 1 - dI / 16) ** 1.6;
      if (vol > 0.03 && H.sus) { sydT -= dt; if (sydT <= 0) { sydT = 0.5 + Math.random() * 0.35; H.sus(0.9, 0.012 * vol, 5200, 0.6, 4200); } }
      if (dI < 7 && !raabt) { raabt = true; H.toast?.('Gløgg og brændte mandler. Et glas og en pose, så er der varme til resten af turen.'); }
      if (dI > 15) raabt = false;
      glod.material.opacity = 0.52 + Math.sin(t * 7.1) * 0.09 + Math.sin(t * 12.7) * 0.06;
      glod.scale.setScalar(1.4 + Math.sin(t * 5.3) * 0.1);
      paerer.forEach((s, i) => { s.material.opacity = 0.7 + Math.sin(t * 1.9 + i * 1.5) * 0.18 + Math.sin(t * 5.3 + i) * 0.06; });
      let k = 0;
      // mandelsælgeren rører i panden
      mSael.arms[1].rotation.x = -0.8 + Math.sin(t * 3.0) * 0.2; mSael.arms[1].rotation.z = 0.28 + Math.cos(t * 3.0) * 0.14;
      mSael.arms[0].rotation.x = -0.35 + Math.sin(t * 0.7) * 0.04;
      mSael.g.rotation.x = 0.13 + Math.sin(t * 0.6) * 0.03; mSael.g.rotation.z = Math.sin(t * 0.9) * 0.02;
      mSael.head.rotation.set(0.3 + Math.sin(t * 0.5) * 0.05, Math.sin(t * 0.33) * 0.22, 0);
      // gløggsælgeren tapper et glas og rækker det frem, når Ida er tæt på
      const cy = (t * 0.1) % 1, tap = ramp(cy, 0.05, 0.14) * (1 - ramp(cy, 0.46, 0.56)), frem = Math.max(ramp(cy, 0.62, 0.72) * (1 - ramp(cy, 0.94, 1)), naer ? 0.8 : 0);
      gSael.arms[1].rotation.x = lerp(lerp(-0.5, -0.95, tap), -1.35, frem);
      gSael.arms[1].rotation.z = lerp(lerp(0.2, 0.42, tap), 0.05 + Math.sin(t * 6) * 0.05 * (naer ? 1 : 0), frem);
      gSael.arms[0].rotation.x = -0.3 - tap * 0.25;
      gSael.g.rotation.x = 0.08 + tap * 0.08; gSael.g.rotation.z = Math.sin(t * 0.8 + 1) * 0.02;
      gSael.head.rotation.set(0.26 - frem * 0.18, lerp(-0.3, 0.1, frem) + Math.sin(t * 0.4) * 0.1, 0);
      lodret(gSael, 1, 0);
      // parret ved ståbordet: de drikker, puster og snakker
      for (const [i, f] of [g1, g2].entries()) {
        const p = i * 2.6, drik = Math.max(0, Math.sin(t * 0.3 + p)) ** 6, pust = Math.max(0, Math.sin(t * 0.44 + p * 1.7)) ** 8;
        f.arms[1].rotation.x = lerp(-0.55, -1.45, drik) - pust * 0.1;
        f.arms[1].rotation.z = lerp(0.12, -0.04, drik) * (i ? -1 : 1);
        f.arms[0].rotation.x = -0.4 + Math.sin(t * 0.8 + p) * 0.05;
        f.g.rotation.z = Math.sin(t * 0.85 + p) * 0.022; f.g.rotation.x = 0.02 - drik * 0.06;
        f.head.rotation.set(0.05 - drik * 0.22 + pust * 0.05, (i ? -0.5 : 0.5) + Math.sin(t * 0.37 + p) * 0.12, 0);
        lodret(f, 1, -drik * 1.0);
        const h = f.elbows[1].userData.hold;
        if (h) for (let n = 0; n < 2; n++) { const kk = (t * 0.5 + n / 2 + p) % 1;
          h.localToWorld(tw.set(0, 0.09, 0.045)); tw.y += kk * 0.3; tw.x += Math.sin(t * 2 + n * 2 + p) * 0.03 * kk;
          k = satW(k, tw, Math.sin(kk * Math.PI) * 0.15); }
      }
      // moren kigger på panden, og barnet hopper og peger
      mor.g.rotation.z = Math.sin(t * 0.7 + 1) * 0.025;
      mor.head.rotation.set(0.12, -0.3 + Math.sin(t * 0.4) * 0.2, 0);
      mor.arms[0].rotation.x = -0.25; mor.arms[1].rotation.x = -0.3 + Math.sin(t * 0.6) * 0.04;
      const hop = Math.max(0, Math.sin(t * 5.2)) ** 2;
      barn.g.position.y = hop * 0.11; barn.g.rotation.z = Math.sin(t * 1.4) * 0.04;
      barn.arms[1].rotation.x = -1.5 - hop * 0.25; barn.arms[1].rotation.z = -0.18;
      barn.arms[0].rotation.z = 0.3 + hop * 0.5;
      barn.head.rotation.set(-0.2 - hop * 0.1, -0.1 + Math.sin(t * 0.9) * 0.1, 0);
      // damp fra panden og fra kedlen
      for (let n = 0; n < (lav ? 3 : 4); n++) { const kk = (t * 0.32 + n / 4) % 1;
        k = sat(k, MX - 0.35 + Math.sin(kk * 6 + n * 2) * 0.12, 1.38 + kk * 1.0, -0.1 + kk * 0.12, Math.sin(kk * Math.PI) * 0.3); }
      for (let n = 0; n < 3; n++) { const kk = (t * 0.36 + n / 3) % 1;
        k = sat(k, GX - 0.5 + Math.sin(t * 1.6 + n * 2) * 0.06 * kk, 1.8 + kk * 0.8, -0.12 + kk * 0.07, Math.sin(kk * Math.PI) * 0.22); }
      for (let n = 0; n < 2; n++) { const kk = (t * 0.45 + n / 2) % 1;   // de to glas på ståbordet
        k = sat(k, 0.34 + n * 0.32 + Math.sin(t * 1.9 + n * 3) * 0.03 * kk, 1.24 + kk * 0.34, 2.78 + n * 0.22, Math.sin(kk * Math.PI) * 0.14); }
      while (k < ND) k = sat(k, 0, -9, 0, 0);
      dGeo.attributes.position.needsUpdate = true; dGeo.attributes.color.needsUpdate = true;
    };
  });

  // ---------------------------------------------------------------- 13. Juletræssalget på Slotspladsen
  // Et stativ af brædder med femten grantræer stillet op mod sig, en bunke afsavede grene i sneen, en savbuk med en
  // stamme på, en nettemaskine med orange tragt og en olietønde, der er tændt op i, så der er lys og varme.
  // Sælgeren saver enden af stammen, retter sig op og tramper i sneen. Når Ida kommer, løfter han i stedet et træ op
  // og drejer det langsomt rundt, som når man skal se, om det er fyldt hele vejen rundt. En kunde står og kigger med,
  // lægger hovedet på skrå og peger.
  // Det ligger lige nord for faren, der slæber på det alt for store træ, så det ser ud, som om han kommer derfra.
  // Ydelse: træerne og stativet bliver lagt sammen til få meshes, ilden er sprites, og røgen er ét punktsæt.
  scene(88, -29, Math.PI, (g, e) => {
    const GRAN = '#1f5a37', GRANM = '#17422a', TRAE = '#7a4f2e', MTRAE = '#4a3323', JERN = '#3a3c40';
    const ORANGE = '#d86a1c', ROD = '#b3262a', HVID = '#f4f1ea', MESSING = '#d9b25a';
    const B = (farve, x, y, z, sx, sy, sz, skyg = true) => stk(G.kasse, tm(farve), g, x, y, z, sx, sy, sz, skyg);
    const C = (farve, x, y, z, r, h, skyg = true) => stk(G.cyl, tm(farve), g, x, y, z, r, h, r, skyg);

    // ---- stativet af brædder, som træerne står op ad
    for (const s of [-1, 1]) {
      B(MTRAE, s * 3.15, 0.78, -0.5, 0.12, 1.56, 0.12);
      B(MTRAE, s * 2.75, 0.52, -0.1, 0.1, 0.1, 0.95).rotation.x = -0.72;
    }
    B(MTRAE, 0, 1.48, -0.5, 6.5, 0.11, 0.13);
    B(MTRAE, 0, 0.92, -0.52, 6.5, 0.08, 0.1);
    B(MTRAE, 0, 0.07, -0.12, 6.4, 0.14, 0.8);      // bundbrættet, træerne står på
    // ---- femten træer stillet op mod stativet, i forskellig højde og fylde
    for (let i = 0; i < 15; i++) {
      const x = -2.95 + i * 0.42, h = 1.9 + ((i * 7) % 5) * 0.22, br = 0.42 + ((i * 3) % 4) * 0.05;
      const lu = (i % 2 ? 1 : -1) * 0.05;
      C(MTRAE, x, 0.3, 0.02, 0.055, 0.5, false);
      for (let k = 0; k < 3; k++) { const r = br * (1 - k * 0.22), kh = h * 0.46;
        const t = stk(G.kegle, tm(k === 2 ? GRANM : GRAN), g, x - (0.26 + k * 0.1) * 0.0, 0.62 + k * h * 0.27, 0.02 - (0.62 + k * h * 0.27 - 0.62) * 0.3, r, kh, r);
        t.rotation.set(0.3, lu, 0);
      }
    }
    // ---- bunken af afsavede grene og en stak net i sneen
    for (let i = 0; i < 7; i++) { const a = i * 1.9;
      stk(G.kegle, tm(GRANM), g, -3.9 + Math.cos(a) * 0.4, 0.12 + (i % 3) * 0.08, 1.0 + Math.sin(a) * 0.35, 0.16, 0.6, 0.16, false).rotation.set(1.5, a, 0.3); }
    // ---- savbukken med en stamme på
    for (const sz of [-0.3, 0.3]) for (const s of [-1, 1]) B(TRAE, 2.5 + s * 0.26, 0.3, 1.5 + sz, 0.08, 0.64, 0.08).rotation.z = s * 0.38;
    B(TRAE, 2.5, 0.58, 1.5, 0.74, 0.07, 0.72, false);
    C(MTRAE, 2.5, 0.68, 1.5, 0.11, 1.5).rotation.z = Math.PI / 2;
    for (let i = 0; i < 4; i++) stk(G.kegle, tm(GRANM), g, 3.35, 0.14, 1.3 + i * 0.12, 0.1, 0.34, 0.1, false).rotation.set(1.5, i * 1.2, 0);
    // ---- nettemaskinen med den orange tragt, som træerne bliver trukket igennem
    for (const s of [-1, 1]) B(JERN, -2.3 + s * 0.34, 0.42, 1.6, 0.07, 0.84, 0.07);
    B(JERN, -2.3, 0.84, 1.6, 0.85, 0.07, 0.3, false);
    { const tr = stk(G.kegle, tm(ORANGE), g, -2.3, 1.16, 1.6, 0.42, 0.6, 0.42); tr.rotation.x = Math.PI / 2; }
    C(ORANGE, -2.3, 1.16, 1.32, 0.17, 0.3, false).rotation.x = Math.PI / 2;
    // ---- olietønden, der er tændt op i, så der er lys og varme ved boden
    C(JERN, 0.9, 0.44, 2.5, 0.37, 0.88);
    for (const y of [0.22, 0.66]) stk(new THREE.TorusGeometry(0.375, 0.03, 4, 14), tm('#2a2c30'), g, 0.9, y, 2.5, 1, 1, 1, false).rotation.x = Math.PI / 2;
    const flammer = [];
    for (let i = 0; i < 5; i++) { const a = i * 1.26;
      const f = stk(G.kegle, tm(i % 2 ? '#ff8a2b' : '#ffd05a'), g, 0.9 + Math.cos(a) * 0.14, 1.02, 2.5 + Math.sin(a) * 0.14, 0.11, 0.42, 0.11, false);
      f.userData.fri = true; flammer.push({ f, a }); }
    const baal = new THREE.Sprite(glodMat('#ff9a3c', 0.8)); baal.position.set(0.9, 1.0, 2.5); baal.scale.setScalar(1.7); g.add(baal);
    // ---- skiltet over stativet
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const c = cv.getContext('2d');
    c.fillStyle = '#f4efe2'; c.fillRect(0, 0, 1024, 256);
    c.strokeStyle = GRAN; c.lineWidth = 14; c.strokeRect(12, 12, 1000, 232);
    c.fillStyle = GRAN; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '800 118px Georgia, serif'; c.fillText('JULETRÆER', 512, 132, 900);
    const sTex = new THREE.CanvasTexture(cv); sTex.anisotropy = 4; if ('colorSpace' in sTex) sTex.colorSpace = THREE.SRGBColorSpace;
    const sMat = new THREE.MeshBasicMaterial({ map: sTex }); sMat.userData.sne = true;
    { const sg = new THREE.PlaneGeometry(2.3, 0.56); const sm = new THREE.Mesh(sg, sMat);
      sm.position.set(0, 2.78, -0.42); sm.userData.fri = true; g.add(sm); }
    B(MTRAE, 0, 2.78, -0.5, 2.5, 0.68, 0.08);
    for (const s of [-1, 1]) B(MTRAE, s * 0.9, 1.98, -0.5, 0.09, 1.0, 0.09, false);

    colCirc(...e.ver(0, -0.3), 3.4, 2.4);
    colCirc(...e.ver(2.5, 1.5), 0.8, 0.9);
    colCirc(...e.ver(-2.3, 1.6), 0.6, 1.4);
    colCirc(...e.ver(0.9, 2.5), 0.5, 1.0);

    // ---- sælgeren bag savbukken og en kunde, der kigger på træerne
    const HV = '#f4f1ea';
    const sav = (sh, part, m, el) => { part(new THREE.BoxGeometry(0.5, 0.11, 0.016), m('#c9ccd2'), el, 0, -0.42, 0.14, 0); part(new THREE.BoxGeometry(0.1, 0.07, 0.05), m(MTRAE), el, -0.22, -0.42, 0.14, 0); };
    const saelger = placer(demonstrant({ coat: '#2b4f3a', trousers: '#2b2f36', skin: '#c98d62', hair: '#4a3a2a', hairStyle: 'kort', scale: 1.04,
      hue: [strikhue(ROD, HV, HV, MESSING)], ansigt: [skaeg('#4a3a2a', false), kinder()],
      toej: [forklaede('#d9cdb6', MTRAE), lommer('#234233', 1.0), halstoerklaede(MESSING, '#2b4f3a')],
      vanter: ['#3a2a20'], stoevle: ['#2a1d14'], arm: [null, sav], boej: [1.0, 0.7] }), g, 2.45, 2.45, 0.1);
    const kunde = placer(demonstrant({ coat: '#5a3a6a', trousers: '#2b2a30', skin: '#f4d2b8', hair: '#8a6a4a', kvinde: true, long: true, hairStyle: 'bob', scale: 0.97, ben: -1,
      hue: [pelshue('#4a3a2c', '#d9cdb6')], ansigt: [kinder()], toej: [knapper(MESSING, [0.9, 1.04, 1.18, 1.32]), halstoerklaede(ROD, HV)],
      vanter: [HVID, ROD], stoevle: ['#2a1d14', '#e8dcc6'], boej: [1.0, 1.0] }), g, -0.9, 2.3, 0.35);
    for (const [x, z] of [[2.45, 2.45], [-0.9, 2.3]]) colCirc(...e.ver(x, z), 0.4, 2.0);

    // ---- det træ, sælgeren løfter op og drejer rundt
    const loeft = new THREE.Group(); loeft.position.set(1.5, 0, 1.9); loeft.visible = false; loeft.userData.fri = true; g.add(loeft);
    stk(G.cyl, tm(MTRAE), loeft, 0, 0.22, 0, 0.06, 0.44, 0.06, false);
    for (let k = 0; k < 3; k++) { const r = 0.5 * (1 - k * 0.22); stk(G.kegle, tm(k === 2 ? GRANM : GRAN), loeft, 0, 0.75 + k * 0.6, 0, r, 1.0, r, false); }

    // ---- røgen fra tønden
    const ND = lav ? 5 : 8, dPos = new Float32Array(ND * 3), dFarve = new Float32Array(ND * 4);
    for (let i = 0; i < ND; i++) dFarve.set([0.86, 0.86, 0.88, 0], i * 4);
    const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3)); dGeo.setAttribute('color', new THREE.BufferAttribute(dFarve, 4));
    const roeg = new THREE.Points(dGeo, new THREE.PointsMaterial({ size: 0.9, map: TX.glow, transparent: true, depthWrite: false, vertexColors: true }));
    roeg.frustumCulled = false; roeg.userData.fri = true; g.add(roeg);
    let savT = 0, raabt = false;

    return (t, dt, pos) => {
      const dI = Math.hypot(pos.x - e.x, pos.z - e.z), naer = dI < 11;
      const vol = Math.max(0, 1 - dI / 18) ** 1.6;
      // ilden blafrer, og der ryger fra tønden
      baal.material.opacity = 0.62 + Math.sin(t * 6.3) * 0.1 + Math.sin(t * 11.9) * 0.07;
      baal.scale.setScalar(1.6 + Math.sin(t * 4.7) * 0.14);
      for (const [i, fl] of flammer.entries()) { fl.f.scale.y = 0.34 + Math.abs(Math.sin(t * (5 + i) + fl.a)) * 0.22; fl.f.rotation.z = Math.sin(t * 3 + i) * 0.14; }
      for (let n = 0; n < ND; n++) { const k = (t * 0.22 + n / ND) % 1;
        dPos[n * 3] = 0.9 + Math.sin(k * 5 + n * 2) * 0.3 * k; dPos[n * 3 + 1] = 1.2 + k * 2.4; dPos[n * 3 + 2] = 2.5 + k * 0.3;
        dFarve[n * 4 + 3] = Math.sin(k * Math.PI) * 0.16; }
      dGeo.attributes.position.needsUpdate = true; dGeo.attributes.color.needsUpdate = true;
      // sælgerens runde: saver, retter sig op og tramper, og løfter et træ op, når Ida er tæt på
      const T = 11, tt = t % T;
      const saver = ramp(tt, 0.3, 0.8) * (1 - ramp(tt, 4.4, 4.9));
      const tramp = ramp(tt, 5.1, 5.4) * (1 - ramp(tt, 6.3, 6.7));
      const viser = Math.max(ramp(tt, 7.0, 7.6) * (1 - ramp(tt, 10.4, 10.9)), naer ? 0.85 : 0);
      if (vol > 0.03 && H.sus && saver > 0.4) { savT -= dt; if (savT <= 0) { savT = 0.42; H.sus(0.35, 0.02 * vol, 1700, 1.4, 1400); } }
      if (dI < 8 && !raabt) { raabt = true; H.toast?.('Lige skåret i morges. Rødgran til 250, nordmannsgran til 400, og net er med i prisen.'); }
      if (dI > 16) raabt = false;
      const sx = Math.sin(t * 7.5) * saver;
      saelger.arms[1].rotation.x = lerp(lerp(-0.9 + sx * 0.3, -0.6, tramp), -0.25, viser);   // saven hænger ned, mens han viser træet frem
      saelger.arms[1].rotation.z = lerp(0.2 + sx * 0.1, 0.18, viser);
      saelger.arms[0].rotation.x = lerp(lerp(-1.0, -0.5, tramp), -1.75, viser);
      saelger.arms[0].rotation.z = lerp(-0.2, 0.26, viser);
      saelger.g.rotation.x = 0.1 + saver * 0.28 - viser * 0.1;
      saelger.g.position.y = tramp * Math.max(0, Math.sin(t * 7)) * 0.05;
      saelger.root.rotation.y = 0.1 + viser * 0.9;
      saelger.head.rotation.set(lerp(0.35 * saver, -0.1, viser), Math.sin(t * 0.4) * 0.2 - viser * 0.35, 0);
      // træet bliver løftet op og drejet langsomt rundt
      loeft.visible = viser > 0.02;
      if (loeft.visible) { loeft.position.set(1.72, 0.1 + viser * 0.78, 2.3); loeft.rotation.y = t * 0.8; loeft.rotation.z = (1 - viser) * 0.6 - 0.07 + Math.sin(t * 1.6) * 0.03; loeft.scale.setScalar(0.9 + viser * 0.08); }
      // kunden lægger hovedet på skrå, peger og flytter vægten
      const peger = Math.max(0, Math.sin(t * 0.27)) ** 3;
      kunde.g.rotation.z = Math.sin(t * 0.8) * 0.03; kunde.g.position.x = Math.sin(t * 0.8) * 0.012;
      kunde.arms[1].rotation.x = lerp(-0.35, -1.6, peger); kunde.arms[1].rotation.z = lerp(0.1, -0.25, peger);
      kunde.arms[0].rotation.x = -0.3;
      kunde.head.rotation.set(-0.12 + Math.sin(t * 0.5) * 0.06, -0.5 + Math.sin(t * 0.31) * 0.45, 0.22 * Math.sin(t * 0.37));
      kunde.root.rotation.y = 0.35 + (naer ? Math.sin(t * 0.3) * 0.2 : 0);
    };
  });

  // ---------------------------------------------------------------- 14. De to nisser og den alt for store snebold
  // To nisser skubber en snebold, der er blevet for stor. De læner sig ind i den med begge arme og flytter den en lille
  // smule for hvert ryk, og bag den ligger en rende med en vold af sammenskrabet sne langs siderne. Bolden er kantet
  // som en rigtig rullet snesten, og kviste og småsten sidder i overfladen, så man kan se, at den ruller.
  // Når Ida kommer tæt på, giver de slip og vinker. Bolden triller langsomt tilbage over tæerne på dem, og de hopper
  // bagud. Så tager de fat igen.
  // Ydelse: bolden og sporet er få meshes, og de to nisser bruger de samme figurer som resten af spillet.
  scene(74, -32, 0.6, (g, e) => {
    const HV = '#f4f1ea', SNE = '#eaf2ff', SKYGGE = '#dde4ee', KVIST = '#4a3323';
    // en kold, lysende sne, så bolden ikke bliver gullig i aftenlyset, og kantede flader i stedet for en glat kugle
    const sneMat = tm(SNE).clone(); sneMat.flatShading = true; sneMat.userData.sne = true;
    sneMat.emissive = new THREE.Color('#5f6f8c'); sneMat.emissiveIntensity = 0.3;
    // ---- renden, bolden har trykket i sneen, med en lav vold af sammenskrabet sne langs siderne
    stk(G.kasse, tm(SKYGGE), g, 0.2, 0.012, 0, 7.2, 0.022, 1.5, false);
    for (const sd of [-1, 1]) for (let i = 0; i < 20; i++) { const u = i / 19;
      const kl = stk(G.lilleKugle, sneMat, g, -3.3 + u * 7.0, 0.035, sd * (0.8 + Math.sin(i * 2.3) * 0.06), 0.24 + (i % 3) * 0.04, 0.07 + (i % 2) * 0.02, 0.1, false);
      kl.rotation.y = Math.sin(i * 1.7) * 0.5; }
    for (let i = 0; i < 11; i++) stk(G.lilleKugle, sneMat, g, -3.1 + i * 0.62, 0.03, (i % 2 ? 1 : -1) * (0.35 + (i % 3) * 0.12), 0.09, 0.04, 0.09, false);

    // ---- snebolden: en kantet snesten, rullet skæv, med kviste og småsten siddende i overfladen
    const RB = 0.82;
    const stenGeo = (() => {
      const geo = new THREE.IcosahedronGeometry(RB, 2), p = geo.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i); const n = v.clone().normalize();
        const f = 1 + 0.085 * Math.sin(n.x * 3.1 + 1.2) * Math.sin(n.y * 3.7 + 0.4) * Math.sin(n.z * 2.9 + 2.1)
                    + 0.05 * Math.sin(n.x * 7.3 + 0.6) * Math.sin(n.z * 6.1 + 1.1);
        p.setXYZ(i, v.x * f, v.y * f * 0.93, v.z * f * 1.04);
      }
      geo.computeVertexNormals(); return geo;
    })();
    const bold = new THREE.Group(); bold.position.set(0, RB, 0); bold.userData.fri = true; g.add(bold);
    { const m = new THREE.Mesh(stenGeo, sneMat); m.castShadow = true; m.receiveShadow = true; bold.add(m); }
    for (const [a2, b2] of [[0.7, 0.5], [3.4, -0.45], [5.1, 0.15]]) {
      const r = RB * 0.86, kv = stk(G.cyl, tm(KVIST), bold, Math.cos(b2) * Math.cos(a2) * r, Math.sin(b2) * r, Math.cos(b2) * Math.sin(a2) * r, 0.018, 0.42, 0.018, false);
      kv.lookAt(0, 0, 0); kv.rotateX(Math.PI / 2); }
    for (const [a2, b2, st] of [[1.4, 0.3, 0.06], [4.2, -0.7, 0.05], [2.6, 0.9, 0.045]]) { const r = RB * 0.93;
      stk(G.lilleKugle, tm('#6e7580'), bold, Math.cos(b2) * Math.cos(a2) * r, Math.sin(b2) * r, Math.cos(b2) * Math.sin(a2) * r, st, st * 0.7, st, false); }
    saml(bold);

    // ---- de to nisser, der skubber
    const nissehue = (farve, kant) => (g2, head, part, m) => {
      part(new THREE.TorusGeometry(0.15, 0.04, 6, 18), m(kant), head, 0, 0.11, -0.01).rotation.x = Math.PI / 2;
      const k = new THREE.Group(); k.position.set(0, 0.12, -0.01); k.rotation.x = -0.45; head.add(k);
      part(new THREE.ConeGeometry(0.15, 0.34, 16), m(farve), k, 0, 0.17, 0);
      const spids = new THREE.Group(); spids.position.set(0, 0.32, 0); spids.rotation.x = -0.9; k.add(spids);
      part(new THREE.ConeGeometry(0.06, 0.22, 10), m(farve), spids, 0, 0.1, 0);
      part(new THREE.SphereGeometry(0.055, 10, 8), m(kant), spids, 0, 0.22, 0);
    };
    const bygNisse = (frakke, hue, vante) => demonstrant({ coat: frakke, trousers: '#5a4a3a', skin: '#f2c6a4', hair: HV, bryn: '#e8e4da', hairStyle: 'kort', scale: 0.66,
      grupper: f => [f.g, f.head, ...f.arms, ...f.hips],
      hue: [nissehue(hue, HV)], ansigt: [skaeg(HV), kinder('#e98a80')],
      toej: [halstoerklaede(hue, HV), baelte('#3a2a20', '#d9b25a', 1.08), knapper('#3a2a20', [0.98, 1.13, 1.28])],
      vanter: [vante, HV], stoevle: ['#3a2a20'], boej: [1.0, 1.0] });
    const n1 = placer(bygNisse('#7c838a', '#c22a2f', '#c22a2f'), g, -1.45, -0.46, Math.PI / 2);
    const n2 = placer(bygNisse('#5a6a58', '#2f7f4a', '#2f7f4a'), g, -1.45, 0.46, Math.PI / 2);
    const NISSER = [n1, n2];
    colCirc(...e.ver(0, 0), 1.1, 1.8);
    for (const z of [-0.46, 0.46]) colCirc(...e.ver(-1.45, z), 0.35, 1.3);

    // ---- sneen, der ryger af bolden, når den ruller
    const ND = lav ? 6 : 10, dPos = new Float32Array(ND * 3), dFarve = new Float32Array(ND * 4);
    for (let i = 0; i < ND; i++) dFarve.set([1, 1, 1, 0], i * 4);
    const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3)); dGeo.setAttribute('color', new THREE.BufferAttribute(dFarve, 4));
    const fnug = new THREE.Points(dGeo, new THREE.PointsMaterial({ size: 0.14, map: TX.glow, transparent: true, depthWrite: false, vertexColors: true }));
    fnug.frustumCulled = false; fnug.userData.fri = true; g.add(fnug);

    let att = 0, bx = -1.4, sidst = -1.4, rul = 0, hopT = 9;
    return (t, dt, pos) => {
      const naer = Math.hypot(pos.x - e.x, pos.z - e.z) < 9;
      const fA = att;
      att += ((naer ? 1 : 0) - att) * (1 - Math.exp(-dt * 2.6));
      if (att > 0.5 && fA <= 0.5) hopT = 0;
      hopT += dt;
      // rykkene: fire skub frem, og så glider bolden lidt tilbage igen
      const T = 13, tt = t % T;
      const skub = Math.max(0, Math.sin(tt * 1.5)) ** 2 * (1 - ramp(tt, 9.0, 9.6));
      const frem = ramp(tt, 0.4, 9.0) * 2.9 - ramp(tt, 9.6, 12.4) * 2.9;
      // når Ida kommer, giver de slip, og bolden triller tilbage over tæerne på dem
      const maal = -1.4 + frem - att * 1.25;
      bx += (maal - bx) * (1 - Math.exp(-dt * (att > 0.5 ? 1.6 : 6)));
      const dx = bx - sidst; rul -= dx / RB; sidst = bx;
      bold.position.set(bx, RB - 0.1, 0);
      bold.rotation.set(0, 0, 0); bold.rotateZ(rul); bold.rotateX(Math.sin(bx * 0.7) * 0.05);
      // nisserne følger bolden og læner sig ind i den, indtil de giver slip og vinker
      for (const [i, n] of NISSER.entries()) {
        const p = i * 1.7, hop = hopT < 1.6 ? Math.max(0, Math.sin(hopT * 5.4)) ** 2 * (1 - hopT / 1.6) : 0;
        n.root.position.x = bx - 0.8 - att * 0.6 - hop * 0.2;
        n.g.position.y = hop * 0.13;
        n.g.rotation.x = lerp(-0.42 - skub * 0.14 + Math.sin(t * 1.3 + p) * 0.02, 0.06, att);
        n.g.rotation.z = Math.sin(t * 1.1 + p) * 0.03 + att * Math.sin(t * 2.2 + p) * 0.03;
        // armene: begge på bolden, og den ene op at vinke, når de har sluppet
        const vink = att * (hopT < 7 ? 1 : 0.5);
        n.arms[0].rotation.x = lerp(-1.18 + skub * 0.14, -2.5, vink);
        n.arms[0].rotation.z = lerp(-0.16, -0.5 - Math.sin(t * 7 + p) * 0.35, vink);
        n.arms[1].rotation.x = lerp(-1.18 + skub * 0.14, -0.5, vink);
        n.arms[1].rotation.z = lerp(0.16, 0.3, vink);
        // benene: det bagerste strakt ud, mens de skubber
        n.hips[0].rotation.x = lerp(0.42 + skub * 0.22, 0.04, att);
        n.hips[1].rotation.x = lerp(-0.2 - skub * 0.1, -0.04, att);
        n.head.rotation.set(lerp(-0.3 - skub * 0.12, -0.12, att), lerp(0, (i ? -0.5 : 0.5) * (1 - att) + att * 0.35, 1), 0);
      }
      // sne, der ryger af bolden
      const fart = Math.abs(dx);
      for (let n = 0; n < ND; n++) { const k = (t * 0.7 + n / ND) % 1, a = n * 2.1;
        dPos[n * 3] = bx - RB * 0.8 + Math.cos(a) * 0.3 * k;
        dPos[n * 3 + 1] = 0.1 + k * 0.5;
        dPos[n * 3 + 2] = Math.sin(a) * (0.5 + k * 0.4);
        dFarve[n * 4 + 3] = Math.sin(k * Math.PI) * 0.3 * Math.min(1, fart * 25 + 0.12); }
      dGeo.attributes.position.needsUpdate = true; dGeo.attributes.color.needsUpdate = true;
    };
  });

  // ---------------------------------------------------------------- 15. Luciaoptoget over Slotspladsen
  // Otte børn i lange hvide kjortler med røde bånd går langsomt i én række rundt om pladsen, hver med et lys i hænderne.
  // Forrest går Lucia med en krans af lys i håret, og to af børnene har stjernedrengenes spidse hatte med en stjerne på.
  // Lysene blafrer, ånden damper i kulden, og sneen falder gennem skinnet, så rækken er en lysstribe på den mørke plads.
  // Når Ida kommer tæt på, drejer Lucia hovedet mod hende og løfter sit lys lidt. Rækken går roligt videre.
  // De går i en lang oval øst for rytterstatuen, så de ikke kommer i vejen for faren med juletræet eller koret ved Tårnet.
  // Ydelse: kjortlerne skjuler benene, så der er ingen gangbevægelse at regne på, kun en rolig vuggen. Flammerne er
  // sprites, og al ånde er ét punktsæt.
  scene(100, -30, 0, (g, e) => {
    const HVID = '#f6f4ee', ROD = '#b3262a', GRAN = '#2f5f3a', MESSING = '#d9b25a', GULD = '#e8c268';
    const RX = 9, RZ = 11, N = lav ? 6 : 8;

    // den lange hvide kjortel med rødt bånd om livet og ned ad forsiden. Den dækker benene, så de bare vugger.
    const kjortel = (baand) => (g2, head, part, m, foran) => {
      part(new THREE.CylinderGeometry(0.21, 0.37, 1.3, 16), m(HVID), g2, 0, 0.84, 0).scale.z = ZF;
      part(new THREE.CylinderGeometry(0.215, 0.215, 0.07, 16), m(HVID), g2, 0, 1.33, 0).scale.z = ZF;
      part(BG(0.085, 0.86, 0.012), m(baand), g2, 0, 1.0, foran(1.0) + 0.03, 0);
      part(new THREE.CylinderGeometry(0.3, 0.305, 0.075, 16), m(baand), g2, 0, 1.03, 0).scale.z = ZF;
    };
    // Lucias krans af gran med fire lys i
    const lysekrone = (g2, head, part, m) => {
      part(new THREE.TorusGeometry(0.165, 0.028, 6, 16), m(GRAN), head, 0, 0.115, -0.01).rotation.x = Math.PI / 2;
      for (let i = 0; i < 4; i++) { const a = -0.78 + i * 0.52, x = Math.sin(a) * 0.15, z = Math.cos(a) * 0.15 - 0.01;
        part(new THREE.CylinderGeometry(0.018, 0.018, 0.17, 6), m(HVID), head, x, 0.2, z);
        part(new THREE.ConeGeometry(0.022, 0.055, 6), m('#ffcf7a'), head, x, 0.31, z);
        const s = new THREE.Sprite(glodMat('#ffc46a', 0.9)); s.position.set(x, 0.31, z); s.scale.setScalar(0.3); head.add(s); }
      for (let i = 0; i < 5; i++) { const a = 1.3 + i * 0.9; part(new THREE.SphereGeometry(0.03, 7, 5), m(ROD), head, Math.sin(a) * 0.16, 0.12, Math.cos(a) * 0.16 - 0.01); }
    };
    // stjernedrengens spidse hat med en guldstjerne på
    const spidshat = (g2, head, part, m) => {
      part(new THREE.ConeGeometry(0.17, 0.52, 14), m(HVID), head, 0, 0.36, -0.01);
      part(new THREE.CylinderGeometry(0.175, 0.175, 0.035, 14), m(HVID), head, 0, 0.115, -0.01);
      part(new THREE.OctahedronGeometry(0.075, 0), m(GULD), head, 0, 0.33, 0.14).scale.z = 0.3;
    };
    // lyset i hænderne, med en manchet og en lille flamme
    const lys = (sh, part, m, el) => {
      const h = holdGruppe(el, 0.06);
      stk(new THREE.CylinderGeometry(0.06, 0.065, 0.022, 12), tm(MESSING), h, 0, 0.0, 0.03, 1, 1, 1, false).userData.fri = true;
      stk(new THREE.CylinderGeometry(0.019, 0.019, 0.19, 8), tm(HVID), h, 0, 0.105, 0.03, 1, 1, 1, false).userData.fri = true;
      stk(G.kegle, tm('#ffcf7a'), h, 0, 0.225, 0.03, 0.022, 0.06, 0.022, false).userData.fri = true;
      const fl = new THREE.Sprite(glodMat('#ffc46a', 0.95)); fl.position.set(0, 0.225, 0.03); fl.scale.setScalar(0.42); h.add(fl);
      const skaer = new THREE.Sprite(glodMat('#ffb45a', 0.4)); skaer.position.set(0, 0.2, 0.03); skaer.scale.setScalar(1.5); h.add(skaer);   // det bløde skær, så rækken kan ses på afstand
      h.userData.flamme = fl;
    };

    // ---- de otte børn. Lucia forrest, så to stjernedrenge, og resten terner med lys.
    const HUD = ['#f4d2b8', '#e9bd99', '#c98d62', '#7d4f36'], HAAR = ['#d9c08a', '#8a6a4a', '#3b2a20', '#b4612f'];
    const BOERN = [];
    for (let i = 0; i < N; i++) {
      const lucia = i === 0, stjerne = i === 2 || i === 5;
      const f = demonstrant({ coat: HVID, trousers: '#2b2a30', skin: HUD[i % 4], hair: HAAR[(i * 3) % 4], barn: !lucia,
        kvinde: i % 2 === 0, long: i % 2 === 0, hairStyle: i % 2 === 0 ? 'lang' : 'kort', scale: lucia ? 0.98 : 0.9,
        grupper: f2 => [f2.g, f2.head, ...f2.arms],
        hue: [lucia ? lysekrone : stjerne ? spidshat : (g2, head, part, m) => { part(new THREE.TorusGeometry(0.155, 0.022, 5, 14), m(ROD), head, 0, 0.115, -0.01).rotation.x = Math.PI / 2; }],
        ansigt: [kinder()], toej: [kjortel(ROD)], vanter: [HUD[i % 4]], stoevle: ['#2b2a30'],
        arm: [null, lys], boej: [1.25, 1.3] });
      placer(f, g, 0, 0, 0);
      BOERN.push({ f, lucia });
    }

    // ---- ånden i kulden fra alle otte
    const ND = N * 2, dPos = new Float32Array(ND * 3), dFarve = new Float32Array(ND * 4);
    for (let i = 0; i < ND; i++) dFarve.set([0.95, 0.96, 0.99, 0], i * 4);
    const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3)); dGeo.setAttribute('color', new THREE.BufferAttribute(dFarve, 4));
    const aande = new THREE.Points(dGeo, new THREE.PointsMaterial({ size: 0.2, map: TX.glow, transparent: true, depthWrite: false, vertexColors: true }));
    aande.frustumCulled = false; aande.userData.fri = true; g.add(aande);
    const tw = new THREE.Vector3(), ida = new THREE.Vector3();
    const sat = (k, w, a) => { g.worldToLocal(w); dPos[k * 3] = w.x; dPos[k * 3 + 1] = w.y; dPos[k * 3 + 2] = w.z; dFarve[k * 4 + 3] = a; };
    const klem = (x, a) => Math.max(-a, Math.min(a, x));
    const qA = new THREE.Quaternion(), qB = new THREE.Quaternion();
    const lodret = (f, i) => {   // lyset står lodret i hånden, uanset hvordan armen står
      const h = f.elbows[i].userData.hold; if (!h) return;
      h.parent.updateWorldMatrix(true, false); h.parent.getWorldQuaternion(qA).invert(); f.root.getWorldQuaternion(qB);
      h.quaternion.copy(qA.multiply(qB));
    };
    let vink = 0.6;

    return (t, dt, pos) => {
      vink += dt * 0.052;   // rækken går roligt rundt, cirka en halv meter i sekundet
      ida.set(pos.x, g.position.y + 1.2, pos.z);
      for (const [i, b] of BOERN.entries()) {
        const a = vink - i * 0.17, x = RX * Math.cos(a), z = RZ * Math.sin(a);
        const dx = -RX * Math.sin(a), dz = RZ * Math.cos(a);
        const p = i * 1.9, skridt = t * 2.1 + p;
        b.f.root.position.set(x, 0, z);
        b.f.root.rotation.y = Math.atan2(dx, dz);
        b.f.g.position.y = Math.abs(Math.sin(skridt)) * 0.016;
        b.f.g.rotation.set(0.02, Math.sin(skridt) * 0.04, Math.sin(skridt) * 0.025);
        // hænderne holder lyset foran brystet, og lyset står roligt
        b.f.arms[1].rotation.set(-1.12 + Math.sin(skridt) * 0.02, 0, -0.3);
        b.f.arms[0].rotation.set(-1.04 + Math.sin(skridt) * 0.02, 0, 0.4);
        // blikket: ligeud, og Lucia drejer hovedet mod Ida, når hun er tæt på
        let tY = Math.sin(t * 0.3 + p) * 0.1, tP = 0.04;
        const dI = Math.hypot(pos.x - (e.x + x), pos.z - (e.z + z));
        if (b.lucia && dI < 12) {
          const k = 1 - dI / 12, vy = Math.atan2(pos.x - (e.x + x), pos.z - (e.z + z)) - b.f.root.rotation.y;
          const vn = Math.atan2(Math.sin(vy), Math.cos(vy));
          if (Math.abs(vn) < 1.5) tY = lerp(tY, vn, k);
        }
        b.f.head.rotation.set(tP, klem(tY, 1.0), Math.sin(t * 0.43 + p) * 0.03);
        // flammen blafrer, og Lucia løfter sit lys lidt, når hun hilser
        const h = b.f.elbows[1].userData.hold;
        if (h) { const fl = h.userData.flamme;
          if (fl) { fl.material.opacity = 0.8 + Math.sin(t * 8.3 + p * 3) * 0.12 + Math.sin(t * 14.1 + p) * 0.07;
            fl.scale.setScalar(0.3 + Math.sin(t * 6.7 + p) * 0.04); }
          if (b.lucia) b.f.arms[1].rotation.x -= (dI < 12 ? 1 - dI / 12 : 0) * 0.16;
          lodret(b.f, 1);
        }
        // ånde i kulden
        const kv = ((t * 0.3 + p * 0.3) % 1) * 2.3;
        for (let n = 0; n < 2; n++) { const k2 = kv - n * 0.2;
          if (k2 > 0 && k2 < 0.42) { b.f.head.localToWorld(tw.set(0, -0.07 - k2 * 0.05, 0.16 + k2 * 0.26)); tw.y += k2 * 0.05; sat(i * 2 + n, tw, Math.sin(k2 / 0.42 * Math.PI) * 0.16); }
          else { dPos[(i * 2 + n) * 3 + 1] = -9; dFarve[(i * 2 + n) * 4 + 3] = 0; } }
      }
      dGeo.attributes.position.needsUpdate = true; dGeo.attributes.color.needsUpdate = true;
    };
  });

  // ---------------------------------------------------------------- 16. Julehilsenen på Højbro Plads
  // Michel fra Danske A-kasser står med et skilt og vinker. Hilsenen er til hans kolleger, og det er den eneste scene,
  // der henvender sig direkte til den, der spiller. Han står få skridt fra startstedet ved Absalon og vender tilbage mod
  // det, så skiltet kan læses, så snart spillet begynder. Han står til højre for sigtelinjen ud mod den første hue på
  // Højbro, så han ikke skygger for den.
  const HILSEN_RY = Math.atan2(-4.2, -6.5);   // han kigger tilbage mod startstedet
  scene(-0.8, -205.5, HILSEN_RY, (g, e) => {
    // skiltet: tegnet på et lærred, så teksten står skarpt. Det får ikke sne på.
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d');
    c.fillStyle = '#f7f2e6'; c.fillRect(0, 0, 1024, 512);
    c.strokeStyle = '#2f5f3a'; c.lineWidth = 18; c.strokeRect(9, 9, 1006, 494);
    c.strokeStyle = '#b3262a'; c.lineWidth = 6; c.strokeRect(40, 40, 944, 432);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#b3262a'; c.font = '800 84px Georgia, serif'; c.fillText('Hej DAK-kollegaer!', 512, 152, 860);
    c.fillStyle = '#2f5f3a'; c.font = '800 74px Georgia, serif'; c.fillText('God jul til jer alle!!!', 512, 266, 860);
    c.fillStyle = '#6b5a44'; c.font = 'italic 600 54px Georgia, serif'; c.fillText('Michel', 512, 392, 480);
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4; if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
    const skiltMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }); skiltMat.userData.sne = true;
    // skiltet sidder på en kort stang i den ene hånd og bliver holdt lodret hver frame
    const skiltIHaand = (sh, part, m, el) => {
      const h = holdGruppe(el);
      stk(G.cyl, M.moerktTrae, h, 0, 0.48, -0.025, 0.016, 1.3, 0.016).userData.fri = true;
      const bag = new THREE.Mesh(G.kasse, M.trae); bag.position.set(-0.58, 1.06, -0.018); bag.scale.set(1.4, 0.73, 0.035);
      bag.userData.fri = true; h.add(bag);
      const plade = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 0.67), skiltMat);
      plade.position.set(-0.58, 1.06, 0.004); plade.userData.fri = true; h.add(plade);
    };
    // Michel selv: gråt kort hår, lys blå skjorte, sorte bukser og 190 cm høj
    const michel = placer(demonstrant({
      coat: '#9cc3e8', trousers: '#1d1d20', skin: '#f0c6a6', hair: '#8e8d87', hairStyle: 'kort', scale: 1.1,
      ansigt: [kinder()], toej: [knapper('#eef3f8', [0.92, 1.06, 1.2, 1.34])],
      vanter: ['#f0c6a6'], stoevle: ['#1d1d20'],
      arm: [skiltIHaand, null], boej: [0.62, 0.28],
    }), g, 0, 0, 0);
    colCirc(...e.ver(0, 0), 0.55, 2.2);
    const qA = new THREE.Quaternion(), qB = new THREE.Quaternion();
    function lodret(f, i) {   // skiltet står lodret, uanset hvordan armen drejer
      const h = f.elbows[i].userData.hold; if (!h) return;
      h.parent.updateWorldMatrix(true, false); h.parent.getWorldQuaternion(qA).invert();
      f.root.getWorldQuaternion(qB); h.quaternion.copy(qA.multiply(qB));
    }
    let vinkT = 9, varNaer = false, sagt = false;
    return (t, dt, pos) => {
      const d = Math.hypot(pos.x - e.x, pos.z - e.z), naer = d < 14;   // han ser hende komme et stykke væk
      if (naer && !varNaer) { vinkT = 0; sagt = false; }
      varNaer = naer; vinkT += dt;
      // han vinker, mens Ida er i nærheden, og lader armen falde igen bagefter
      const vink = naer ? 1 : Math.max(0, 1 - vinkT * 0.6);
      const arm = michel.arms[1], k = 1 - Math.exp(-dt * 7);
      arm.rotation.x += (-0.2 - 1.35 * vink - arm.rotation.x) * k;
      arm.rotation.z += (-0.1 - (0.72 + Math.sin(t * 7.2) * 0.3) * vink - arm.rotation.z) * k;
      michel.elbows[1].rotation.x += (-0.28 - 0.2 * vink - michel.elbows[1].rotation.x) * k;
      // lidt liv: han vipper på fødderne, og hovedet følger Ida
      michel.g.position.y = Math.abs(Math.sin(t * 1.5)) * 0.013;
      michel.g.rotation.z = Math.sin(t * 1.5) * 0.012;
      let mal = Math.atan2(pos.x - e.x, pos.z - e.z) - HILSEN_RY;
      mal = ((mal + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      const kig = Math.max(-1.05, Math.min(1.05, mal));
      michel.head.rotation.y += ((naer ? kig : 0) - michel.head.rotation.y) * (1 - Math.exp(-dt * 3));
      michel.head.rotation.x = Math.sin(t * 0.9) * 0.03;
      lodret(michel, 0);
      if (naer && !sagt && vinkT > 0.8 && H.toast) {
        sagt = true;
        const el = document.getElementById('toast');
        if (!el || el.hidden) H.toast('Michel: Glædelig jul til alle jer i Danske A-kasser. Tak for i år!');
      }
    };
  });

  // ---------------------------------------------------------------- hver frame
  // pos: Idas plads. ude: hun er udenfor (ikke inde i en bygning, i Tårnet eller i båden)
  // Julemanden i kanen (slaede.js): index.html giver den vejret og lydene, når alt det er klar
  let SL = null;
  const medSlaede = (X) => { SL = slaede(Object.assign({}, H, X)); return SL; };

  function update(dt, t, pos, ude) {
    if (SL) SL.update(dt, t, pos);   // kanen flyver også videre, når Ida står i Tårnet
    gruppe.visible = !!ude;
    if (!ude) return;
    const R = GFX.lav ? 50 : 80, d_ = Math.min(dt, 0.1);
    for (const e of EP) {
      const vis = (e.afst ? e.afst(pos) : Math.hypot(pos.x - e.x, pos.z - e.z)) < R;
      e.g.visible = vis;
      if (vis) { e.t += d_; e.upd(e.t, d_, pos); }
    }
  }
  return { gruppe, update, EP, slaede: medSlaede, get SL() { return SL; } };
}
