import { open, close, esc } from './ui.js';
import { sfx } from './audio.js';

const $ = (s) => document.querySelector(s);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const rnd = (n) => Math.floor(Math.random() * n);

// Tambahan helper agar objek/gambar misi di canvas lebih jelas & kontras
function drawClearToken(g, text, x, y, radius, bgColor, borderColor, fontPx = 30) {
  g.save();
  g.beginPath();
  g.arc(x, y, radius, 0, Math.PI * 2);
  g.fillStyle = bgColor;
  g.fill();
  g.lineWidth = 3;
  g.strokeStyle = borderColor;
  g.stroke();
  g.font = `${fontPx}px serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#fff';
  g.fillText(text, x, y + 1);
  g.restore();
}

// ---------- 1. Urutan simbol (memori) ----------
export function sequence({ title, desc, symbols, length }) {
  return new Promise((res) => {
    let round = 0, fails = 0, seq = [], input = [], locked = true, alive = true;
    const lens = [Math.max(2, length - 2), length - 1, length];
    open(`<h2>${title}</h2><p>${desc}</p><div class="mg-status" id="st"></div>
      <div class="syms">${symbols.map((s, i) => `<button class="sym" data-i="${i}">${s}</button>`).join('')}</div>
      <div class="row"><button id="skip" hidden>Lewati tantangan</button></div>`);
    const btns = [...document.querySelectorAll('.sym')];
    const st = (t) => { const e = $('#st'); if (e) e.textContent = t; };
    const flash = (i) => {
      btns[i].classList.add('lit');
      sfx.tone(300 + i * 110, 0.25, 'triangle', 0.2);
      setTimeout(() => btns[i] && btns[i].classList.remove('lit'), 380);
    };
    async function play() {
      locked = true; st('Perhatikan urutannya…');
      await wait(700);
      for (const s of seq) { if (!alive) return; flash(s); await wait(720); }
      locked = false; st('Giliranmu! Ulangi urutannya.');
    }
    function newRound() {
      seq = Array.from({ length: lens[round] }, () => rnd(symbols.length));
      input = []; play();
    }
    btns.forEach((b, i) => (b.onclick = () => {
      if (locked) return;
      flash(i);
      if (i !== seq[input.length]) {
        fails++; sfx.bad(); st('Belum tepat. Perhatikan lagi!'); input = [];
        if (fails >= 2) $('#skip').hidden = false;
        play(); return;
      }
      input.push(i);
      if (input.length === seq.length) {
        round++; locked = true;
        if (round >= 3) { sfx.win(); st('Berhasil!'); setTimeout(() => { alive = false; close(); res(true); }, 900); }
        else { sfx.ok(); st('Bagus! Tingkat berikutnya…'); setTimeout(newRound, 900); }
      }
    }));
    $('#skip').onclick = () => { alive = false; close(); res(true); };
    newRound();
  });
}

// ---------- 2. Irama (gendang / tarian) ----------
export function rhythm({ title, desc, total = 14, need = 9 }) {
  return new Promise((res) => {
    const W = 440, H = 480, LW = W / 4, HIT = 400, FALL = 1500, KEYS = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'], NAMES = ['D', 'F', 'J', 'K'];
    let alive = true, raf = 0, notes = [], hits = 0, start = 0, tries = 0, running = false;
    const flashes = [0, 0, 0, 0];
    open(`<h2>${title}</h2><p>${desc}</p><canvas class="mg" id="cv" width="${W}" height="${H}"></canvas>
      <div class="mg-status" id="st"></div>
      <div class="row"><button id="skip" hidden>Lewati tantangan</button><button class="primary" id="retry" hidden>Coba lagi</button></div>`);
    const cv = $('#cv'), g = cv.getContext('2d');
    const st = (t) => { const e = $('#st'); if (e) e.textContent = t; };

    function begin() {
      tries++; notes = []; hits = 0; running = true;
      let t = 1700;
      for (let i = 0; i < total; i++) { notes.push({ lane: rnd(4), t, hit: false, m: false }); t += 520 + Math.random() * 300; }
      start = performance.now();
      $('#retry').hidden = true;
      st(`Sasaran: ${need} dari ${total} nada`);
      loop();
    }
    function press(l) {
      if (!alive || !running) return;
      flashes[l] = 1;
      const el = performance.now() - start;
      let best = null;
      for (const n of notes) {
        if (n.hit || n.m || n.lane !== l) continue;
        const d = Math.abs(n.t - el);
        if (d < 190 && (!best || d < Math.abs(best.t - el))) best = n;
      }
      if (best) { best.hit = true; hits++; sfx.drum(l); } else sfx.tone(120, 0.1, 'sine', 0.1);
    }
    function loop() {
      if (!alive) return;
      const el = performance.now() - start;
      g.fillStyle = '#2a1a12'; g.fillRect(0, 0, W, H);
      for (let l = 0; l < 4; l++) {
        g.fillStyle = l % 2 ? 'rgba(185,129,79,.10)' : 'rgba(185,129,79,.18)'; g.fillRect(l * LW, 0, LW, H);
        if (flashes[l] > 0) { g.fillStyle = `rgba(224,169,63,${flashes[l] * 0.45})`; g.fillRect(l * LW, 0, LW, H); flashes[l] = Math.max(0, flashes[l] - 0.06); }
        g.fillStyle = '#e4c9a0'; g.font = '700 20px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText(NAMES[l], l * LW + LW / 2, H - 24);
      }
      g.strokeStyle = '#e0a93f'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, HIT); g.lineTo(W, HIT); g.stroke();
      for (const n of notes) {
        if (n.hit) continue;
        const y = HIT - (n.t - el) * (HIT / FALL);
        if (!n.m && el > n.t + 190) n.m = true;
        if (y < -30 || y > H + 30) continue;
        g.fillStyle = n.m ? '#6b4a3a' : '#e8b84f';
        g.beginPath(); g.arc(n.lane * LW + LW / 2, y, 26, 0, 7); g.fill();
        g.strokeStyle = '#4a2e1c'; g.lineWidth = 4; g.stroke();
      }
      g.fillStyle = '#f5e9d3'; g.font = '700 16px Nunito, sans-serif'; g.textAlign = 'left'; g.fillText(`Tepat: ${hits}/${need}`, 10, 24);
      if (el > notes[notes.length - 1].t + 500) return finish();
      raf = requestAnimationFrame(loop);
    }
    function finish() {
      running = false;
      if (hits >= need) { sfx.win(); st('Irama sempurna!'); setTimeout(() => done(), 900); return; }
      sfx.bad(); st(`Baru ${hits} nada tepat. Coba lagi!`);
      $('#retry').hidden = false;
      if (tries >= 2) $('#skip').hidden = false;
    }
    function done() { alive = false; cancelAnimationFrame(raf); removeEventListener('keydown', key); close(); res(true); }
    const key = (e) => { const i = KEYS.indexOf(e.code); if (i >= 0) { e.preventDefault(); press(i); } };
    addEventListener('keydown', key);
    cv.addEventListener('pointerdown', (e) => { const r = cv.getBoundingClientRect(); press(Math.min(3, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 4)))); });
    $('#retry').onclick = begin;
    $('#skip').onclick = done;
    st('Bersiap…');
    setTimeout(begin, 700);
  });
}

// ---------- 3. Berlayar (pinisi) ----------
export function sail({ title, desc }) {
  return new Promise((res) => {
    const W = 440, H = 480, GOAL = 24;
    let alive = true, raf = 0, last = 0, tries = 0;
    let boatX, hearts, time, rocks, wind, windT, spawnT, hurt, over;
    const keys = new Set();
    open(`<h2>${title}</h2><p>${desc}</p><canvas class="mg" id="cv" width="${W}" height="${H}"></canvas>
      <div class="mg-status" id="st"></div>
      <div class="row"><button id="skip" hidden>Lewati tantangan</button><button class="primary" id="retry" hidden>Coba lagi</button></div>`);
    const cv = $('#cv'), g = cv.getContext('2d');
    const st = (t) => { const e = $('#st'); if (e) e.textContent = t; };

    function begin() {
      tries++; boatX = W / 2; hearts = 3; time = 0; rocks = []; wind = 0; windT = 2; spawnT = 1; hurt = 0; over = false;
      $('#retry').hidden = true; st('Tahan kemudi! Hindari karang.');
      last = performance.now(); loop(last);
    }
    function loop(now) {
      if (!alive || over) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      time += dt; windT -= dt; spawnT -= dt; hurt = Math.max(0, hurt - dt);
      if (windT <= 0) { wind = [-1, 0, 1][rnd(3)]; windT = 3 + Math.random() * 2; }
      const dir = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
      boatX = Math.min(W - 30, Math.max(30, boatX + (dir * 240 + wind * 70) * dt));
      if (spawnT <= 0 && time < GOAL - 3) { rocks.push({ x: 30 + Math.random() * (W - 60), y: -30, r: 16 + Math.random() * 12, v: 150 + time * 3 }); spawnT = Math.max(0.45, 1.0 - time * 0.02); }
      for (const r of rocks) {
        r.y += r.v * dt;
        if (!r.dead && Math.hypot(r.x - boatX, r.y - (H - 80)) < r.r + 18) { r.dead = true; hearts--; hurt = 0.5; sfx.bad(); }
      }
      rocks = rocks.filter((r) => !r.dead && r.y < H + 40);
      // gambar
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#e7b98a'); gr.addColorStop(0.35, '#3f7f9a'); gr.addColorStop(1, '#215a75');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2;
      for (let i = 0; i < 9; i++) { const y = ((i * 60 + time * 60) % H); g.beginPath(); for (let x = 0; x <= W; x += 20) g.lineTo(x, y + Math.sin(x * 0.05 + time * 2 + i) * 4); g.stroke(); }
      if (time > GOAL - 5) { const iy = Math.min(70, (time - (GOAL - 5)) * 30) - 20; g.fillStyle = '#c9a27a'; g.beginPath(); g.ellipse(W / 2, iy, 120, 36, 0, 0, 7); g.fill(); g.fillStyle = '#4f7a3a'; g.beginPath(); g.arc(W / 2, iy - 20, 22, 0, 7); g.fill(); }
      for (const r of rocks) { g.fillStyle = '#4a3a30'; g.beginPath(); g.arc(r.x, r.y, r.r, 0, 7); g.fill(); g.fillStyle = '#6b5646'; g.beginPath(); g.arc(r.x - r.r * 0.25, r.y - r.r * 0.25, r.r * 0.45, 0, 7); g.fill(); }
      g.save(); g.translate(boatX, H - 80); if (hurt > 0) g.globalAlpha = 0.5 + 0.5 * Math.sin(time * 40);
      g.fillStyle = '#6b3a1f'; g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(0, 30, 26, 0); g.lineTo(-26, 0); g.fill();
      g.fillStyle = '#4a2c1a'; g.fillRect(-2, -42, 4, 42);
      g.fillStyle = '#f0e2c0'; g.beginPath(); g.moveTo(3, -40); g.lineTo(3, -4); g.lineTo(26, -4); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(-3, -34); g.lineTo(-3, -4); g.lineTo(-20, -4); g.closePath(); g.fill();
      g.restore();
      g.fillStyle = '#f5e9d3'; g.font = '700 16px Nunito, sans-serif'; g.textAlign = 'left';
      g.fillText('♥'.repeat(Math.max(0, hearts)) + '♡'.repeat(3 - Math.max(0, hearts)), 12, 26);
      g.textAlign = 'right'; g.fillText('Angin: ' + (wind < 0 ? '← kiri' : wind > 0 ? 'kanan →' : 'tenang'), W - 12, 26);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(12, 38, W - 24, 8); g.fillStyle = '#e0a93f'; g.fillRect(12, 38, (W - 24) * Math.min(1, time / GOAL), 8);
      if (hearts <= 0) return end(false);
      if (time >= GOAL) return end(true);
      raf = requestAnimationFrame(loop);
    }
    function end(ok) {
      over = true;
      if (ok) { sfx.win(); st('Kamu tiba di pulau kecil! Petunjuk berikutnya ditemukan.'); setTimeout(done, 1100); }
      else { st('Kapal terlalu rusak. Coba lagi!'); $('#retry').hidden = false; if (tries >= 2) $('#skip').hidden = false; }
    }
    function done() { alive = false; cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); close(); res(true); }
    const kd = (e) => { if (['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'].includes(e.code)) { e.preventDefault(); keys.add(e.code); } };
    const ku = (e) => keys.delete(e.code);
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    cv.addEventListener('pointermove', (e) => { if (e.buttons) { const r = cv.getBoundingClientRect(); boatX = ((e.clientX - r.left) / r.width) * W; } });
    $('#retry').onclick = begin;
    $('#skip').onclick = done;
    begin();
  });
}

const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const SKIP_HTML = '<div class="row"><button id="skip" hidden>Lewati tantangan</button><button class="primary" id="retry" hidden>Coba lagi</button></div>';

// ---------- 4. Pasangkan kartu (Tongkonan) ----------
export function memory({ title, desc, symbols }) {
  return new Promise((res) => {
    const deck = shuffle([...symbols, ...symbols]);
    let first = null, lock = false, matched = 0, moves = 0, wrong = 0;
    open(`<h2>${title}</h2><p>${desc}</p><div class="mg-status" id="st">Langkah: 0</div>
      <div class="memgrid">${deck.map((_, i) => `<button class="mem" data-i="${i}">?</button>`).join('')}</div>
      <div class="row"><button id="skip" hidden>Lewati tantangan</button></div>`);
    const btns = [...document.querySelectorAll('.mem')];
    const st = (t) => { const e = $('#st'); if (e) e.textContent = t; };
    btns.forEach((b, i) => (b.onclick = () => {
      if (lock || b.classList.contains('open') || b.classList.contains('done')) return;
      b.textContent = deck[i]; b.classList.add('open'); sfx.tone(400 + i * 30, 0.1, 'triangle', 0.12);
      if (first === null) { first = i; return; }
      moves++; st(`Langkah: ${moves}`);
      const a = first; first = null;
      if (deck[a] === deck[i]) {
        btns[a].classList.replace('open', 'done'); b.classList.replace('open', 'done'); sfx.ok(); matched += 2;
        if (matched === deck.length) { sfx.win(); st('Semua ukiran berpasangan!'); setTimeout(() => { close(); res(true); }, 900); }
      } else {
        wrong++; lock = true; sfx.bad();
        if (wrong >= 8) $('#skip').hidden = false;
        setTimeout(() => { [btns[a], b].forEach((x) => { x.classList.remove('open'); x.textContent = '?'; }); lock = false; }, 750);
      }
    }));
    // intip dulu: semua ukiran terbuka sebentar, hafalkan letaknya
    lock = true;
    btns.forEach((b, i) => { b.textContent = deck[i]; b.classList.add('open'); });
    st('Hafalkan letak ukirannya…');
    setTimeout(() => { btns.forEach((b) => { b.classList.remove('open'); b.textContent = '?'; }); lock = false; st('Langkah: 0'); }, 2600);
    $('#skip').onclick = () => { close(); res(true); };
  });
}

// ---------- 5. Tempa badik (waktu / ketepatan) ----------
export function forge({ title, desc }) {
  return new Promise((res) => {
    const W = 440, H = 300, NEED = 5, BAR_Y = 232;
    let alive = true, raf = 0, last = 0, tries = 0, over = false;
    let p, dir, hits, misses, c, w, v, sparks, shake;
    open(`<h2>${title}</h2><p>${desc}</p><canvas class="mg" id="cv" width="${W}" height="${H}"></canvas>
      <div class="mg-status" id="st"></div>${SKIP_HTML}`);
    const cv = $('#cv'), g = cv.getContext('2d');
    const st = (t) => { const e = $('#st'); if (e) e.textContent = t; };
    const newTarget = () => { w = Math.max(0.1, 0.26 - hits * 0.035); c = 0.2 + Math.random() * 0.6; v = 0.8 + hits * 0.28; };
    function begin() {
      tries++; p = 0; dir = 1; hits = 0; misses = 0; sparks = []; shake = 0; over = false; newTarget();
      $('#retry').hidden = true; st('Tekan Spasi saat penanda di area emas!'); last = performance.now(); loop(last);
    }
    function strike() {
      if (!alive || over) return;
      if (Math.abs(p - c) < w / 2) {
        hits++; sfx.tone(180, 0.25, 'square', 0.18); sfx.tone(900, 0.08, 'triangle', 0.1);
        for (let i = 0; i < 14; i++) sparks.push({ x: 220, y: 150, vx: (Math.random() - 0.5) * 300, vy: -Math.random() * 260, l: 0.5 });
        shake = 0.2; st(`Tempaan tepat ${hits}/${NEED}`);
        if (hits >= NEED) return end(true);
        newTarget();
      } else { misses++; sfx.bad(); st(`Meleset! Sisa kesempatan: ${3 - misses}`); if (misses >= 3) return end(false); }
    }
    function loop(now) {
      if (!alive || over) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      p += dir * v * dt; if (p > 1) { p = 1; dir = -1; } if (p < 0) { p = 0; dir = 1; }
      shake = Math.max(0, shake - dt);
      g.fillStyle = '#241610'; g.fillRect(0, 0, W, H);
      g.save(); if (shake > 0) g.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
      g.fillStyle = '#3a2a22'; g.fillRect(130, 168, 180, 22); g.fillRect(170, 190, 100, 30); g.fillRect(150, 220, 140, 10); // landasan
      const len = 40 + (hits / NEED) * 240; // bilah tumbuh
      const heat = 1 - hits / NEED * 0.4;
      g.fillStyle = `rgb(${Math.floor(120 + 135 * heat)},${Math.floor(60 + 80 * heat)},${Math.floor(40 + 20 * heat)})`;
      g.beginPath(); g.moveTo(220 - len / 2, 150); g.lineTo(220 + len / 2, 142); g.quadraticCurveTo(220 + len / 2 + 22, 154, 220 + len / 2, 166); g.lineTo(220 - len / 2, 166); g.closePath(); g.fill();
      g.fillStyle = '#5a3825'; g.fillRect(220 - len / 2 - 50, 148, 50, 18);
      g.restore();
      for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 600 * dt; s.l -= dt; g.fillStyle = `rgba(255,200,80,${Math.max(0, s.l * 2)})`; g.fillRect(s.x, s.y, 3, 3); }
      sparks = sparks.filter((s) => s.l > 0);
      g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(20, BAR_Y, W - 40, 26);
      g.fillStyle = 'rgba(224,169,63,.85)'; g.fillRect(20 + (c - w / 2) * (W - 40), BAR_Y, w * (W - 40), 26);
      g.fillStyle = '#fff'; g.fillRect(20 + p * (W - 40) - 3, BAR_Y - 8, 6, 42);
      g.fillStyle = '#f5e9d3'; g.font = '700 16px Nunito, sans-serif'; g.textAlign = 'left';
      g.fillText('Tempaan: ' + '●'.repeat(hits) + '○'.repeat(NEED - hits), 14, 26);
      g.textAlign = 'right'; g.fillText('Meleset: ' + misses + '/3', W - 14, 26);
      raf = requestAnimationFrame(loop);
    }
    function end(ok) {
      over = true;
      if (ok) { sfx.win(); st('Bilah badik selesai ditempa!'); setTimeout(done, 1000); }
      else { st('Bilahnya retak. Coba lagi!'); $('#retry').hidden = false; if (tries >= 2) $('#skip').hidden = false; }
    }
    function done() { alive = false; cancelAnimationFrame(raf); removeEventListener('keydown', kd); close(); res(true); }
    const kd = (e) => { if (e.code === 'Space') { e.preventDefault(); strike(); } };
    addEventListener('keydown', kd);
    cv.addEventListener('pointerdown', strike);
    $('#retry').onclick = begin; $('#skip').onclick = done;
    begin();
  });
}

// ---------- 6. Geser kepingan (Lontara) ----------
export function slide({ title, desc }) {
  return new Promise((res) => {
    const CH = ['ᨀ', 'ᨁ', 'ᨂ', 'ᨃ', 'ᨄ', 'ᨅ', 'ᨆ', 'ᨇ'], LAT = ['ka', 'ga', 'nga', 'ngka', 'pa', 'ba', 'ma', 'mpa'];
    let t = [1, 2, 3, 4, 5, 6, 7, 8, 0], moves = 0;
    const adj = (i) => [i - 3, i + 3, i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1].filter((x) => x >= 0 && x < 9);
    for (let k = 0, b = 8; k < 80; k++) { const n = adj(b)[rnd(adj(b).length)]; [t[b], t[n]] = [t[n], t[b]]; b = n; }
    if (t.every((v, i) => v === (i + 1) % 9)) [t[7], t[8]] = [t[8], t[7]];
    open(`<h2>${title}</h2><p>${desc}</p><div class="mg-status" id="st">Langkah: 0</div><div class="slide" id="sl"></div>
      <div class="row"><button id="skip" hidden>Lewati tantangan</button></div>`);
    const st = (x) => { const e = $('#st'); if (e) e.textContent = x; };
    const draw = () => {
      $('#sl').innerHTML = t.map((v, i) => v ? `<button class="tile" data-i="${i}"><span>${CH[v - 1]}<small>${LAT[v - 1]}</small></span></button>` : '<button class="tile blank" disabled></button>').join('');
      document.querySelectorAll('.tile[data-i]').forEach((b) => (b.onclick = () => {
        const i = +b.dataset.i, z = t.indexOf(0);
        if (!adj(i).includes(z)) { sfx.tone(130, 0.08, 'sine', 0.1); return; }
        [t[i], t[z]] = [t[z], t[i]]; moves++; sfx.tone(420 + moves % 5 * 40, 0.08, 'triangle', 0.14); st(`Langkah: ${moves}`);
        draw();
        if (t.every((x, k) => x === (k + 1) % 9)) { sfx.win(); st('Aksara tersusun rapi!'); setTimeout(() => { close(); res(true); }, 1000); }
        else if (moves >= 60) $('#skip').hidden = false;
      }));
    };
    draw();
    $('#skip').onclick = () => { close(); res(true); };
  });
}

// ---------- 7. Pertahankan benteng (Sultan Hasanuddin) ----------
export function defend({ title, desc }) {
  return new Promise((res) => {
    const W = 440, H = 480, NEED = 14;
    let alive = true, raf = 0, last = 0, tries = 0, over = false;
    let ships, lives, score, time, spawn, fx, crowUsed;
    open(`<h2>${title}</h2><p>${desc}</p><canvas class="mg" id="cv" width="${W}" height="${H}"></canvas>
      <div class="mg-status" id="st"></div>${SKIP_HTML}`);
    const cv = $('#cv'), g = cv.getContext('2d');
    const st = (t) => { const e = $('#st'); if (e) e.textContent = t; };
    function begin() {
      tries++; ships = []; lives = 3; score = 0; time = 0; spawn = 0.6; fx = []; over = false; crowUsed = false;
      $('#retry').hidden = true; st('Klik kapal yang mendekat!'); last = performance.now(); loop(last);
    }
    function hit(e) {
      if (!alive || over) return;
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
      // keunikan gerbang ini: klik ayam jantan (sekali saja) agar berkokok dan mengusir semua kapal
      if (!crowUsed && Math.hypot(x - W / 2, y - (H - 28)) < 40) {
        crowUsed = true; sfx.drum(0); sfx.tone(880, 0.4, 'sawtooth', 0.12); sfx.tone(660, 0.3, 'sawtooth', 0.1, 0.15);
        score += ships.length; ships.forEach((sh) => fx.push({ x: sh.x, y: sh.y, l: 0.5 })); ships = [];
        st('Kukuruyuuuk! Semua kapal terusir.');
        if (score >= NEED) end(true);
        return;
      }
      let best = null, bd = 9999;
      for (const s of ships) { const d = Math.hypot(s.x - x, s.y - y); if (d < 42 && d < bd) { best = s; bd = d; } }
      if (best) { ships.splice(ships.indexOf(best), 1); score++; sfx.drum(rnd(4)); fx.push({ x: best.x, y: best.y, l: 0.5 }); if (score >= NEED) end(true); }
    }
    function loop(now) {
      if (!alive || over) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt; spawn -= dt;
      if (spawn <= 0) { ships.push({ x: 40 + Math.random() * (W - 80), y: -20, v: 60 + time * 1.6 + Math.random() * 30 }); spawn = Math.max(0.55, 1.15 - time * 0.015); }
      for (const s of ships) s.y += s.v * dt;
      for (const s of ships) if (s.y > H - 70) { s.dead = true; lives--; sfx.bad(); fx.push({ x: s.x, y: H - 70, l: 0.5, bad: true }); }
      ships = ships.filter((s) => !s.dead);
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2f6f8f'); gr.addColorStop(1, '#1f4f68'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2;
      for (let i = 0; i < 8; i++) { const y = (i * 70 + time * 25) % H; g.beginPath(); for (let x = 0; x <= W; x += 20) g.lineTo(x, y + Math.sin(x * 0.05 + time + i) * 4); g.stroke(); }
      g.fillStyle = '#8a6a47'; g.fillRect(0, H - 56, W, 56); g.fillStyle = '#5a3825'; for (let x = 0; x < W; x += 44) g.fillRect(x + 4, H - 66, 30, 14);
      if (!crowUsed) { g.strokeStyle = 'rgba(224,169,63,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(W / 2, H - 28, 28 + Math.sin(time * 5) * 2, 0, 7); g.stroke(); }
      drawClearToken(g, '🐓', W / 2, H - 28, 26, crowUsed ? 'rgba(90,56,37,.75)' : 'rgba(245,233,211,.94)', crowUsed ? '#9e8268' : '#ffd166', 28);
      for (const s of ships) drawClearToken(g, '⛵', s.x, s.y + 8, 22, 'rgba(245,233,211,.92)', '#ffd166', 26);
      for (const f of fx) { f.l -= dt; g.globalAlpha = Math.max(0, f.l * 2); g.font = '34px serif'; g.fillText(f.bad ? '💥' : '✨', f.x, f.y); g.globalAlpha = 1; }
      fx = fx.filter((f) => f.l > 0);
      g.fillStyle = '#f5e9d3'; g.font = '700 16px Nunito, sans-serif'; g.textAlign = 'left'; g.fillText(`Dihalau: ${score}/${NEED}`, 12, 26);
      g.textAlign = 'right'; g.fillText('♥'.repeat(Math.max(0, lives)) + '♡'.repeat(3 - Math.max(0, lives)), W - 12, 26);
      if (lives <= 0) return end(false);
      raf = requestAnimationFrame(loop);
    }
    function end(ok) {
      over = true;
      if (ok) { sfx.win(); st('Benteng Gowa selamat!'); setTimeout(done, 1000); }
      else { st('Benteng jebol. Coba lagi!'); $('#retry').hidden = false; if (tries >= 2) $('#skip').hidden = false; }
    }
    function done() { alive = false; cancelAnimationFrame(raf); close(); res(true); }
    cv.addEventListener('pointerdown', hit);
    $('#retry').onclick = begin; $('#skip').onclick = done;
    begin();
  });
}

// ---------- 8. Tangkap bahan (Coto) ----------
export function catchGame({ title, desc }) {
  return new Promise((res) => {
    const W = 440, H = 480, NEED = 10, GOOD = ['🥩', '🥜', '🌶️', '🍚', '🍋'], BAD = ['🍫', '🍭', '🪨'];
    let alive = true, raf = 0, last = 0, tries = 0, over = false;
    let bx, items, lives, got, time, spawn;
    const keys = new Set();
    open(`<h2>${title}</h2><p>${desc}</p><canvas class="mg" id="cv" width="${W}" height="${H}"></canvas>
      <div class="mg-status" id="st"></div>${SKIP_HTML}`);
    const cv = $('#cv'), g = cv.getContext('2d');
    const st = (t) => { const e = $('#st'); if (e) e.textContent = t; };
    function begin() {
      tries++; bx = W / 2; items = []; lives = 3; got = 0; time = 0; spawn = 0.5; over = false;
      $('#retry').hidden = true; st('Tangkap bahan Coto, hindari makanan yang salah!'); last = performance.now(); loop(last);
    }
    function loop(now) {
      if (!alive || over) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt; spawn -= dt;
      const dir = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
      bx = Math.min(W - 40, Math.max(40, bx + dir * 320 * dt));
      if (spawn <= 0) { const good = Math.random() < 0.68; items.push({ x: 30 + Math.random() * (W - 60), y: -20, v: 130 + time * 4, good, e: (good ? GOOD : BAD)[rnd(good ? GOOD.length : BAD.length)] }); spawn = Math.max(0.42, 0.8 - time * 0.006); }
      for (const it of items) {
        it.y += it.v * dt;
        if (!it.dead && it.y > H - 74 && it.y < H - 30 && Math.abs(it.x - bx) < 50) {
          it.dead = true;
          if (it.good) { got++; sfx.ok(); if (got >= NEED) end(true); } else { lives--; sfx.bad(); if (lives <= 0) end(false); }
        }
      }
      items = items.filter((i) => !i.dead && i.y < H + 30);
      g.fillStyle = '#4a2e1c'; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(224,169,63,.08)'; for (let i = 0; i < 6; i++) g.fillRect(i * 80, 0, 40, H);
      for (const it of items) {
        if (it.good) drawClearToken(g, it.e, it.x, it.y + 6, 22, 'rgba(245,233,211,.94)', '#ffd166', 28);
        else drawClearToken(g, it.e, it.x, it.y + 6, 22, 'rgba(122,46,29,.94)', '#ff8a65', 28);
      }
      drawClearToken(g, '🍲', bx, H - 34, 32, 'rgba(245,233,211,.95)', '#ffd166', 38);
      g.fillStyle = '#f5e9d3'; g.font = '700 16px Nunito, sans-serif'; g.textAlign = 'left'; g.fillText(`Bahan: ${got}/${NEED}`, 12, 26);
      g.textAlign = 'right'; g.fillText('♥'.repeat(Math.max(0, lives)) + '♡'.repeat(3 - Math.max(0, lives)), W - 12, 26);
      if (!over) raf = requestAnimationFrame(loop);
    }
    function end(ok) {
      over = true;
      if (ok) { sfx.win(); st('Mangkuk Coto penuh bahan!'); setTimeout(done, 1000); }
      else { st('Terlalu banyak bahan salah. Coba lagi!'); $('#retry').hidden = false; if (tries >= 2) $('#skip').hidden = false; }
    }
    function done() { alive = false; cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); close(); res(true); }
    const kd = (e) => { if (['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'].includes(e.code)) { e.preventDefault(); keys.add(e.code); } };
    const ku = (e) => keys.delete(e.code);
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); if (e.buttons || e.pointerType === 'mouse') bx = ((e.clientX - r.left) / r.width) * W; });
    $('#retry').onclick = begin; $('#skip').onclick = done;
    begin();
  });
}

// ---------- 9. Labirin anjungan (Losari) ----------
export function maze({ title, desc }) {
  return new Promise((res) => {
    const N = 17, CS = 26, S = N * CS;
    const m = Array.from({ length: N }, () => Array(N).fill(1));
    (function carve(x, y) {
      m[y][x] = 0;
      for (const [dx, dy] of shuffle([[2, 0], [-2, 0], [0, 2], [0, -2]])) {
        const nx = x + dx, ny = y + dy;
        if (nx > 0 && ny > 0 && nx < N - 1 && ny < N - 1 && m[ny][nx]) { m[y + dy / 2][x + dx / 2] = 0; carve(nx, ny); }
      }
    })(1, 1);
    let px = 1, py = 1, alive = true, won = false;
    open(`<h2>${title}</h2><p>${desc}</p><canvas class="mg" id="cv" width="${S}" height="${S}"></canvas>
      <div class="dpad"><span></span><button data-d="up">↑</button><span></span><button data-d="left">←</button><button data-d="down">↓</button><button data-d="right">→</button></div>
      <div class="mg-status" id="st"></div><div class="row"><button id="skip" hidden>Lewati tantangan</button></div>`);
    const g = $('#cv').getContext('2d');
    const st = (t) => { const e = $('#st'); if (e) e.textContent = t; };
    const draw = () => {
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { g.fillStyle = m[y][x] ? '#5a3825' : '#e6cfa8'; g.fillRect(x * CS, y * CS, CS, CS); if (m[y][x]) { g.fillStyle = '#6b4228'; g.fillRect(x * CS + 2, y * CS + 2, CS - 4, CS - 4); } }
      // keunikan gerbang ini: senja gelap, hanya sekitar lenteramu yang terlihat
      const cx = px * CS + CS / 2, cy = py * CS + CS / 2;
      const gr = g.createRadialGradient(cx, cy, CS * 1.6, cx, cy, CS * 4.6);
      gr.addColorStop(0, 'rgba(18,9,5,0)'); gr.addColorStop(1, 'rgba(18,9,5,0.95)');
      g.fillStyle = gr; g.fillRect(0, 0, S, S);
      const sx = (N - 2) * CS + CS / 2;
      g.fillStyle = 'rgba(255,190,90,.35)'; g.beginPath(); g.arc(sx, sx, CS * 0.95, 0, 7); g.fill(); // cahaya matahari terbenam selalu tampak
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '22px serif';
      g.fillText('🌅', sx, sx);
      g.fillText('🚶', cx, cy);
    };
    function go(dx, dy) {
      if (!alive || won) return;
      const nx = px + dx, ny = py + dy;
      if (m[ny] && m[ny][nx] === 0) { px = nx; py = ny; sfx.tone(300 + (px + py) * 8, 0.05, 'triangle', 0.08); draw(); }
      if (px === N - 2 && py === N - 2) { won = true; sfx.win(); st('Kamu sampai di ujung anjungan!'); setTimeout(done, 1000); }
    }
    const D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    document.querySelectorAll('.dpad button').forEach((b) => (b.onclick = () => go(...D[b.dataset.d])));
    const kd = (e) => {
      const k = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right' }[e.code];
      if (k) { e.preventDefault(); go(...D[k]); }
    };
    function done() { alive = false; clearTimeout(tm); removeEventListener('keydown', kd); close(); res(true); }
    addEventListener('keydown', kd);
    const tm = setTimeout(() => { const s = $('#skip'); if (s) s.hidden = false; }, 60000);
    $('#skip').onclick = done;
    draw();
  });
}

// ---------- Puzzle akhir: susun delapan lambang (membuka Pintu Keluar) ----------
export function gatePuzzle(rooms) {
  return new Promise((res) => {
    const MAX_LIVES = 3;
    let seq, step, lives, mistakes = 0;
    const factsOf = (r) => String(r.lore[r.lore.length - 1] || '').split('\n').slice(1).map((x) => x.replace(/^•\s*/, '')).filter(Boolean);
    const render = (fb = '') => {
      const r = seq[step];
      const clues = shuffle(factsOf(r).length ? factsOf(r) : [r.culture]);
      const options = shuffle(seq.slice(step));
      open(`<h2>Meja Peta: Kunci Pintu Keluar</h2>
        <p>Cocokkan petunjuk dengan lambang yang tepat. Urutannya diacak dan nama ruangan disembunyikan.</p>
        <div class="gate-slots">${seq.map((x, i) => `<i class="${i < step ? 'on' : i === step ? 'now' : ''}">${i < step ? x.icon : i + 1}</i>`).join('')}</div>
        <h3 class="gate-clue">Petunjuk ${step + 1} dari ${seq.length}</h3>
        ${clues.map((c) => `<p class="gate-fact">• ${esc(c)}</p>`).join('')}
        <div class="mg-status" id="fb">${'♥'.repeat(lives)}${'♡'.repeat(MAX_LIVES - lives)} ${fb}</div>
        <div class="gate-chips">${options.map((x) => `<button class="chip2" data-id="${x.id}"><b>${x.icon}</b><span>${esc(x.name)}</span></button>`).join('')}</div>`);
      document.querySelectorAll('.chip2').forEach((b) => (b.onclick = () => {
        if (+b.dataset.id === r.id) {
          sfx.ok(); step++;
          if (step >= seq.length) { sfx.win(); open('<h2>Delapan lambang tersusun!</h2><p style="text-align:center">Meja peta bersinar terang dan sebuah pintu muncul di baliknya.</p>'); setTimeout(() => { close(); res(mistakes); }, 1600); }
          else render('Tepat!');
        } else {
          sfx.bad(); mistakes++; lives--; b.classList.add('bad'); b.disabled = true;
          if (lives <= 0) start('Terlalu banyak salah. Lambang bergetar dan susunannya diacak ulang!');
          else $('#fb').textContent = `${'♥'.repeat(lives)}${'♡'.repeat(MAX_LIVES - lives)} Bukan itu. Cocokkan petunjuk dengan seksama.`;
        }
      }));
    };
    const start = (msg = '') => { seq = shuffle([...rooms]); step = 0; lives = MAX_LIVES; render(msg); };
    start();
  });
}
