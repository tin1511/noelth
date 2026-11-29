// ===== CHỈNH Ở ĐÂY (nội dung mẫu khi chưa có link riêng) =====
const CONFIG = {
  herName: "Anh yêu",
  coverTitle: "Anh yêu vừa nhắn cho em",
  status: "Đang hoạt động",
  avatar: "",
  avatarEmoji: "💗",
  messages: [
    {side:"me", text:"Em ơi, anh có điều muốn nói 🥺"},
    {side:"me", text:"Anh làm trang này riêng cho em đó"},
    {side:"me", text:"Cảm ơn em vì đã xuất hiện trong cuộc đời anh"},
    {side:"me", text:"Mỗi ngày có em là một ngày đáng nhớ"},
    {side:"me", text:"Giáng Sinh này anh muốn ở cạnh em 🎄"},
    {side:"me", text:"Anh yêu em nhiều lắm ❤️"}
  ],
  delay: 1300,
  photos: [],
  photoCount: 8,
  letterTitle: "Gửi em,",
  letterBody: "Cảm ơn em vì đã ở bên anh.\nGiáng Sinh này, anh chỉ mong được cùng em đón những điều bình yên nhất.\n\nYêu em nhiều lắm ❤️\n— Anh —"
};
// ============================================================
const DEFAULT = JSON.parse(JSON.stringify(CONFIG));
const FIELDS = ['herName','coverTitle','status','avatar','avatarEmoji','letterTitle','letterBody','photos'];
const $ = id => document.getElementById(id);
const el = (t, c, ch) => { const e = document.createElement(t); if (c) e.className = c; (Array.isArray(ch) ? ch : ch != null ? [ch] : []).forEach(x => e.append(x)); return e };

// ---------- Firebase (tải khi cần) ----------
let firebaseConfig = {};
try { ({ firebaseConfig } = await import('./firebase-config.js')); } catch (e) {}
const CLOUD = !!firebaseConfig.apiKey && !/^(YOUR|DÁN)/i.test(firebaseConfig.apiKey);
let FB = null, user = null, authKnown = false;
async function initFirebase() {
  if (FB || !CLOUD) return FB;
  const B = 'https://www.gstatic.com/firebasejs/10.14.1/';
  const [app, auth, fs] = await Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-auth.js'), import(B + 'firebase-firestore.js')]);
  const a = app.initializeApp(firebaseConfig);
  FB = { ...auth, ...fs, auth: auth.getAuth(a), db: fs.getFirestore(a) };
  FB.authReady = new Promise(res => {
    FB.onAuthStateChanged(FB.auth, u => { user = u; authKnown = true; res(); if ($('adm').classList.contains('on')) route(); });
  });
  return FB;
}

// ---------- Tải quà theo link ?g=mã ----------
const CODE = (new URLSearchParams(location.search).get('g') || '').toLowerCase();
let missing = false;
if (CODE) {
  try {
    if (!/^[a-z0-9]{6,20}$/.test(CODE) || !CLOUD) throw 0;
    const f = await initFirebase();
    const s = await f.getDoc(f.doc(f.db, 'gifts', CODE));
    if (!s.exists()) throw 0;
    const d = s.data();
    FIELDS.forEach(k => { if (d[k] !== undefined) CONFIG[k] = d[k]; });
    CONFIG.messages = (d.messages || []).map(t => ({ side: 'me', text: t }));
  } catch (e) { missing = true; }
}
if (missing) { CONFIG.coverTitle = 'Không tìm thấy món quà này 🥲'; CONFIG.messages = []; $('openBtn').hidden = true; }

