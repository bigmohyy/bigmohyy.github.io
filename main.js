/* Shared script for every page. Each part only runs where its elements exist. */
{
const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const F = 'font-family="Inter,sans-serif"', M = 'font-family="JetBrains Mono,monospace"';

/* ---------- nav: mobile menu ---------- */
const nav = document.querySelector('nav');
const menu = $('menu');
if (menu) menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', open);
  menu.textContent = open ? '✕' : '☰';
});

/* ---------- footer year ---------- */
document.querySelectorAll('.yr').forEach(e => e.textContent = new Date().getFullYear());

/* ---------- copy email ---------- */
const copy = $('copy');
if (copy) copy.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('mail').textContent); copy.textContent = 'Copied ✓'; }
  catch (e) { copy.textContent = 'Select & copy'; }
  setTimeout(() => copy.textContent = 'Copy email', 2000);
});

/* ---------- seat-race illustration (used on Projects and as 3D fallback) ---------- */
const seatRace = () => {
  let o = ''; const sold = new Set(['0-2','0-3','1-5','1-6','2-1','2-8','3-9','4-2','4-7','5-4','5-5']), held = new Set(['2-6','2-7']); let tx = 0, ty = 0;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 11; c++) {
    const k = `${r}-${c}`, off = c - 5, x = 230 + off * 34, y = 70 + r * 32 + Math.abs(off) ** 1.6 * 1.2;
    let f = '#24315c', s = '#33437a', cl = '';
    if (sold.has(k)) { f = '#00add8'; s = '#7fdcf2'; }
    if (held.has(k)) { f = '#ff7a59'; s = '#ffb39f'; cl = 'class="pul"'; }
    if (k === '2-5') { f = '#fff'; s = '#7fdcf2'; tx = x; ty = y; }
    o += `<rect ${cl} x="${(x-13).toFixed(1)}" y="${(y-10).toFixed(1)}" width="26" height="20" rx="5" fill="${f}" stroke="${s}" transform="rotate(${(off*2.2).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  return `<svg viewBox="0 0 460 360" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:560px"><style>.pul{animation:p 1.6s ease-in-out infinite}@keyframes p{50%{opacity:.45}}</style><path d="M110 20 Q230 -6 350 20 L336 44 Q230 26 124 44Z" fill="#2b3b70" stroke="#3b4c86"/><text x="230" y="38" text-anchor="middle" ${F} font-size="13" font-weight="600" fill="#9fb0d3">Stage</text>${o}<rect x="18" y="282" width="200" height="56" rx="12" fill="#070d1f" stroke="#3ddc97" stroke-width="1.5"/><text x="32" y="304" ${M} font-size="12" fill="#9fb0d3">Fan A · POST /holds</text><text x="32" y="325" ${M} font-size="13" fill="#3ddc97">201 Created</text><rect x="242" y="282" width="200" height="56" rx="12" fill="#070d1f" stroke="#ff7a59" stroke-width="1.5"/><text x="256" y="304" ${M} font-size="12" fill="#9fb0d3">Fan B · POST /holds</text><text x="256" y="325" ${M} font-size="13" fill="#ff9f86">409 unavailable</text><path d="M118 282 C118 250 ${tx-20} ${ty+40} ${tx-4} ${ty+11}" fill="none" stroke="#3ddc97" stroke-width="2"/><path d="M342 282 C342 250 ${tx+30} ${ty+50} ${tx+8} ${ty+11}" fill="none" stroke="#ff7a59" stroke-width="2" stroke-dasharray="5 5"/></svg>`;
};

