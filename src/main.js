import { ROOMS, allCostumes } from './data.js';
import { HAIRS } from './character.js';
import { setVolume, sfx } from './audio.js';
import * as UI from './ui.js';
import * as Game from './game.js';

const $ = (s) => document.querySelector(s);
const S = Game.S;

Game.init($('#c'));

// --- pengaturan tokoh ---
$('#inName').value = S.name;
$('#inName').addEventListener('input', (e) => { S.name = e.target.value.slice(0, 14); Game.persist(); });

function renderGender() { document.querySelectorAll('#segGender button').forEach((b) => b.classList.toggle('on', b.dataset.g === S.gender)); }
document.querySelectorAll('#segGender button').forEach((b) => (b.onclick = () => { sfx.click(); Game.setLook({ gender: b.dataset.g }); renderGender(); }));

function renderHair() {
  $('#swHair').innerHTML = HAIRS.map((h, i) => `<button class="sw ${i === S.hair ? 'on' : ''}" data-i="${i}" title="${h.name}" style="background:${h.hair}"></button>`).join('');
  document.querySelectorAll('.sw').forEach((b) => (b.onclick = () => { sfx.click(); Game.setLook({ hair: +b.dataset.i }); renderHair(); }));
}

// --- tab ---
document.querySelectorAll('.tabs button').forEach((b) => (b.onclick = () => {
  document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x === b));
  document.querySelectorAll('.tab').forEach((t) => (t.hidden = t.id !== 'tab-' + b.dataset.tab));
}));

function renderBadges() {
  const n = S.completed.length;
  $('#tab-badges').innerHTML = `<div class="prog">${n} dari 8 warisan ditemukan<div><i style="width:${(n / 8) * 100}%"></i></div></div>
    <div class="badges">${ROOMS.map((r) => `<div class="bd ${S.completed.includes(r.id) ? 'done' : ''}"><i>${r.icon}</i><div><b>${UI.esc(r.name)}</b><span>${UI.esc(r.culture)}</span></div></div>`).join('')}</div>`;
}

function renderWardrobe() {
  const ok = Game.unlockedIds();
  $('#tab-wardrobe').innerHTML = `<div class="wardrobe">${allCostumes().map((c) => {
    const open = ok.includes(c.id);
    return `<button class="wi ${c.id === S.costume ? 'on' : ''} ${open ? '' : 'locked'}" data-id="${c.id}">
      <span class="chip"><u style="background:${c.top}"></u><u style="background:${c.bottom}"></u><u style="background:${c.trim}"></u></span>
      <span>${open ? UI.esc(c.name) : '???'}<small>${open ? UI.esc(c.desc) : 'Selesaikan ruangan untuk membuka'}</small></span></button>`;
  }).join('')}</div>`;
  document.querySelectorAll('#tab-wardrobe .wi').forEach((b) => (b.onclick = () => { sfx.click(); Game.equip(b.dataset.id); renderWardrobe(); }));
}

function renderAll() {
  renderGender(); renderHair(); renderBadges(); renderWardrobe();
  $('#btnContinue').disabled = !S.seenProlog;
  $('#btnNew').textContent = S.seenProlog ? 'Mulai dari awal' : 'Mulai petualangan';
}
Game.hooks.dash = renderAll;

$('#btnNew').onclick = () => Game.startNew();
$('#btnContinue').onclick = () => Game.continueGame();
$('#vol').oninput = (e) => setVolume(+e.target.value);
$('#btnReset').onclick = async () => {
  const ok = await UI.confirmBox('Hapus semua progres?', 'Lencana dan pakaian yang sudah dibuka akan dihapus, dan kamu kembali ke Galeri Pembuka.', 'Hapus', 'Batal');
  if (ok) { await Game.resetAll(); }
};

renderAll();

// --- layar judul: START GAME -> Galeri Pembuka -> pemilihan tokoh ---
$('#hotStart').onclick = async () => { sfx.pick(); $('#title').hidden = true; await Game.begin(); };
$('#hotSet').onclick = () => {
  sfx.click();
  UI.open(`<h2>Pengaturan</h2>
    <label class="field">Suara <input id="setVol" type="range" min="0" max="1" step="0.05" value="${$('#vol').value}" /></label>
    <div class="row"><button class="primary" id="setOk">Tutup</button></div>`);
  $('#setVol').oninput = (e) => { $('#vol').value = e.target.value; setVolume(+e.target.value); };
  $('#setOk').onclick = () => { sfx.click(); UI.close(); };
};