// ---------- Giao diện chat ----------
const chat = $('chat');
$('herName').textContent = CONFIG.herName;
$('cvTitle').textContent = CONFIG.coverTitle;
$('status').textContent = CONFIG.status;
$('avaEmoji').textContent = CONFIG.avatarEmoji;
if (CONFIG.avatar) { const a = $('ava'); a.style.backgroundImage = 'url("' + CONFIG.avatar + '")'; a.classList.add('img'); $('avaEmoji').hidden = true; }
const pad = n => String(n).padStart(2, '0');
const now = new Date();
$('clock').textContent = pad(now.getHours()) + ':' + pad(now.getMinutes());
const sleep = ms => new Promise(r => setTimeout(r, ms));
function add(cls, text) { const d = document.createElement('div'); d.className = cls; if (text) d.textContent = text; chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d }
const heart = $('heart'), inp = $('inp');
async function play() {
  add('time', 'Hôm nay ' + pad(now.getHours()) + ':' + pad(now.getMinutes()));
  for (const m of CONFIG.messages) {
    const t = add('typing'); t.innerHTML = '<span></span><span></span><span></span>';
    await sleep(CONFIG.delay); t.remove();
    add('msg me', m.text.normalize('NFC'));
    await sleep(500);
  }
  heart.classList.add('pulse');
}
function goFull() {
  const e = document.documentElement, f = e.requestFullscreen || e.webkitRequestFullscreen;
  if (f) { try { const p = f.call(e); if (p && p.catch) p.catch(() => {}) } catch (x) {} }
}
['click', 'touchend'].forEach(ev => document.addEventListener(ev, goFull, { once: true, capture: true }));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
$('openBtn').onclick = () => { goFull(); $('cover').classList.add('hide'); setTimeout(play, 500); };

// ---------- Cây thông, ảnh, thư ----------
const fx = $('fx'), cv = $('cv'), ph = $('photos'), lt = $('letter');
let raf, timers = [];
function geo(W, H) { return { cx: W / 2, top: H * .18, bot: H * .62, mw: Math.min(W * .4, 150) } }
function treePts(W, H) {
  const g = geo(W, H), pts = [];
  for (let i = 0; i < 650; i++) {
    const y = g.top + Math.random() * (g.bot - g.top), k = (y - g.top) / (g.bot - g.top);
    const hw = k * g.mw * (.78 + .22 * Math.abs(Math.sin(k * 3 * Math.PI)));
    const x = g.cx + (Math.random() * 2 - 1) * hw, r = Math.random();
    pts.push({ tx: x, ty: y, c: r < .08 ? '#ff4d6d' : r < .16 ? '#ffd166' : 'hsl(' + (120 + Math.random() * 30) + ',70%,' + (35 + Math.random() * 20) + '%)', s: 1 + Math.random() * 1.4 });
  }
  for (let i = 0; i < 50; i++) pts.push({ tx: g.cx + (Math.random() * 2 - 1) * 9, ty: g.bot + Math.random() * H * .05, c: '#8b5a2b', s: 1.6 });
  for (let i = 0; i < 40; i++) { const a = Math.random() * 6.28, d = Math.random() * 11; pts.push({ tx: g.cx + Math.cos(a) * d, ty: g.top - 10 + Math.sin(a) * d, c: '#ffe066', s: 2 }) }
  return pts;
}
function runTree(W, H) {
  cv.width = W; cv.height = H; const ctx = cv.getContext('2d');
  const P = treePts(W, H).map(p => ({ ...p, x: Math.random() * W, y: Math.random() * H, o: Math.random() * 6 }));
  cancelAnimationFrame(raf);
  (function f(now) {
    ctx.clearRect(0, 0, W, H);
    for (const p of P) {
      p.x += (p.tx - p.x) * .035; p.y += (p.ty - p.y) * .035;
      ctx.globalAlpha = .55 + .45 * Math.sin(now / 300 + p.o);
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.28); ctx.fill();
    }
    raf = requestAnimationFrame(f);
  })(0);
}
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
function start() {
  timers.forEach(clearTimeout); timers = [];
  lt.classList.remove('show'); ph.innerHTML = '';
  fx.classList.add('on');
  const W = fx.clientWidth, H = fx.clientHeight, g = geo(W, H);
  runTree(W, H);
  const list = CONFIG.photos.length ? CONFIG.photos : Array.from({ length: CONFIG.photoCount }, () => null);
  const n = list.length;
  list.forEach((src, i) => {
    const k = .2 + .7 * (i + .5) / n, y = g.top + k * (g.bot - g.top), hw = k * g.mw * .55, side = i % 2 ? 1 : -1;
    const d = document.createElement('div'); d.className = 'ph';
    d.style.left = (g.cx + side * hw - 27) + 'px'; d.style.top = (y - 27) + 'px';
    if (src) d.style.backgroundImage = 'url("' + src + '")';
    else { d.style.background = 'linear-gradient(135deg,hsl(' + (i * 47 % 360) + ',80%,70%),hsl(' + ((i * 47 + 60) % 360) + ',80%,60%))'; d.textContent = '💗' }
    d.style.transform = 'translate(' + ((Math.random() - .5) * W * 1.6) + 'px,' + ((Math.random() - .3) * H) + 'px) scale(.2) rotate(' + (Math.random() * 180 - 90) + 'deg)';
    ph.appendChild(d);
    later(() => { d.style.opacity = 1; d.style.transform = 'rotate(' + ((Math.random() - .5) * 20) + 'deg)' }, 3000 + i * 600);
  });
  later(() => {
    $('lt').textContent = CONFIG.letterTitle.normalize('NFC');
    $('lb').textContent = CONFIG.letterBody.normalize('NFC');
    lt.classList.add('show');
  }, 3000 + n * 600 + 2800);
}
// Người ấy soạn tin rồi bấm tim -> gửi về cho người tạo quà
async function send() {
  const t = inp.value.trim();
  if (!t || !CODE || !CLOUD || missing) return;
  inp.value = '';
  try { const f = await initFirebase(); await f.addDoc(f.collection(f.db, 'gifts', CODE, 'replies'), { text: t.slice(0, 500), at: f.serverTimestamp() }); } catch (e) {}
}
heart.onclick = () => { send(); start(); };
inp.addEventListener('keydown', e => { if (e.key === 'Enter') { send(); start(); } });
$('lc').onclick = () => {
  lt.classList.remove('show'); fx.classList.remove('on'); inp.value = '';
  timers.forEach(clearTimeout); timers = [];
  setTimeout(() => cancelAnimationFrame(raf), 900);
};