/* ---------- project cover art ---------- */
const art = {
  seats: seatRace,
  nilevest: () => { let c = ''; const v = [150,138,146,128,120,126,108,98,104,86,74,80,62]; v.forEach((y, i) => { const x = 40 + i * 26, up = i === 0 || y < v[i-1]; c += `<line x1="${x}" y1="${y-14}" x2="${x}" y2="${y+18}" stroke="${up?'#3ddc97':'#ff7a59'}" stroke-width="1.5"/><rect x="${x-6}" y="${y-6}" width="12" height="16" rx="2" fill="${up?'#3ddc97':'#ff7a59'}"/>`; });
    return `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="nv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#062b2e"/><stop offset="1" stop-color="#0b1838"/></linearGradient></defs><rect width="400" height="225" fill="url(#nv)"/><g stroke="#ffffff10">${[50,90,130,170].map(y => `<line x1="0" y1="${y}" x2="400" y2="${y}"/>`).join('')}</g>${c}<polyline points="40,170 120,150 200,125 280,100 360,62" fill="none" stroke="#7fdcf2" stroke-width="2" stroke-dasharray="5 5"/><g ${F} font-size="11" font-weight="600"><rect x="250" y="150" width="62" height="24" rx="12" fill="#0b1838" stroke="#7fdcf2"/><text x="281" y="166" text-anchor="middle" fill="#7fdcf2">Planner</text><rect x="320" y="150" width="62" height="24" rx="12" fill="#0b1838" stroke="#3ddc97"/><text x="351" y="166" text-anchor="middle" fill="#3ddc97">Analyst</text><rect x="285" y="188" width="62" height="24" rx="12" fill="#0b1838" stroke="#ffd59e"/><text x="316" y="204" text-anchor="middle" fill="#ffd59e">RAG</text><path d="M312 162h8M296 174l12 14M336 174l-12 14" stroke="#ffffff55"/></g><text x="22" y="30" ${M} font-size="12" fill="#9fb0d3">EGX · mid / long term</text></svg>`; },
  pharaoh: () => `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ph" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a12"/><stop offset="1" stop-color="#1a1408"/></linearGradient></defs><rect width="400" height="225" fill="url(#ph)"/><path d="M0 190 L70 120 L140 190 Z" fill="#5a4220"/><path d="M90 190 L150 130 L210 190 Z" fill="#6e5228"/><path d="M0 190h400v35H0z" fill="#2a1f0c"/><rect x="250" y="34" width="56" height="150" rx="28" fill="none" stroke="#e6c27a" stroke-width="3"/><line x1="246" y1="190" x2="310" y2="190" stroke="#e6c27a" stroke-width="3"/><g fill="#e6c27a"><circle cx="278" cy="62" r="9"/><rect x="268" y="82" width="20" height="5" rx="2"/><path d="M270 102h16l-8 16z"/><rect x="276" y="126" width="4" height="22"/><circle cx="278" cy="160" r="5"/></g><g ${F} font-size="12"><rect x="22" y="26" width="196" height="30" rx="15" fill="#00000066" stroke="#e6c27a66"/><text x="36" y="46" fill="#f5e6c4">Who built <tspan fill="#ffd59e" font-weight="700">Abu Simbel</tspan>?</text><rect x="60" y="66" width="150" height="30" rx="15" fill="#e6c27a"/><text x="74" y="86" fill="#2a1f0c" font-weight="700">Ramesses II</text></g><g ${M} font-size="10"><text x="330" y="70" fill="#e6c27a">PERSON</text><text x="330" y="110" fill="#e6c27a99">PLACE</text><text x="330" y="150" fill="#e6c27a66">DATE</text></g></svg>`,
  pitch: () => { const H = [[150,70],[120,140],[180,110],[90,95],[200,170]], A = [[250,80],[230,150],[290,120],[310,60],[270,180]]; return `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="225" fill="#0f5132"/>${[0,1,2,3,4,5,6,7].map(i => `<rect x="${i*50}" y="0" width="25" height="225" fill="#ffffff07"/>`).join('')}<g fill="none" stroke="#ffffffaa" stroke-width="2"><rect x="16" y="14" width="368" height="197"/><line x1="200" y1="14" x2="200" y2="211"/><circle cx="200" cy="112" r="30"/><rect x="16" y="62" width="50" height="100"/><rect x="334" y="62" width="50" height="100"/></g>${H.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#e63946" stroke="#fff" stroke-width="1.5"/>`).join('')}${A.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#4dabf7" stroke="#fff" stroke-width="1.5"/>`).join('')}<path d="M120 140 Q150 120 176 116" stroke="#ffd166" stroke-width="2" fill="none" stroke-dasharray="3 4"/><circle cx="180" cy="114" r="4.5" fill="#fff"/><circle cx="180" cy="110" r="22" fill="none" stroke="#ffd166" stroke-width="1.5"/><rect x="22" y="182" width="128" height="22" rx="11" fill="#00000088"/><text x="86" y="197" text-anchor="middle" ${M} font-size="11" fill="#ffd166">possession: H</text></svg>`; },
  ransom: () => { let c = ''; for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { const bad = r === 1 && k === 3; c += `<g transform="translate(${26+k*40} ${36+r*44})"><path d="M0 0h22l8 8v26H0z" fill="${bad?'#ff7a5933':'#ffffff10'}" stroke="${bad?'#ff7a59':'#ffffff33'}"/><path d="M22 0v8h8" fill="none" stroke="${bad?'#ff7a59':'#ffffff33'}"/></g>`; }
    const e = [.42,.51,.38,.97,.47,.55,.4]; return `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="225" fill="#14101f"/>${c}<g>${e.map((v,i) => `<rect x="${284+i*14}" y="${170-v*120}" width="9" height="${v*120}" rx="2" fill="${v>.9?'#ff7a59':'#7c6cf0'}"/>`).join('')}</g><text x="284" y="190" ${M} font-size="10" fill="#9fb0d3">entropy</text><rect x="150" y="96" width="120" height="26" rx="13" fill="#ff7a59"/><text x="210" y="113" text-anchor="middle" ${M} font-size="11" font-weight="500" fill="#14101f">malicious · 0.97</text></svg>`; },
  reddit: () => `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="225" fill="#1c0f0a"/><circle cx="330" cy="40" r="90" fill="#ff4500" opacity=".18"/><rect x="128" y="14" width="144" height="230" rx="22" fill="#0e0e10" stroke="#ffffff33" stroke-width="2"/><rect x="136" y="26" width="128" height="40" rx="8" fill="#ff4500"/><circle cx="156" cy="72" r="14" fill="#fff" stroke="#0e0e10" stroke-width="3"/><rect x="176" y="72" width="56" height="7" rx="3" fill="#ffffffcc"/><rect x="176" y="84" width="36" height="5" rx="2" fill="#ffffff55"/><rect x="226" y="76" width="32" height="16" rx="8" fill="#ff4500"/><text x="242" y="88" text-anchor="middle" ${F} font-size="9" font-weight="700" fill="#fff">Join</text>${[104,148].map(y => `<rect x="140" y="${y}" width="120" height="38" rx="8" fill="#1d1d21"/><rect x="148" y="${y+8}" width="70" height="6" rx="3" fill="#ffffff99"/><rect x="148" y="${y+20}" width="96" height="5" rx="2" fill="#ffffff40"/>`).join('')}<g transform="translate(296 120)"><path d="M0 -26 L22 -18 V2 C22 16 11 24 0 30 C-11 24 -22 16 -22 2 V-18 Z" fill="#ff4500" stroke="#fff" stroke-width="2"/><path d="M-8 2 l6 6 l11 -13" stroke="#fff" stroke-width="3" fill="none"/></g><text x="296" y="172" text-anchor="middle" ${M} font-size="10" fill="#ffb199">mod tools</text></svg>`,
  ehgez: () => `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="225" fill="#0b2a1c"/><path d="M0 225 Q200 120 400 225" fill="#0f5132"/><g transform="translate(60 52) rotate(-6)"><rect width="280" height="120" rx="14" fill="#f4f1e8"/><line x1="200" y1="8" x2="200" y2="112" stroke="#0b2a1c55" stroke-dasharray="5 5" stroke-width="2"/><circle cx="200" cy="0" r="10" fill="#0b2a1c"/><circle cx="200" cy="120" r="10" fill="#0b2a1c"/><text x="20" y="30" ${M} font-size="10" fill="#0f5132">EGYPTIAN PREMIER LEAGUE</text><text x="20" y="62" ${F} font-size="22" font-weight="800" fill="#0b132b">HOME vs AWAY</text><text x="20" y="88" ${M} font-size="11" fill="#33415c">Gate 3 · Block B · Seat 14</text><g fill="#0b132b">${[0,1,2,3,4].map(i => [0,1,2,3,4].map(j => ((i*3+j*7)%3) ? `<rect x="${218+i*9}" y="${34+j*9}" width="8" height="8"/>` : '').join('')).join('')}</g></g></svg>`,
  gdocs: () => `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="225" fill="#0c1a3a"/><circle cx="60" cy="40" r="120" fill="#1a73e8" opacity=".12"/><g transform="translate(118 18)"><rect width="164" height="200" rx="8" fill="#f4f6fb"/><rect x="16" y="20" width="90" height="9" rx="3" fill="#1a2b4c"/>${[44,58,72,86,108,122,136,150,164].map((y,i)=>`<rect x="16" y="${y}" width="${[132,120,128,70,132,112,124,96,60][i]}" height="6" rx="3" fill="#b8c2d6"/>`).join('')}<rect x="88" y="70" width="2" height="14" fill="#e8453c"/><rect x="88" y="58" width="22" height="11" rx="3" fill="#e8453c"/><text x="99" y="66.5" text-anchor="middle" ${F} font-size="8" font-weight="700" fill="#fff">A</text><rect x="62" y="134" width="2" height="14" fill="#34a853"/><rect x="62" y="122" width="22" height="11" rx="3" fill="#34a853"/><text x="73" y="130.5" text-anchor="middle" ${F} font-size="8" font-weight="700" fill="#fff">B</text></g><g ${M} font-size="10"><circle cx="58" cy="112" r="20" fill="#e8453c"/><text x="58" y="116" text-anchor="middle" fill="#fff">A</text><circle cx="342" cy="112" r="20" fill="#34a853"/><text x="342" y="116" text-anchor="middle" fill="#fff">B</text><path d="M80 104h30M110 120h-30" stroke="#7fdcf2" stroke-width="2"/><path d="M290 104h30M320 120h-30" stroke="#7fdcf2" stroke-width="2"/><text x="200" y="214" text-anchor="middle" fill="#7fdcf2">WebSocket sync</text></g></svg>`,
  ehgezly: () => { let c=''; const fill=new Set([1,4,6,9,10,15,17,20,22]); for(let r=0;r<4;r++)for(let k=0;k<6;k++){const i=r*6+k;c+=`<rect x="${150+k*36}" y="${70+r*30}" width="30" height="24" rx="4" fill="${fill.has(i)?'#22c55e':'#ffffff12'}" stroke="${fill.has(i)?'#86efac':'#ffffff22'}"/>`;}
    return `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="225" fill="#0d1b2a"/><g transform="translate(20 16)"><rect width="360" height="194" rx="10" fill="#14233a" stroke="#ffffff22"/><rect width="360" height="26" rx="10" fill="#1f3354"/><text x="14" y="17" ${M} font-size="10" fill="#9fb0d3">Ehgezly · Book a court</text><g transform="translate(14 40)"><rect width="104" height="140" rx="8" fill="#0f5132"/><rect x="10" y="10" width="84" height="120" fill="none" stroke="#ffffffaa" stroke-width="1.5"/><line x1="10" y1="70" x2="94" y2="70" stroke="#ffffffaa" stroke-width="1.5"/><circle cx="52" cy="70" r="12" fill="none" stroke="#ffffffaa" stroke-width="1.5"/></g></g>${c}<g ${M} font-size="9" fill="#9fb0d3">${['Sat','Sun','Mon','Tue','Wed','Thu'].map((d,k)=>`<text x="${165+k*36}" y="62" text-anchor="middle">${d}</text>`).join('')}</g><rect x="150" y="190" width="96" height="20" rx="10" fill="#22c55e"/><text x="198" y="204" text-anchor="middle" ${F} font-size="10" font-weight="700" fill="#052e16">Booked ✓</text></svg>`; },
  os: () => { const rows=[['P1',[[0,40,'#7fdcf2'],[120,40,'#7fdcf2']]],['P2',[[40,50,'#c4b5fd']]],['P3',[[90,30,'#3ddc97'],[200,50,'#3ddc97']]],['P4',[[160,40,'#ffd59e'],[250,40,'#ffd59e']]]];
    return `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="225" fill="#0b0f1e"/><g ${M} font-size="11">${rows.map(([n,b],r)=>`<text x="26" y="${62+r*36}" fill="#9fb0d3">${n}</text>${b.map(([x,w,c])=>`<rect x="${60+x}" y="${48+r*36}" width="${w}" height="20" rx="4" fill="${c}"/>`).join('')}`).join('')}<line x1="60" y1="190" x2="370" y2="190" stroke="#ffffff44"/>${[0,1,2,3,4,5,6].map(i=>`<line x1="${60+i*50}" y1="186" x2="${60+i*50}" y2="194" stroke="#ffffff44"/><text x="${60+i*50}" y="208" text-anchor="middle" fill="#ffffff66" font-size="9">${i*5}</text>`).join('')}<rect x="250" y="16" width="44" height="20" rx="10" fill="#00add822" stroke="#7fdcf2"/><text x="272" y="30" text-anchor="middle" fill="#7fdcf2" font-size="10">RR</text><rect x="300" y="16" width="44" height="20" rx="10" fill="#ffffff0a" stroke="#ffffff33"/><text x="322" y="30" text-anchor="middle" fill="#9fb0d3" font-size="10">SJF</text><rect x="350" y="16" width="40" height="20" rx="10" fill="#ffffff0a" stroke="#ffffff33"/><text x="370" y="30" text-anchor="middle" fill="#9fb0d3" font-size="10">HPF</text><text x="26" y="30" fill="#ffffff88">scheduler.log</text></g></svg>`; },
};
document.querySelectorAll('[data-art]').forEach(el => { const f = art[el.dataset.art]; if (f) el.innerHTML = f(); });

