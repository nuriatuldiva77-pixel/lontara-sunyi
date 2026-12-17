import { sfx, cue } from './audio.js';
import { tx } from './persona.js';

const $ = (s) => document.querySelector(s);
const modal = $('#modal');
const card = $('#card');

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const isOpen = () => !modal.hidden;

// Tambahan: sinkronkan status modal ke body agar CSS dapat mengatur lapisan/tumpang tindih
function syncModalBodyState(isVisible) {
  if (document.body) {
    document.body.classList.toggle('modal-open', Boolean(isVisible));
  }
}

export function open(html, cls = '') {
  card.className = cls;
  card.innerHTML = html;
  modal.hidden = false;
  syncModalBodyState(true);
  return card;
}
export function close() {
  modal.hidden = true;
  card.innerHTML = '';
  syncModalBodyState(false);
}

export function toast(msg, ms = 2600) {
  const d = document.createElement('div');
  d.textContent = msg;
  $('#toast').appendChild(d);
  setTimeout(() => d.remove(), ms);
}

export function curtain(on) {
  const c = $('#curtain');
  c.classList.toggle('on', on);
  return new Promise((r) => setTimeout(r, 470));
}

// dialog bertahap. Baris boleh berupa teks biasa, atau {who, text} (who === 'narr' = narasi)
let cancelFn = null;
export function cancelActive() { if (cancelFn) { const f = cancelFn; cancelFn = null; f(); } }

export function say(title, lines) {
  return new Promise((res) => {
    let i = 0;
    const finish = () => { cancelFn = null; close(); removeEventListener('keydown', key); res(); };
    const render = () => {
      const l = lines[i], obj = typeof l === 'string' ? { who: title, text: l } : l;
      if (obj.snd) cue(obj.snd);
      const narr = obj.who === 'narr', name = tx(narr ? title : obj.who), last = i >= lines.length - 1;
      open(`${name ? `<div class="who">${esc(name)}</div>` : ''}<p class="say${narr ? ' narr' : ''}">${esc(tx(obj.text))}</p>
        <div class="row">${last ? '' : '<button id="sk" class="ghost">Lewati dialog ▶▶</button>'}<button class="primary" id="nx">${last ? 'Tutup' : 'Lanjut'}</button></div>`, 'dialog');
      $('#nx').onclick = next;
      const sk = $('#sk'); if (sk) sk.onclick = () => { sfx.click(); finish(); };
    };
    const key = (e) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); next(); } };
    const next = () => { sfx.click(); if (++i >= lines.length) finish(); else render(); };
    cancelFn = finish;
    addEventListener('keydown', key);
    render();
  });
}

// kartu judul (judul ruangan / adegan)
export function titleCard(title, sub, ms = 2600) {
  return new Promise((res) => {
    open(`<h2 style="text-align:center;margin-bottom:4px">${esc(tx(title))}</h2><p class="culture" style="text-align:center">${esc(tx(sub || ''))}</p>`, 'dialog');
    const timer = setTimeout(() => { cancelFn = null; close(); res(); }, ms);
    cancelFn = () => { clearTimeout(timer); close(); res(); };
  });
}

export function info(title, html, btn = 'Tutup') {
  return new Promise((res) => {
    open(`<h2>${esc(title)}</h2>${html}<div class="row"><button class="primary" id="ok">${btn}</button></div>`);
    $('#ok').onclick = () => { sfx.click(); close(); res(); };
  });
}

export function confirmBox(title, msg, okText = 'Ya', cancelText = 'Batal') {
  return new Promise((res) => {
    open(`<h2>${esc(title)}</h2><p>${msg}</p><div class="row"><button id="no">${cancelText}</button><button class="primary" id="yes">${okText}</button></div>`);
    $('#yes').onclick = () => { sfx.click(); close(); res(true); };
    $('#no').onclick = () => { sfx.click(); close(); res(false); };
  });
}

export function lore(room) {
  return new Promise((res) => {
    open(`<h2>${esc(room.loreTitle)}</h2><p class="culture">${esc(room.culture)}</p>
      ${room.lore.map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('')}
      <div class="row"><button class="primary" id="go">Mulai pertanyaan</button></div>`);
    $('#go').onclick = () => { sfx.click(); close(); res(); };
  });
}