// ---------- Khung quản lý (phím T / M hoặc vẽ chữ T) ----------
const adm = $('adm');
let PH = [], AV = '', editing = null, unsubInbox = null;
const lines = v => v.split('\n').map(s => s.trim()).filter(Boolean);
const linkOf = c => location.origin + location.pathname.replace(/[^/]*$/, '') + '?g=' + c;
const genCode = () => { const a = 'abcdefghjkmnpqrstuvwxyz23456789', r = crypto.getRandomValues(new Uint8Array(8)); return [...r].map(x => a[x % a.length]).join('') };
const show = v => ['v_login', 'v_list', 'v_edit'].forEach(id => $(id).hidden = id !== v);
const say = t => { $('adMsg').textContent = t || '' };

async function openAdm() {
  adm.classList.add('on');
  if (!CLOUD) {
    show('v_login'); $('gbtn').hidden = true;
    $('loginMsg').textContent = 'Chưa cấu hình Firebase. Mở file firebase-config.js, dán cấu hình dự án của bạn vào rồi tải lại trang.';
    return;
  }
  $('gbtn').hidden = false; $('loginMsg').textContent = 'Đăng nhập để tạo và quản lý quà của bạn.';
  try { await initFirebase(); await FB.authReady; route(); } catch (e) { show('v_login'); $('loginMsg').textContent = 'Không kết nối được Firebase: ' + e.message; }
}
function closeAdm() { adm.classList.remove('on'); if (unsubInbox) { unsubInbox(); unsubInbox = null } }
function route() { if (!authKnown) return; user ? loadList() : show('v_login'); }
$('ad_close').onclick = closeAdm;
$('gbtn').onclick = async () => {
  try { await FB.signInWithPopup(FB.auth, new FB.GoogleAuthProvider()); }
  catch (e) { $('loginMsg').textContent = 'Đăng nhập không được: ' + (e.code || e.message); }
};
$('outBtn').onclick = () => FB.signOut(FB.auth);