/* ---------- experience: company images (fall back to a clean name tile) ---------- */
document.querySelectorAll('[data-logo]').forEach(el => {
  const img = new Image();
  img.alt = el.dataset.name + ' logo';
  img.onload = () => { el.classList.add('has-img'); el.innerHTML = ''; el.append(img); };
  img.src = el.dataset.logo;
});

/* ---------- project filters ---------- */
const fb = [...document.querySelectorAll('.filters button')];
fb.forEach(b => b.addEventListener('click', () => {
  fb.forEach(x => x.setAttribute('aria-pressed', x === b));
  const f = b.dataset.f;
  document.querySelectorAll('[data-cat]').forEach(el => { el.hidden = !(f === 'all' || el.dataset.cat === f); });
}));

/* ---------- card tilt + spotlight ---------- */
if (!reduce && matchMedia('(hover:hover)').matches) {
  document.querySelectorAll('.card').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
      c.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 6}deg) translateY(-4px)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}

/* ---------- experience: slides + right rail ---------- */
const slides = [...document.querySelectorAll('.slide')];
const rail = $('rail');
if (slides.length && rail) {
  document.documentElement.classList.add('snap');
  rail.innerHTML = slides.map((s, i) => `<button type="button" aria-label="Go to ${s.dataset.label}" data-i="${i}"><i></i></button>`).join('') + `<button type="button" class="next" aria-label="Next role" id="nextSlide">↓</button>`;
  const dots = [...rail.querySelectorAll('[data-i]')];
  let cur = 0;
  const setCur = i => { cur = i; slides.forEach((s, k) => s.classList.toggle('on', k === i)); dots.forEach((d, k) => d.setAttribute('aria-current', k === i)); };
  dots.forEach(d => d.addEventListener('click', () => slides[+d.dataset.i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })));
  $('nextSlide').addEventListener('click', () => slides[Math.min(cur + 1, slides.length - 1)].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));
  const pick = () => { const mid = innerHeight / 2; let best = 0, bd = 1e9; slides.forEach((s, i) => { const r = s.getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - mid); if (d < bd) { bd = d; best = i; } }); if (best !== cur || !slides[best].classList.contains('on')) setCur(best); };
  addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick); pick();
  addEventListener('keydown', e => { if (e.target.closest('input,textarea')) return; if (e.key === 'ArrowDown' || e.key === 'PageDown') { const n = slides[cur + 1]; if (n && slides[cur].getBoundingClientRect().top > -10) { e.preventDefault(); n.scrollIntoView({ behavior: 'smooth' }); } } });
}


