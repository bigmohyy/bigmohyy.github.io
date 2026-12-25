/* Home page: one 3D window, six project scenes, a slider to switch between them. Needs three.js (r128). */
{
const $ = id => document.getElementById(id);
const stage = $('stage');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (stage) {
  let renderer = null;
  if (window.THREE) { try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { renderer = null; } }
  if (!renderer) {
    stage.classList.add('nogl');
    if (window.seatRace) stage.insertAdjacentHTML('afterbegin', window.seatRace());
  } else {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    stage.prepend(renderer.domElement);
    const sc = new THREE.Scene();
    sc.fog = new THREE.Fog(0x070d1f, 150, 300);
    const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 600);
    sc.add(new THREE.HemisphereLight(0xbfe9ff, 0x0a1330, 0.8));
    const sun = new THREE.DirectionalLight(0xffffff, 0.85); sun.position.set(25, 60, 35); sc.add(sun);

    /* helpers */
    const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .7 }, o));
    const basic = (color, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color }, o));
    const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    const line = (pts, color, op = .75, y = 0.03) => new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(([x, z]) => new THREE.Vector3(x, y, z))), new THREE.LineBasicMaterial({ color, transparent: true, opacity: op }));
    const pitchInto = (g, W, H, stripes) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(W, H), std(0x13643f, { roughness: .95 })); p.rotation.x = -Math.PI / 2; g.add(p);
      for (let i = 0; i < stripes; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(W / stripes / 2, H), basic(0xffffff, { transparent: true, opacity: .04 })); s.rotation.x = -Math.PI / 2; s.position.set(-W / 2 + W / stripes / 4 + i * W / stripes, 0.01, 0); g.add(s); }
      const w = W / 2 - 2, h = H / 2 - 2, pb = h * 0.5;
      g.add(line([[-w,-h],[w,-h],[w,h],[-w,h],[-w,-h]], 0xffffff)); g.add(line([[0,-h],[0,h]], 0xffffff));
      const c = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; c.push([Math.cos(a) * H * 0.14, Math.sin(a) * H * 0.14]); } g.add(line(c, 0xffffff));
      g.add(line([[-w,-pb],[-w+W*0.12,-pb],[-w+W*0.12,pb],[-w,pb]], 0xffffff)); g.add(line([[w,-pb],[w-W*0.12,-pb],[w-W*0.12,pb],[w,pb]], 0xffffff));
    };

    /* ---------- the six scenes ---------- */
    const SCENES = [
      { id: 'ticketsmaster', short: 'Ticketsmaster', name: 'Ticketsmaster', tag: 'backend · Go · PostgreSQL · Redis', cam: [0, 75, 112], look: [0, 2, 0], spin: true,
        build(g) {
          pitchInto(g, 44, 28, 8);
          const pos = [];
          for (let t = 0; t < 10; t++) {
            const a = 27 + t * 1.9, b = 19 + t * 1.9, y = 0.6 + t * 1.05, per = Math.floor(2 * Math.PI * Math.sqrt((a * a + b * b) / 2) / 1.25);
            for (let i = 0; i < per; i++) { if (i % 18 === 0) continue; const ang = i / per * Math.PI * 2; pos.push([Math.cos(ang) * a, y, Math.sin(ang) * b]); }
            const sh = new THREE.Shape(); sh.absellipse(0, 0, a + 1.1, b + 1.1, 0, Math.PI * 2); const hole = new THREE.Path(); hole.absellipse(0, 0, a - 0.9, b - 0.9, 0, Math.PI * 2, true); sh.holes.push(hole);
            const step = new THREE.Mesh(new THREE.ShapeGeometry(sh, 64), std(t % 2 ? 0x1a2547 : 0x162040, { roughness: 1, side: THREE.DoubleSide })); step.rotation.x = -Math.PI / 2; step.position.y = y - 0.42; g.add(step);
          }
          const N = pos.length, seats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.95, 0.55, 0.8), std(0xffffff, { roughness: .6, metalness: .1 }), N), d = new THREE.Object3D();
          pos.forEach(([x, y, z], i) => { d.position.set(x, y, z); d.lookAt(0, y, 0); d.updateMatrix(); seats.setMatrixAt(i, d.matrix); });
          const C = { free: new THREE.Color(0x2a3a6e), held: new THREE.Color(0xff7a59), sold: new THREE.Color(0x00add8) };
          const st = new Uint8Array(N); for (let i = 0; i < N; i++) seats.setColorAt(i, C.free); g.add(seats);
          const holds = []; let sold = 0, acc = 0;
          const free = () => { for (let k = 0; k < 20; k++) { const i = (Math.random() * N) | 0; if (!st[i]) return i; } return -1; };
          for (let i = 0; i < N * 0.35; i++) { const k = free(); if (k >= 0) { st[k] = 2; sold++; seats.setColorAt(k, C.sold); } }
          seats.instanceColor.needsUpdate = true;
          return {
            update(dt, t) {
              acc += dt; let ch = false;
              while (acc > 45) { acc -= 45; const i = free(); if (i >= 0) { st[i] = 1; holds.push([i, t + 900 + Math.random() * 900]); seats.setColorAt(i, C.held); ch = true; } }
              while (holds.length && holds[0][1] < t) { const [i] = holds.shift(); if (Math.random() < 0.88) { st[i] = 2; sold++; seats.setColorAt(i, C.sold); } else { st[i] = 0; seats.setColorAt(i, C.free); } ch = true; }
              if (sold > N * 0.9) { st.fill(0); holds.length = 0; sold = 0; for (let i = 0; i < N; i++) seats.setColorAt(i, C.free); ch = true; }
              if (ch) seats.instanceColor.needsUpdate = true;
            },
            stats: () => [['sold', sold.toLocaleString()], ['holds', holds.length], ['double-booked', '0', 'ok']]
          };
        } },

      { id: 'nilevest', short: 'NileVest', name: 'NileVest', tag: 'AI agents · LangGraph · RAG', cam: [0, 20, 64], look: [0, 19, 0], spin: false,
        build(g) {
          g.add(new THREE.GridHelper(96, 32, 0x1d3a6a, 0x13264a));
          const up = std(0x3ddc97, { emissive: 0x0b3d2a }), dn = std(0xff7a59, { emissive: 0x3d1408 }), sp = 2.4, N = 26;
          let price = 16; const C = [];
          const mk = () => {
            const o = price; price = Math.min(30, Math.max(6, price + (Math.random() - .44) * 3.2 + (18 - price) * 0.05));
            const c = price, hi = Math.max(o, c) + Math.random() * 1.4, lo = Math.min(o, c) - Math.random() * 1.4, u = c >= o, grp = new THREE.Group();
            const body = box(1.5, Math.max(.4, Math.abs(c - o)), 1.5, u ? up : dn); body.position.y = (o + c) / 2;
            const wick = box(.22, hi - lo, .22, u ? up : dn); wick.position.y = (hi + lo) / 2;
            grp.add(body, wick); grp.userData = { c, u }; return grp;
          };
          for (let i = 0; i < N; i++) { const k = mk(); k.position.x = -31 + i * sp; g.add(k); C.push(k); }
          const trendGeo = new THREE.BufferGeometry(); trendGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
          g.add(new THREE.Line(trendGeo, new THREE.LineBasicMaterial({ color: 0x7fdcf2, transparent: true, opacity: .6 })));
          const cols = [0x7fdcf2, 0x3ddc97, 0xffd59e], agents = cols.map(c => { const m = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 16), basic(c)); const halo = new THREE.Mesh(new THREE.SphereGeometry(2.8, 24, 16), basic(c, { transparent: true, opacity: .15 })); m.add(halo); g.add(m); return m; });
          const linkGeo = new THREE.BufferGeometry(); linkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12 * 3), 3));
          g.add(new THREE.LineSegments(linkGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35 })));
          let last = 'buy';
          return {
            update(dt, t) {
              C.forEach(k => k.position.x -= dt * 0.0016);
              if (C[0].position.x < -33) { const old = C.shift(); g.remove(old); old.children.forEach(m => m.geometry.dispose()); const k = mk(); k.position.x = C[C.length - 1].position.x + sp; g.add(k); C.push(k); last = k.userData.u ? 'buy' : 'hold'; }
              const a = trendGeo.attributes.position.array; C.forEach((k, i) => { a[i*3] = k.position.x; a[i*3+1] = k.userData.c; a[i*3+2] = 0; }); trendGeo.attributes.position.needsUpdate = true;
              const P = agents.map((m, i) => { const an = t * 0.0005 + i * Math.PI * 2 / 3; m.position.set(18 + Math.cos(an) * 6, 27 + Math.sin(t * 0.0012 + i) * 1.2, Math.sin(an) * 6); return m.position; });
              const top = C[C.length - 1], tp = new THREE.Vector3(top.position.x, top.userData.c + 1, 0), L = linkGeo.attributes.position.array; let j = 0;
              const seg = (p, q) => { L[j++] = p.x; L[j++] = p.y; L[j++] = p.z; L[j++] = q.x; L[j++] = q.y; L[j++] = q.z; };
              seg(P[0], P[1]); seg(P[1], P[2]); seg(P[2], P[0]); seg(P[0], tp); seg(P[1], tp); seg(P[2], tp); linkGeo.attributes.position.needsUpdate = true;
            },
            stats: () => [['market', 'EGX'], ['agents', '3'], ['signal', last, last === 'buy' ? 'ok' : '']]
          };
        } },

      { id: 'pharaoh', short: 'Pharaoh QA', name: 'Pharaoh QA', tag: 'NLP · span-based NER · retrieval · T5', cam: [0, 26, 92], look: [0, 19, 0], spin: true,
        build(g) {
          const floor = new THREE.Mesh(new THREE.CircleGeometry(46, 64), std(0x16132a, { roughness: 1 })); floor.rotation.x = -Math.PI / 2; g.add(floor);
          [22, 30, 38].forEach((r, i) => { const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.25, 128), basic(0xe6c27a, { transparent: true, opacity: .28 - i * .07, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = .02; g.add(ring); });
          [[13, 1.3], [10, 1.3], [7, 1.3]].forEach(([w, h], i) => { const st = box(w, h, w, std(0x3a3352, { roughness: .9 })); st.position.y = h / 2 + i * h; g.add(st); });
          const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.5, 26, 4, 1), std(0xd8b46a, { flatShading: true, roughness: .55, metalness: .25 })); shaft.rotation.y = Math.PI / 4; shaft.position.y = 3.9 + 13; g.add(shaft);
          for (let i = 0; i < 7; i++) { const band = box(0.5, 0.5, 0.1, basic(0x5a4214)); const y = 7 + i * 3; const w = 2.4 - (y - 3.9) / 26; band.position.set(0, y, w * 0.72); band.rotation.y = 0; shaft.parent.add(band); band.scale.set(1 + (i % 3) * 0.6, 1, 1); }
          const tip = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.2, 4), basic(0xffe3a3)); tip.rotation.y = Math.PI / 4; tip.position.y = 3.9 + 26 + 1.6; g.add(tip);
          const glow = new THREE.Mesh(new THREE.SphereGeometry(3.4, 24, 16), basic(0xffd59e, { transparent: true, opacity: .18 })); glow.position.copy(tip.position); g.add(glow);
          const kinds = [0xffd59e, 0x7fdcf2, 0x3ddc97], nodes = [];
          for (let i = 0; i < 12; i++) {
            const k = i % 3, a = i / 12 * Math.PI * 2, r = 17 + (i % 2) * 7, y = 9 + ((i * 7) % 5) * 3.6;
            const m = new THREE.Mesh(new THREE.SphereGeometry(1.25, 20, 14), basic(kinds[k]));
            const halo = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 14), basic(kinds[k], { transparent: true, opacity: .14 })); m.add(halo);
            m.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.add(m);
            const target = new THREE.Vector3(0, Math.min(28, y + 4), 0);
            g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([m.position.clone(), target]), new THREE.LineBasicMaterial({ color: kinds[k], transparent: true, opacity: .28 })));
            const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), basic(kinds[k])); g.add(pulse);
            nodes.push({ m, halo, from: m.position.clone(), to: target, pulse, ph: Math.random(), y });
          }
          let hi = 0, hiT = 0;
          return {
            update(dt, t) {
              hiT += dt; if (hiT > 2200) { hiT = 0; hi = (hi + 3) % 12; }
              nodes.forEach((n, i) => {
                n.m.position.y = n.y + Math.sin(t * 0.0012 + i) * 0.6;
                n.ph = (n.ph + dt * 0.0006) % 1; n.pulse.position.lerpVectors(n.m.position, n.to, n.ph);
                const on = i === hi; const sc = on ? 1.6 : 1; n.m.scale.setScalar(n.m.scale.x + (sc - n.m.scale.x) * 0.1); n.halo.material.opacity = on ? .3 : .14;
              });
              glow.scale.setScalar(1 + Math.sin(t * 0.003) * 0.12);
            },
            stats: () => [['Q', 'Who built Abu Simbel?'], ['A', 'Ramesses II', 'gold'], ['entities', 'PERSON · PLACE · DATE']]
          };
        } },

      { id: 'pitch', short: 'Metrica Hack', name: 'More than a Hack 2027', tag: 'Barça × Metrica · tracking data · Python', cam: [0, 74, 86], look: [0, 0, 0], spin: true,
        build(g) {
          pitchInto(g, 70, 46, 10);
          const mats = [std(0xe63946), std(0x4dabf7)], geo = new THREE.CylinderGeometry(0.9, 0.9, 2.6, 16), pl = [];
          for (let team = 0; team < 2; team++) for (let k = 0; k < 11; k++) {
            const sx = team ? 1 : -1, hx = k === 0 ? sx * 30 : sx * (6 + (k % 4) * 6.5), hz = k === 0 ? 0 : ((k * 7) % 5 - 2) * 7.5;
            const m = new THREE.Mesh(geo, mats[team]); m.position.set(hx, 1.3, hz); g.add(m);
            pl.push({ m, team, hx, hz, tx: hx, tz: hz, next: 0 });
          }
          const ball = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), basic(0xffffff)); g.add(ball);
          const ringM = basic(0xff6b6b), ring = new THREE.Mesh(new THREE.TorusGeometry(2, 0.2, 8, 32), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = 0.1; g.add(ring);
          let holder = 5, from = null, to = null, tPass = 0, nextPass = 0, frame = 18240, changes = 0, team = 0;
          return {
            update(dt, t) {
              frame += dt * 0.025;
              pl.forEach(p => { if (t > p.next) { p.tx = p.hx + (Math.random() - .5) * 12; p.tz = p.hz + (Math.random() - .5) * 10; p.next = t + 1200 + Math.random() * 2000; } p.m.position.x += (p.tx - p.m.position.x) * 0.012; p.m.position.z += (p.tz - p.m.position.z) * 0.012; });
              if (!to && t > nextPass) { from = pl[holder].m.position.clone(); const same = Math.random() < 0.65; const cand = pl.map((p, i) => i).filter(i => i !== holder && (same ? pl[i].team === pl[holder].team : pl[i].team !== pl[holder].team)); holder = cand[(Math.random() * cand.length) | 0]; to = pl[holder]; tPass = 0; }
              if (to) { tPass += dt / 650; const q = Math.min(1, tPass), tp = to.m.position; ball.position.set(from.x + (tp.x - from.x) * q, 0.6 + Math.sin(q * Math.PI) * 3, from.z + (tp.z - from.z) * q); if (q >= 1) { if (to.team !== team) { team = to.team; changes++; ringM.color.set(team ? 0x4dabf7 : 0xff6b6b); } to = null; nextPass = t + 700 + Math.random() * 1100; } }
              else { const hp = pl[holder].m.position; ball.position.set(hp.x + 1.2, 0.6, hp.z + 0.6); }
              const hp = pl[holder].m.position; ring.position.x = hp.x; ring.position.z = hp.z;
            },
            stats: () => [['frame', Math.floor(frame).toLocaleString()], ['possession', team ? 'Away' : 'Home', team ? 'a' : 'h'], ['changes', changes]]
          };
        } },

      { id: 'ransom', short: 'Ransomware', name: 'Ransomware Detection', tag: 'security · ML · scikit-learn', cam: [0, 56, 70], look: [0, 0, 0], spin: true,
        build(g) {
          const fl = new THREE.Mesh(new THREE.PlaneGeometry(52, 44), std(0x120e22, { roughness: 1 })); fl.rotation.x = -Math.PI / 2; g.add(fl);
          const R = 8, Cn = 12, N = R * Cn, files = new THREE.InstancedMesh(new THREE.BoxGeometry(2.1, 0.4, 2.7), std(0xffffff, { roughness: .5 }), N), d = new THREE.Object3D();
          const base = new THREE.Color(0x2c2657), okC = new THREE.Color(0x3ddc97), scanned = new THREE.Color(0x24406a), bad = new THREE.Color(0xff7a59);
          const st = new Uint8Array(N), lift = new Float32Array(N), flash = new Float32Array(N);
          const place = i => { const r = Math.floor(i / Cn), c = i % Cn; d.position.set(-16.5 + c * 3, 0.2 + lift[i], -12.6 + r * 3.6); d.rotation.set(0, 0, 0); d.updateMatrix(); files.setMatrixAt(i, d.matrix); };
          for (let i = 0; i < N; i++) { place(i); files.setColorAt(i, base); } g.add(files);
          const bar = box(42, 0.3, 0.5, basic(0x7fdcf2)); bar.position.y = 1; g.add(bar);
          const beam = new THREE.Mesh(new THREE.PlaneGeometry(42, 7), basic(0x00add8, { transparent: true, opacity: .14, side: THREE.DoubleSide })); beam.position.y = 3.5; g.add(beam);
          let z = -16, dir = 1, row = -1, sc = 0, fl2 = 0, wait = 0;
          return {
            update(dt) {
              if (wait > 0) { wait -= dt; if (wait <= 0) { st.fill(0); lift.fill(0); sc = 0; fl2 = 0; row = -1; z = -16; for (let i = 0; i < N; i++) { place(i); files.setColorAt(i, base); } files.instanceMatrix.needsUpdate = true; files.instanceColor.needsUpdate = true; } return; }
              z += dt * 0.008 * dir; bar.position.z = z; beam.position.z = z;
              const r = Math.floor((z + 14.4) / 3.6); let ch = false;
              if (r > row && r < R) { row = r; for (let c = 0; c < Cn; c++) { const i = r * Cn + c; const isBad = Math.random() < 0.08; st[i] = isBad ? 2 : 1; sc++; if (isBad) { fl2++; lift[i] = 0.9; files.setColorAt(i, bad); } else { flash[i] = 1; files.setColorAt(i, okC); } place(i); ch = true; } }
              for (let i = 0; i < N; i++) if (flash[i] > 0) { flash[i] -= dt / 500; if (flash[i] <= 0) { files.setColorAt(i, scanned); ch = true; } }
              if (ch) { files.instanceColor.needsUpdate = true; files.instanceMatrix.needsUpdate = true; }
              if (z > 16) { wait = 1600; }
            },
            stats: () => [['scanned', sc], ['flagged', fl2, 'hot'], ['test accuracy', '93%', 'ok']]
          };
        } },

      { id: 'reddit', short: 'Reddit Clone', name: 'Reddit Clone', tag: 'mobile · Flutter · REST', cam: [0, 2, 74], look: [2, 1, 0], spin: false,
        build(g) {
          const phone = new THREE.Group(); phone.rotation.set(0.06, -0.3, 0); g.add(phone);
          phone.add(box(13.4, 26.6, 1.2, std(0x0e0e10, { metalness: .5, roughness: .3 })));
          const screen = new THREE.Mesh(new THREE.PlaneGeometry(12, 25), basic(0x141418)); screen.position.z = 0.61; phone.add(screen);
          const head = box(12, 3.2, 0.1, basic(0xff4500)); head.position.set(0, 10.9, 0.66); phone.add(head);
          const av = new THREE.Mesh(new THREE.CircleGeometry(1.3, 24), basic(0xffffff)); av.position.set(-3.8, 8.6, 0.72); phone.add(av);
          const join = box(3, 1.1, 0.1, basic(0xff4500)); join.position.set(3.8, 8.6, 0.72); phone.add(join);
          const cards = [];
          for (let i = 0; i < 6; i++) {
            const m = new THREE.Mesh(new THREE.BoxGeometry(10.8, 3.4, 0.12), new THREE.MeshBasicMaterial({ color: 0x27272e, transparent: true }));
            const l1 = box(6, 0.4, 0.05, new THREE.MeshBasicMaterial({ color: 0xbfc3cc, transparent: true })); l1.position.set(-1.8, 0.6, 0.09); m.add(l1);
            const l2 = box(8, 0.3, 0.05, new THREE.MeshBasicMaterial({ color: 0x6b6f7a, transparent: true })); l2.position.set(-0.8, -0.4, 0.09); m.add(l2);
            m.position.set(0, 6 - i * 4.2, 0.7); phone.add(m); cards.push(m);
          }
          const ups = []; const upM = basic(0xff4500, { transparent: true });
          for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.2, 3), upM.clone()); c.visible = false; phone.add(c); ups.push({ c, life: 0 }); }
          const sh = new THREE.Shape(); sh.moveTo(0, 4); sh.lineTo(3.6, 0.2); sh.lineTo(1.5, 0.2); sh.lineTo(1.5, -3.6); sh.lineTo(-1.5, -3.6); sh.lineTo(-1.5, 0.2); sh.lineTo(-3.6, 0.2); sh.lineTo(0, 4);
          const shield = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 3 }), std(0xff4500, { emissive: 0x661c00, metalness: .2, roughness: .4 })); shield.geometry.center();
          shield.position.set(13.5, 3, 3); g.add(shield);
          let nextUp = 0, upvotes = 1240;
          return {
            update(dt, t) {
              cards.forEach(m => { m.position.y += dt * 0.0026; if (m.position.y > 7.2) m.position.y -= 6 * 4.2; const y = m.position.y, a = Math.max(0, Math.min(1, (7.2 - y) / 1.6, (y + 11.6) / 1.6)); m.material.opacity = a; m.children.forEach(k => k.material.opacity = a); });
              if (t > nextUp) { const u = ups.find(u => u.life <= 0); if (u) { u.life = 1; u.c.visible = true; u.c.position.set(4.2, -6 + Math.random() * 10, 1); upvotes++; } nextUp = t + 500; }
              ups.forEach(u => { if (u.life > 0) { u.life -= dt / 1400; u.c.position.y += dt * 0.004; u.c.position.z += dt * 0.004; u.c.material.opacity = Math.max(0, u.life); if (u.life <= 0) u.c.visible = false; } });
              shield.rotation.y = Math.sin(t * 0.001) * 0.6; shield.position.y = 3 + Math.sin(t * 0.0016) * 0.8;
            },
            stats: () => [['feed', 'live'], ['upvotes', upvotes.toLocaleString(), 'hot'], ['mod tools', 'on', 'ok']]
          };
        } },
    ];

    /* ---------- UI: caption + slider ---------- */
    const pname = $('pname'), ptag = $('ptag'), pstats = $('pstats'), plink = $('plink'), pbar = $('pbar'), pcount = $('pcount'), pwrap = $('pwrap');
    pbar.innerHTML = SCENES.map((s, i) => `<button type="button" role="tab" aria-selected="false" data-i="${i}"><b>${String(i + 1).padStart(2, '0')}</b><span>${s.short}</span><i><em></em></i></button>`).join('');
    const tabs = [...pbar.querySelectorAll('button')];

    const built = [];
    let cur = -1, active = null, slideT = 0, pausedUntil = 0, statT = 0;
    const DUR = 9000;
    const camPos = new THREE.Vector3(0, 75, 112), camLook = new THREE.Vector3(0, 2, 0), tPos = new THREE.Vector3(), tLook = new THREE.Vector3();
    const fit = () => { const w = stage.clientWidth, h = stage.clientHeight; return Math.max(1, 1.14 / (w / h)); };
    const setTarget = () => { const s = SCENES[cur], f = fit(); tPos.set(s.cam[0] * f, s.cam[1] * f, s.cam[2] * f); tLook.set(...s.look); };

    const show = (i, user) => {
      if (i === cur) return;
      if (user) pausedUntil = performance.now() + 20000;
      stage.classList.add('swap');
      setTimeout(() => {
        if (active) active.g.visible = false;
        cur = i; const s = SCENES[i];
        if (!built[i]) { const g = new THREE.Group(); sc.add(g); const api = s.build(g); built[i] = { g, api, rot: 0.5 }; }
        active = built[i]; active.g.visible = true;
        setTarget(); if (!user || reduce) { camPos.copy(tPos); camLook.copy(tLook); }
        pname.textContent = s.name; ptag.textContent = s.tag; pcount.textContent = `Project ${String(i + 1).padStart(2, '0')} / ${String(SCENES.length).padStart(2, '0')}`; plink.href = 'projects.html#' + s.id;
        tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.querySelector('em').style.width = '0%'; });
        tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
        slideT = 0; renderStats();
        stage.classList.remove('swap');
      }, cur < 0 ? 0 : 220);
    };
    const renderStats = () => { if (!active) return; pstats.innerHTML = active.api.stats().map(([k, v, c]) => `<span class="${c || ''}">${k} <b>${String(v).replace(/[&<>]/g, '')}</b></span>`).join(''); };
    tabs.forEach(b => b.addEventListener('click', () => show(+b.dataset.i, true)));
    $('pprev').addEventListener('click', () => show((cur - 1 + SCENES.length) % SCENES.length, true));
    $('pnext').addEventListener('click', () => show((cur + 1) % SCENES.length, true));
    stage.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show((cur + 1) % SCENES.length, true); if (e.key === 'ArrowLeft') show((cur - 1 + SCENES.length) % SCENES.length, true); });
    /* show a fade + arrow at the slider's edge when some buttons are hidden */
    const edges = () => { const m = pbar.scrollWidth - pbar.clientWidth; pwrap.classList.toggle('fl', pbar.scrollLeft > 4); pwrap.classList.toggle('fr', m > 4 && pbar.scrollLeft < m - 4); };
    pbar.addEventListener('scroll', edges, { passive: true }); new ResizeObserver(edges).observe(pbar); edges();
    pwrap.querySelector('.pmore').addEventListener('click', () => pbar.scrollBy({ left: pbar.clientWidth * 0.7, behavior: 'smooth' }));

    /* sizing + drag */
    const size = () => { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (cur >= 0) { setTarget(); } };
    const ro = new ResizeObserver(size); ro.observe(stage); size();
    let drag = false, lx = 0, vel = 0;
    stage.addEventListener('pointerdown', e => { if (e.target.closest('.pwrap, a, button')) return; drag = true; lx = e.clientX; stage.setPointerCapture(e.pointerId); pausedUntil = performance.now() + 20000; });
    stage.addEventListener('pointermove', e => { if (!drag || !active) return; const dx = e.clientX - lx; lx = e.clientX; active.rot += dx * 0.008; vel = dx * 0.0006; });
    const up = () => { drag = false; }; stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);

    let visible = true; const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; }); io.observe(stage);
    let last = 0;
    const loop = t => {
      requestAnimationFrame(loop);
      const dt = Math.min(50, t - (last || t)); last = t;
      if (!visible || !active) return;
      const s = SCENES[cur];
      if (!drag) { if (s.spin && !reduce) active.rot += 0.0022 + vel; vel *= 0.95; }
      active.g.rotation.y = s.spin ? active.rot : Math.sin(t * 0.0004) * 0.35 + active.rot * 0.6;
      if (!reduce) active.api.update(dt, t);
      camPos.lerp(tPos, 0.06); camLook.lerp(tLook, 0.06); cam.position.copy(camPos); cam.lookAt(camLook);
      statT += dt; if (statT > 200) { statT = 0; renderStats(); }
      if (!reduce && t > pausedUntil) { slideT += dt; tabs[cur].querySelector('em').style.width = Math.min(100, slideT / DUR * 100) + '%'; if (slideT > DUR) show((cur + 1) % SCENES.length, false); }
      renderer.render(sc, cam);
    };
    show(0, false);
    requestAnimationFrame(loop);
  }
}
}