async function loadList() {
  show('v_list'); $('who').textContent = user.email;
  const f = FB, box = $('giftList'); box.textContent = 'Đang tải...';
  try {
    const s = await f.getDocs(f.query(f.collection(f.db, 'gifts'), f.where('owner', '==', user.uid)));
    const items = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => ((b.createdAt && b.createdAt.seconds) || 0) - ((a.createdAt && a.createdAt.seconds) || 0));
    box.innerHTML = '';
    if (!items.length) box.textContent = 'Chưa có quà nào. Bấm “Tạo quà mới” để bắt đầu.';
    items.forEach(g => {
      const copy = el('button', '', 'Sao chép link'); copy.onclick = () => copyText(linkOf(g.id), copy);
      const edit = el('button', 'ghost', 'Sửa / Tin nhắn'); edit.onclick = () => openEdit(g);
      const del = el('button', 'ghost', 'Xóa');
      del.onclick = async () => { if (confirm('Xóa món quà này? Link sẽ không dùng được nữa.')) { await f.deleteDoc(f.doc(f.db, 'gifts', g.id)); loadList(); } };
      box.appendChild(el('div', 'gi', [el('b', '', g.herName || g.id), el('small', '', linkOf(g.id)), el('div', 'row', [copy, edit, del])]));
    });
  } catch (e) { box.textContent = 'Không tải được: ' + e.message; }
}
async function copyText(t, btn) {
  try { await navigator.clipboard.writeText(t); const o = btn.textContent; btn.textContent = 'Đã sao chép'; setTimeout(() => btn.textContent = o, 1500); }
  catch (e) { prompt('Sao chép link này:', t); }
}
$('newBtn').onclick = () => openEdit(null);

// Ảnh: thu nhỏ trước khi lưu
function drawAva() { const p = $('avaPrev'); p.style.backgroundImage = AV ? 'url("' + AV + '")' : ''; p.textContent = AV ? '' : ($('f_emoji').value || '💗'); }
function draw() {
  const g = $('grid'); g.innerHTML = '';
  PH.forEach((s, i) => {
    const d = document.createElement('div'); d.style.backgroundImage = 'url("' + s + '")';
    const x = document.createElement('b'); x.textContent = '✕'; x.onclick = () => { PH.splice(i, 1); draw() };
    d.appendChild(x); g.appendChild(d);
  });
}
function shrink(f) {
  return new Promise(res => {
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, 320 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .8));
      };
      im.onerror = () => res(null); im.src = r.result;
    };
    r.onerror = () => res(null); r.readAsDataURL(f);
  });
}
$('f_file').onchange = async e => { for (const f of e.target.files) { if (PH.length >= 20) break; const u = await shrink(f); if (u) PH.push(u) } e.target.value = ''; draw(); };
$('f_ava').onchange = async e => { const f = e.target.files[0]; if (f) { const u = await shrink(f); if (u) { AV = u; drawAva() } } e.target.value = ''; };
$('avaDel').onclick = () => { AV = ''; drawAva() };
$('f_emoji').oninput = drawAva;