// kuis 3 soal; kembali dengan jumlah bintang
export function quiz(room) {
  return new Promise((res) => {
    let qi = 0, mistakes = 0;
    const render = () => {
      const q = room.questions[qi];
      open(`<div class="qprog">Pertanyaan ${qi + 1} dari ${room.questions.length}</div><h3>${q.q}</h3>
        <div class="opts">${q.o.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join('')}</div>
        <div class="fb" id="fb"></div><div class="row"><button class="primary" id="nx" hidden>${qi < room.questions.length - 1 ? 'Pertanyaan berikutnya' : 'Selesai'}</button></div>`);
      card.querySelectorAll('.opt').forEach((b) => {
        b.onclick = () => {
          const i = +b.dataset.i;
          if (i === q.a) {
            sfx.ok();
            card.querySelectorAll('.opt').forEach((x) => (x.disabled = true));
            b.classList.add('ok');
            $('#fb').textContent = 'Benar! ' + q.e;
            $('#nx').hidden = false;
          } else {
            sfx.bad(); mistakes++;
            b.classList.add('bad'); b.disabled = true;
            $('#fb').textContent = 'Belum tepat, coba lagi. Baca ulang penjelasan tadi dengan teliti.';
          }
        };
      });
      $('#nx').onclick = () => {
        sfx.click();
        if (++qi >= room.questions.length) {
          const stars = Math.max(1, 3 - Math.floor(mistakes / 2));
          sfx.win();
          open(`<h2>Pertanyaan selesai</h2><div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
            <p style="text-align:center">${mistakes === 0 ? 'Sempurna! Tanpa salah sedikit pun.' : `Kamu berhasil dengan ${mistakes} kali salah. Terus belajar ya!`}</p>
            <div class="row"><button class="primary" id="fin">Lanjut</button></div>`);
          $('#fin').onclick = () => { close(); res(stars); };
        } else render();
      };
    };
    render();
  });
}

export function reward(room, stars) {
  return new Promise((res) => {
    const c = room.costume;
    open(`<h2>Lambang cahaya diperoleh</h2><p class="culture">${esc(room.name)} · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</p>
      <div class="reward"><div class="swatch3"><u style="background:${c.top}"></u><u style="background:${c.bottom}"></u><u style="background:${c.trim}"></u></div>
      <div><h3 style="margin:0">${esc(c.name)}</h3><p style="margin:4px 0 0">${esc(c.desc)}</p></div></div>
      <p>Pakaian baru langsung kamu kenakan dan tersimpan di lemari.</p>
      <div class="row"><button class="primary" id="ok">Terima</button></div>`);
    sfx.win();
    $('#ok').onclick = () => { sfx.click(); close(); res(); };
  });
}

export function pause() {
  return new Promise((res) => {
    open(`<h2>Permainan dijeda</h2><p>Progres tersimpan otomatis setiap ruangan selesai.</p>
      <div class="row" style="justify-content:stretch;flex-direction:column">
        <button class="primary" data-a="resume">Lanjut bermain</button>
        <button data-a="hub">Kembali ke aula</button>
        <button data-a="dash">Ke dashboard</button></div>`);
    card.querySelectorAll('button').forEach((b) => (b.onclick = () => { sfx.click(); close(); res(b.dataset.a); }));
  });
}

export function wardrobe(list, equippedId) {
  return new Promise((res) => {
    open(`<h2>Lemari pakaian</h2><div class="wardrobe">${list.map((c) => `
      <button class="wi ${c.id === equippedId ? 'on' : ''} ${c.locked ? 'locked' : ''}" data-id="${c.id}">
        <span class="chip"><u style="background:${c.top}"></u><u style="background:${c.bottom}"></u><u style="background:${c.trim}"></u></span>
        <span>${esc(c.locked ? '???' : c.name)}<small>${esc(c.locked ? 'Selesaikan ruangan untuk membuka' : c.desc)}</small></span></button>`).join('')}</div>
      <div class="row"><button class="primary" id="ok">Selesai</button></div>`);
    card.querySelectorAll('.wi').forEach((b) => (b.onclick = () => { sfx.click(); close(); res(b.dataset.id); }));
    $('#ok').onclick = () => { close(); res(null); };
  });
}

export function ending(name) {
  return new Promise((res) => {
    open(`<h2>Tamat</h2><p class="culture">Lontara Sunyi · Pulau yang Hilang</p>
      <p>Terima kasih sudah menjelajahi delapan ruangan museum, ${esc(name)}. ${esc(tx('Kisah kakek muda di pulau yang hilang itu kini sampai kepada cucunya.'))}</p>
      <div class="stars">★★★★★★★★</div>
      <div class="row"><button id="dash">Ke dashboard</button><button id="hub">Jelajahi aula lagi</button><button class="primary" id="again">Ulangi game</button></div>`);
    card.querySelectorAll('button').forEach((b) => (b.onclick = () => { sfx.click(); close(); res(b.id); }));
  });
}