/* ---------- custom cursor (mouse users only) ---------- */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const root = document.documentElement;
  const dot = document.createElement('div'); dot.className = 'cur-dot';
  const box = document.createElement('div'); box.className = 'cur-box';
  box.innerHTML = '<i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i><span class="cur-lbl"></span>';
  document.body.append(box, dot); root.classList.add('has-cur', 'cur-hide');
  const lbl = box.querySelector('.cur-lbl');
  const FRAME = 'a, button, .card';
  const label = el => el.matches('.card, .mrow') ? 'open ↗' : el.id === 'copy' ? 'copy' : el.matches('a[target=_blank]') ? '↗' : '';
  let mx = -100, my = -100, x = -100, y = -100, w = 30, h = 30, tx, ty, tw = 30, th = 30, down = false, target = null;
  const pick = () => {
    const el = document.elementFromPoint(mx, my);
    const stage = el && el.closest('.stage');
    target = !stage && el ? el.closest(FRAME) : null;
    let text = !stage && target ? label(target) : '';
    lbl.textContent = text; box.classList.toggle('lbl', !!text); box.classList.toggle('on', !!target);
  };
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; root.classList.remove('cur-hide'); pick(); }, { passive: true });
  addEventListener('scroll', pick, { passive: true });
  document.addEventListener('pointerleave', () => root.classList.add('cur-hide'));
  addEventListener('blur', () => root.classList.add('cur-hide'));
  addEventListener('pointerdown', () => down = true); addEventListener('pointerup', () => down = false);
  const k = reduce ? 1 : 0.22;
  const frame = () => {
    if (target && target.isConnected) {
      const r = target.getBoundingClientRect(), pad = target.matches('.card') ? 8 : 6;
      tw = r.width + pad * 2; th = r.height + pad * 2; tx = r.left - pad; ty = r.top - pad;
    } else { const s = down ? 20 : 30; tw = s; th = s; tx = mx - s / 2; ty = my - s / 2; }
    if (down && target) { tx += 4; ty += 4; tw -= 8; th -= 8; }
    x += (tx - x) * k; y += (ty - y) * k; w += (tw - w) * k; h += (th - h) * k;
    box.style.transform = `translate(${x}px,${y}px)`; box.style.width = w + 'px'; box.style.height = h + 'px';
    dot.style.transform = `translate(${mx}px,${my}px)`;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/* ---------- home: typing roles ---------- */
const roleEl = $('role');
if (roleEl && !reduce) {
  const roles = ['Backend & AI engineer', 'I design systems that stay correct', 'I build AI agents for real products', 'Go · PostgreSQL · Python · LangGraph'];
  let ri = 0, ci = roles[0].length, del = true;
  const tick = () => {
    if (del) { ci--; if (ci <= 0) { del = false; ri = (ri + 1) % roles.length; } }
    else { ci++; if (ci >= roles[ri].length) { del = true; roleEl.textContent = roles[ri]; return setTimeout(tick, 2200); } }
    roleEl.textContent = roles[ri].slice(0, Math.max(0, ci)); setTimeout(tick, del ? 28 : 55);
  };
  setTimeout(tick, 2600);
}

window.seatRace = seatRace;
}