function openEdit(g) {
  show('v_edit'); say('');
  editing = g ? g.id : null;
  const d = g || { ...DEFAULT, messages: DEFAULT.messages.map(m => m.text), photos: [] };
  $('f_name').value = d.herName; $('f_cover').value = d.coverTitle; $('f_status').value = d.status; $('f_emoji').value = d.avatarEmoji;
  $('f_msgs').value = (d.messages || []).join('\n');
  $('f_lt').value = d.letterTitle; $('f_lb').value = d.letterBody;
  PH = (d.photos || []).slice(); AV = d.avatar || ''; draw(); drawAva();
  showLink(editing); watchInbox(editing);
}
function showLink(code) {
  $('linkBox').hidden = !code; $('inboxBox').hidden = !code;
  if (code) $('linkOut').value = linkOf(code);
}
function watchInbox(code) {
  if (unsubInbox) { unsubInbox(); unsubInbox = null }
  const b = $('inbox'); b.textContent = '';
  if (!code) return;
  const f = FB;
  unsubInbox = f.onSnapshot(f.query(f.collection(f.db, 'gifts', code, 'replies'), f.orderBy('at', 'desc')), s => {
    b.innerHTML = '';
    if (s.empty) { b.textContent = 'Chưa có tin nhắn nào.'; return }
    s.forEach(d => { const x = d.data(); const t = x.at && x.at.toDate ? x.at.toDate().toLocaleString('vi-VN') : 'Vừa xong'; b.appendChild(el('div', 'm', [el('b', '', t), el('div', '', x.text)])) });
  }, () => { b.textContent = 'Không đọc được tin nhắn.' });
}
$('back').onclick = () => { if (unsubInbox) { unsubInbox(); unsubInbox = null } loadList(); };
$('linkCopy').onclick = () => copyText($('linkOut').value, $('linkCopy'));
$('linkOpen').onclick = () => window.open($('linkOut').value, '_blank');
$('sv').onclick = async () => {
  const data = {
    herName: $('f_name').value.trim() || 'Anh yêu', coverTitle: $('f_cover').value.trim(), status: $('f_status').value.trim(),
    avatarEmoji: $('f_emoji').value || '💗', avatar: AV, letterTitle: $('f_lt').value, letterBody: $('f_lb').value,
    photos: PH, messages: lines($('f_msgs').value)
  };
  if (JSON.stringify(data).length > 900000) { say('Ảnh quá nặng, hãy bớt ảnh.'); return }
  const f = FB, btn = $('sv'); btn.disabled = true; say('Đang lưu...');
  try {
    let code = editing;
    if (!code) {
      for (let i = 0; i < 5 && !code; i++) { const c = genCode(); const s = await f.getDoc(f.doc(f.db, 'gifts', c)); if (!s.exists()) code = c; }
      if (!code) throw new Error('Không tạo được mã, thử lại');
      await f.setDoc(f.doc(f.db, 'gifts', code), { ...data, owner: user.uid, ownerEmail: user.email, createdAt: f.serverTimestamp(), updatedAt: f.serverTimestamp() });
    } else {
      await f.setDoc(f.doc(f.db, 'gifts', code), { ...data, updatedAt: f.serverTimestamp() }, { merge: true });
    }
    editing = code; showLink(code); watchInbox(code); say('Đã lưu. Gửi link bên dưới cho người ấy.');
  } catch (e) { say('Lỗi: ' + (e.code || e.message)); }
  btn.disabled = false;
};

document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  const k = e.key.toLowerCase();
  if (k === 't' || k === 'm') adm.classList.contains('on') ? closeAdm() : openAdm();
});
// Vẽ chữ T: một nét ngang rồi một nét dọc đi xuống từ giữa nét ngang (trong 4 giây)
let strokes = [], cur = null;
const gs = (x, y) => { cur = [{ x, y, t: Date.now() }] };
const gm = (x, y) => { if (cur) cur.push({ x, y, t: Date.now() }) };
function ge() {
  if (!cur) return; const s = cur; cur = null;
  if (s.length < 2) return;
  const f = s[0], l = s[s.length - 1];
  strokes.push({ sx: f.x, sy: f.y, ex: l.x, ey: l.y, t: l.t });
  strokes = strokes.filter(k => l.t - k.t < 4000).slice(-2);
  if (strokes.length < 2 || adm.classList.contains('on')) return;
  const h = strokes[0], v = strokes[1];
  const hx = Math.abs(h.ex - h.sx), hy = Math.abs(h.ey - h.sy);
  const vx = Math.abs(v.ex - v.sx), vy = v.ey - v.sy;
  const isH = hx > 50 && hy < hx * .6, isV = vy > 50 && vx < vy * .6;
  const x0 = Math.min(h.sx, h.ex), x1 = Math.max(h.sx, h.ex);
  const mid = v.sx > x0 + hx * .1 && v.sx < x1 - hx * .1;
  const near = Math.abs(v.sy - (h.sy + h.ey) / 2) < 100;
  if (isH && isV && mid && near) { strokes = []; openAdm() }
}
document.addEventListener('touchstart', e => gs(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
document.addEventListener('touchmove', e => gm(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
document.addEventListener('touchend', ge, { passive: true });
document.addEventListener('touchcancel', ge, { passive: true });
document.addEventListener('mousedown', e => gs(e.clientX, e.clientY));
document.addEventListener('mousemove', e => { if (e.buttons) gm(e.clientX, e.clientY) });
document.addEventListener('mouseup', ge);
// Cách dự phòng: chạm nhanh 5 lần vào đồng hồ hoặc vào biểu tượng lá thư 💌
let taps = [];
const tap5 = () => { const n = Date.now(); taps = taps.filter(t => n - t < 3000); taps.push(n); if (taps.length >= 5) { taps = []; openAdm() } };
$('clock').addEventListener('click', tap5);
document.querySelector('.big').addEventListener('click', tap5);
