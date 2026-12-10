(() => {
'use strict';
const TR = { plumber: 'سباك', electrician: 'كهربائي', carpenter: 'نجار', builder: 'بنّا', tv: 'فني تلفزيون', decor: 'ديكور', roadside: 'ميكانيكي طريق', other: 'أخرى' };
const AR = { smouha: 'سموحة', sidibishr: 'سيدي بشر', montaza: 'المنتزه', agami: 'العجمي', miami: 'ميامي', sanstefano: 'سان ستيفانو', ibrahimia: 'الإبراهيمية', kafrabdu: 'كفر عبده', moharram: 'محرم بك', asafra: 'العصافرة', shatby: 'الشاطبي', laurent: 'لوران' };
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const css = `*{box-sizing:border-box}body{font-family:'Noto Sans Arabic',Tahoma,sans-serif;color:#14305a}
.top{background:#14305a;color:#fff;padding:12px 14px;display:flex;align-items:center;gap:10px}.top img{width:38px;height:38px;border-radius:9px}.top b{font-size:19px}.top small{display:block;font-size:12px;opacity:.85}.sp{flex:1}
.top button{background:#ffffff22;color:#fff;border:0;border-radius:14px;padding:6px 10px;font:inherit;font-size:13px}
.ban{background:#fff6dc;font-size:12px;padding:6px 12px;text-align:center}
.wrap{max-width:560px;margin:0 auto;padding:12px 12px 90px}
.card{background:#fff;border-radius:16px;padding:14px;margin-bottom:12px;box-shadow:0 1px 4px #0001}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chip{border:0;background:#e6ecf5;color:#14305a;border-radius:18px;padding:9px 14px;font:inherit;font-size:15px}.chip.on{background:#14305a;color:#fff}
textarea,input,select{width:100%;font:inherit;font-size:16px;padding:10px;border:1px solid #cfd8e6;border-radius:12px;margin-top:8px;background:#fff;color:#14305a}
.btn{display:block;width:100%;border:0;border-radius:14px;padding:13px;font:inherit;font-size:17px;font-weight:bold;background:#f28c28;color:#fff;margin-top:10px}.btn.g{background:#1f7a4d}.btn.r{background:#fff;color:#c0392b;border:2px solid #c0392b}.btn.n{background:#e6ecf5;color:#14305a}.btn[disabled]{opacity:.5}
.note{background:#fff6dc;border-radius:12px;padding:10px;font-size:13px;margin-top:10px}.ok{background:#e6f4ec;border-radius:12px;padding:10px}.er{color:#c0392b;margin-top:8px;font-size:14px}
.row{display:flex;gap:8px}.row>*{flex:1}.h{font-weight:bold;font-size:17px;margin-bottom:6px}.mut{color:#5b6b85;font-size:13px}
.nav{position:fixed;bottom:0;left:0;right:0;background:#fff;display:flex;border-top:1px solid #dde4ef}.nav a{flex:1;text-align:center;padding:10px 4px;font-size:13px;color:#5b6b85}.nav a.on{color:#14305a;font-weight:bold;border-top:3px solid #f28c28;padding-top:7px}
.tog{display:flex;gap:8px}.tog button{flex:1;border:0;border-radius:14px;padding:14px;font:inherit;font-size:17px;font-weight:bold;background:#e6ecf5;color:#14305a}.tog button.on.a{background:#1f7a4d;color:#fff}.tog button.on.b{background:#c0392b;color:#fff}
.msgs{display:flex;flex-direction:column;gap:6px;max-height:50vh;overflow:auto;margin-bottom:8px}.m{max-width:80%;padding:8px 12px;border-radius:14px;background:#e6ecf5}.m.me{background:#f28c28;color:#fff;align-self:flex-end}
.inc{border:2px solid #f28c28}`;
let cfg = { trades: [], areas: [] }, me = null, token = null, tab = 'home', err = '', msg = '', cur = null, timers = [];
let cview = null;
const st = { trade: 'plumber', text: '', area: 'smouha', loc: null, consent: false, locBusy: false };
try { token = localStorage.getItem('fn_tok'); } catch (e) {}
const call = async (p, m, b) => {
  const r = await fetch('/api' + p, { method: m || 'GET', headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: b ? JSON.stringify(b) : undefined });
  let j = {}; try { j = await r.json(); } catch (e) {}
  if (!r.ok) throw Object.assign(new Error(j.error || ('HTTP ' + r.status)), { status: r.status }); return j;
};
const clearT = () => { timers.forEach(clearInterval); timers = []; };
const every = (fn, ms) => timers.push(setInterval(fn, ms));
const piReady = () => { try { if (window.Pi && !window.__piInit) { window.Pi.init({ version: '2.0', sandbox: !!cfg.sandbox }); window.__piInit = true; } return !!window.Pi; } catch (e) { return false; } };
async function login() {
  if (window.__DEMO_MODE) { const r = await call('/pi/login', 'POST', { demo: true }); token = r.token; me = r.user; try { localStorage.setItem('fn_tok', token); } catch (e) {} return; }
  if (!piReady()) throw new Error('افتح التطبيق من Pi Browser');
  const a = await window.Pi.authenticate(['username'], () => {});
  const r = await call('/pi/login', 'POST', { accessToken: a.accessToken });
  token = r.token; me = r.user; try { localStorage.setItem('fn_tok', token); } catch (e) {}
}
function getLoc() {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error('المتصفح مش بيدعم تحديد الموقع'));
    navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lng: p.coords.longitude }), e => rej(new Error('مقدرتش أحدد موقعك. اختار منطقتك بإيدك.')), { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 });
  });
}
const areaOpts = sel => cfg.areas.map(a => `<option value="${a}" ${a === sel ? 'selected' : ''}>${esc(AR[a] || a)}</option>`).join('');
const tradeChips = (sel, multi) => Object.keys(TR).map(k => `<button class="chip ${multi ? (sel.includes(k) ? 'on' : '') : (sel === k ? 'on' : '')}" data-t="${k}">${TR[k]}</button>`).join('');
const head = () => `<div class="top"><img src="logo.png" alt=""><div><b>Mr. Repair - مستر ريبير</b><small>اطلب أقرب صنايعي متاح</small></div><span class="sp"></span>${me ? `<button id="out">@${esc(me.name)} · خروج</button>` : `<button id="in">دخول بحساب Pi</button>`}</div><div class="ban">نسخة معاينة للعرض. البيانات تجريبية على جهازك، مفيش سيرفر ولا حسابات حقيقية.</div>`;
const navb = () => `<div class="nav"><a data-n="home" class="${tab === 'home' ? 'on' : ''}">🔧 اطلب</a><a data-n="reqs" class="${tab === 'reqs' ? 'on' : ''}">💬 طلباتي</a><a data-n="pro" class="${tab === 'pro' ? 'on' : ''}">👷 حسابي كصنايعي</a></div>`;

function shell(inner) {
  clearT(); $('#root').innerHTML = `<style>${css}</style>${head()}<div class="wrap">${inner}</div>${navb()}`;
  const i = $('#in'); if (i) i.onclick = () => login().then(() => draw()).catch(e => { err = e.message; draw(); });
  const o = $('#out'); if (o) o.onclick = () => { me = null; token = null; cur = null; try { localStorage.removeItem('fn_tok'); } catch (e) {} draw(); };
  document.querySelectorAll('[data-n]').forEach(a => a.onclick = () => { tab = a.dataset.n; cur = null; err = ''; msg = ''; draw(); });
}
const needLogin = () => `<div class="card"><div class="h">سجّل دخول الأول</div><p>الدخول بحساب Pi بس. مفيش أرقام تليفونات.</p><button class="btn" id="in2">دخول بحساب Pi</button>${err ? `<div class="er">${esc(err)}</div>` : ''}</div>`;
const bindLogin = () => { const b = $('#in2'); if (b) b.onclick = () => login().then(() => draw()).catch(e => { err = e.message; draw(); }); };

function drawHome() {
  if (!me) { shell(needLogin()); return bindLogin(); }
  shell(`<div class="card"><div class="h">محتاج إيه؟</div><div class="chips" id="tc">${tradeChips(st.trade)}</div>
  <textarea id="tx" rows="2" maxlength="300" placeholder="وصف قصير: مثلًا تسريب مية تحت الحوض">${esc(st.text)}</textarea>
  <div class="h" style="margin-top:12px">موقعك</div>
  ${st.loc ? `<div class="ok">✓ هنستخدم موقعك التقريبي (مربع حوالي 500 متر)</div>` : `<div class="note">هنستخدم موقعك التقريبي (مربع حوالي 500 متر) عشان نلاقي أقرب صنايعي متاح، وبس أثناء الطلب. مفيش أرقام تليفونات بتظهر، والكلام جوه التطبيق. ممكن ترفض وتختار منطقتك.</div>
  <button class="btn n" id="loc" ${st.locBusy ? 'disabled' : ''}>${st.locBusy ? '...' : '📍 موافق، استخدم موقعي'}</button>
  <select id="ar">${areaOpts(st.area)}</select>`}
  <button class="btn" id="go">اطلب أقرب صنايعي</button>${err ? `<div class="er">${esc(err)}</div>` : ''}</div>${craftsCard()}`);
  document.querySelectorAll('#tc [data-t]').forEach(b => b.onclick = () => { st.text = $('#tx').value; st.trade = b.dataset.t; drawHome(); });
  const l = $('#loc'); if (l) l.onclick = async () => { st.text = $('#tx').value; st.locBusy = true; err = ''; drawHome(); try { st.loc = await getLoc(); } catch (e) { err = e.message; } st.locBusy = false; drawHome(); };
  $('#go').onclick = async () => {
    st.text = $('#tx').value; const a = $('#ar'); if (a) st.area = a.value; err = '';
    try { const body = { trade: st.trade, text: st.text }; if (st.loc) { body.lat = st.loc.lat; body.lng = st.loc.lng; } else body.area = st.area; const q = await call('/requests', 'POST', body); st.loc = null; st.text = ''; cur = q.id; tab = 'reqs'; draw(); }
    catch (e) { err = e.message; drawHome(); }
  };
  document.querySelectorAll('[data-c]').forEach(el => el.onclick = () => { cview = +el.dataset.c; draw(); });
}
const stateTxt = q => ({ offered: 'بندوّر على أقرب صنايعي...', none: 'مفيش صنايعي متاح دلوقتي', cancelled: 'اتلغى', accepted: 'تم القبول' }[q.state] || q.state);
async function drawReqs() {
  if (!me) { shell(needLogin()); return bindLogin(); }
  if (cur) return drawReq();
  let list = []; try { list = await call('/requests'); } catch (e) { err = e.message; }
  shell(`<div class="h">طلباتي</div>${list.length ? list.map(q => `<div class="card" data-q="${q.id}"><b>${TR[q.trade] || ''}</b> · ${q.role === 'customer' ? 'طلبت' : 'وصلك'}<div>${esc(q.text)}</div><div class="mut">${stateTxt(q)}${q.pro && q.role === 'customer' ? ' · ' + esc(q.pro.name) : ''}${q.role === 'pro' ? ' · ' + esc(q.customer) : ''}</div></div>`).join('') : '<div class="card mut">مفيش طلبات لسه.</div>'}${err ? `<div class="er">${esc(err)}</div>` : ''}`);
  document.querySelectorAll('[data-q]').forEach(c => c.onclick = () => { cur = +c.dataset.q; drawReq(); });
}
async function drawReq() {
  let q; try { q = await call('/requests/' + cur); } catch (e) { cur = null; return drawReqs(); }
  const left = q.offerUntil ? Math.max(0, Math.round((q.offerUntil - Date.now()) / 1000)) : 0;
  let inner = `<button class="btn n" id="back" style="margin-top:0">← رجوع</button><div class="card"><b>${TR[q.trade] || ''}</b><div>${esc(q.text)}</div></div>`;
  if (q.state === 'offered') inner += `<div class="card"><div class="h">بندوّر على أقرب صنايعي...</div><div class="mut">بعتنا طلبك لأقرب صنايعي متاح. لو ما ردش في دقيقتين هنبعته للي بعده.</div>${q.dist ? `<div>على بعد حوالي ${q.dist} كم</div>` : ''}</div>${q.role === 'customer' ? '<button class="btn r" id="cn">إلغاء الطلب</button>' : ''}`;
  else if (q.state === 'none') inner += `<div class="card"><div class="h">مفيش صنايعي متاح دلوقتي</div><div class="mut">جرّب تاني بعد شوية أو اختار منطقة تانية.</div></div>`;
  else if (q.state === 'cancelled') inner += `<div class="card mut">الطلب اتلغى.</div>`;
  else if (q.state === 'accepted') inner += `<div class="ok"><b>تم القبول</b><div>${q.role === 'customer' ? esc(q.pro.name) + ' قبل طلبك.' : 'قبلت طلب ' + esc(q.customer) + '.'}</div></div><div class="card"><div class="msgs" id="ms"></div><textarea id="mt" rows="1" maxlength="500" placeholder="اكتب رسالة..."></textarea><button class="btn g" id="sd">إرسال</button></div><div class="note">للأمان: التطبيق بيعمل التعارف والمحادثة بس. السعر والدفع بتتفقوا عليهم بنفسكم. بعد الشغل تقدر تقيّم الصنايعي.</div>${q.role === 'customer' && !q.rated ? `<div class="card"><div class="h">قيّم الصنايعي</div><div class="row">${[1, 2, 3, 4, 5].map(n => `<button class="chip" data-s="${n}">${n}★</button>`).join('')}</div></div>` : ''}<button class="btn r" id="rp">إبلاغ عن مشكلة</button>`;
  shell(inner + (err ? `<div class="er">${esc(err)}</div>` : ''));
  $('#back').onclick = () => { cur = null; drawReqs(); };
  const cn = $('#cn'); if (cn) cn.onclick = async () => { try { await call('/requests/' + cur + '/cancel', 'POST'); } catch (e) { err = e.message; } drawReq(); };
  if (q.state === 'offered') every(() => { call('/requests/' + cur).then(n => { if (n.state !== 'offered') drawReq(); }).catch(() => {}); }, 3000);
  if (q.state === 'accepted') {
    const load = async () => { try { const ms = await call('/requests/' + cur + '/messages'); const box = $('#ms'); if (!box) return; box.innerHTML = ms.map(m => `<div class="m ${m.mine ? 'me' : ''}">${esc(m.text)}</div>`).join(''); box.scrollTop = 1e6; } catch (e) {} };
    load(); every(load, 3000);
    $('#sd').onclick = async () => { const t = $('#mt').value.trim(); if (!t) return; try { await call('/requests/' + cur + '/messages', 'POST', { text: t }); $('#mt').value = ''; load(); } catch (e) { err = e.message; } };
    document.querySelectorAll('[data-s]').forEach(b => b.onclick = async () => { try { await call('/requests/' + cur + '/rate', 'POST', { stars: +b.dataset.s }); } catch (e) { err = e.message; } drawReq(); });
    $('#rp').onclick = async () => { try { await call('/requests/' + cur + '/report', 'POST', { reason: 'user report' }); err = ''; msg = 'تم الإبلاغ'; } catch (e) { err = e.message; } alert(msg || err); };
  }
}
const pst = { trades: [], area: 'smouha', bio: '', edit: false };
let incoming = null;
async function drawPro() {
  if (!me) { shell(needLogin()); return bindLogin(); }
  try { me = await call('/me'); } catch (e) {}
  if (!me.pro || pst.edit) {
    if (me.pro && !pst.trades.length) { pst.trades = me.pro.trades.slice(); pst.area = me.pro.area; pst.bio = me.pro.bio; }
    shell(`<div class="card"><div class="h">سجّل كصنايعي</div><div class="mut">اختار مهنتك (ممكن أكتر من واحدة)</div><div class="chips" id="tc">${tradeChips(pst.trades, true)}</div><select id="ar">${areaOpts(pst.area)}</select><input id="bio" maxlength="200" placeholder="نبذة قصيرة (اختياري)" value="${esc(pst.bio)}"><div class="note">مش بنطلب رقم تليفون ولا صورة هوية. التعارف والكلام جوه التطبيق.</div><button class="btn g" id="sv">حفظ</button>${err ? `<div class="er">${esc(err)}</div>` : ''}</div>`);
    document.querySelectorAll('#tc [data-t]').forEach(b => b.onclick = () => { pst.bio = $('#bio').value; pst.area = $('#ar').value; const k = b.dataset.t, i = pst.trades.indexOf(k); if (i >= 0) pst.trades.splice(i, 1); else pst.trades.push(k); me.pro = me.pro; drawProForm(); });
    $('#sv').onclick = async () => { try { me = await call('/pro', 'POST', { trades: pst.trades, area: $('#ar').value, bio: $('#bio').value }); pst.edit = false; err = ''; } catch (e) { err = e.message; } drawPro(); };
    return;
  }
  const p = me.pro, av = p.status === 'available';
  shell(`<div class="card"><div class="h">حالتك الآن</div><div class="tog"><button class="a ${av ? 'on' : ''}" id="sa">متاح</button><button class="b ${!av ? 'on' : ''}" id="sb">مشغول الآن</button></div>
  <div class="note">وأنت "متاح" بتستقبل طلبات وبنستخدم موقعك التقريبي (مربع حوالي 500 متر)، والتطبيق لازم يفضل مفتوح. لو "مشغول الآن" ما بيجيلكش طلبات. لو قفلت التطبيق الموقع بيتمسح.</div></div>
  <div id="incbox"></div>
  <div class="card"><b>${p.trades.map(t => TR[t]).join('، ')}</b> · ${esc(AR[p.area] || '')}<div class="mut">${esc(p.bio)} ${p.ratings ? ' · تقييم ' + p.rating + ' (' + p.ratings + ')' : ''}</div><button class="btn n" id="ed">تعديل بياناتي</button></div>${err ? `<div class="er">${esc(err)}</div>` : ''}`);
  $('#ed').onclick = () => { pst.edit = true; pst.trades = p.trades.slice(); pst.area = p.area; pst.bio = p.bio; drawPro(); };
  const setS = async s => {
    err = ''; const body = { status: s };
    if (s === 'available') { try { const l = await getLoc(); body.lat = l.lat; body.lng = l.lng; } catch (e) { err = 'مفيش إذن موقع: هنستخدم مركز منطقتك (' + (AR[p.area] || '') + ').'; } }
    try { me = await call('/pro/status', 'POST', body); } catch (e) { err = e.message; } drawPro();
  };
  $('#sa').onclick = () => setS('available'); $('#sb').onclick = () => setS('busy');
  if (av) {
    const ping = async () => {
      let body = {}; try { if (window.__lastLoc) body = window.__lastLoc; } catch (e) {}
      try { const r = await call('/pro/ping', 'POST', body); incoming = r.incoming; if (r.status !== 'available') return drawPro(); showInc(); } catch (e) {}
    };
    ping(); every(ping, 5000);
  }
}
function drawProForm() { drawPro(); }
function showInc() {
  const b = $('#incbox'); if (!b) return; const q = incoming;
  if (!q) { b.innerHTML = ''; return; }
  const left = Math.max(0, Math.round((q.until - Date.now()) / 1000));
  b.innerHTML = `<div class="card inc"><b>طلب جديد</b> · ${TR[q.trade] || ''}<div>${esc(q.text)}</div><div class="mut">على بعد حوالي ${q.dist} كم · ${esc(q.customer)} · باقي ${left} ثانية</div><div class="row"><button class="btn g" id="ac">قبول</button><button class="btn r" id="dc">رفض</button></div><div class="mut" style="margin-top:6px">لو رفضت أو ما رديتش، الطلب بيروح للصنايعي اللي بعدك. مفيش غرامة على الرفض.</div></div>`;
  $('#ac').onclick = async () => { try { const r = await call('/requests/' + q.id + '/accept', 'POST'); incoming = null; cur = r.id; tab = 'reqs'; draw(); } catch (e) { err = e.message; drawPro(); } };
  $('#dc').onclick = async () => { try { await call('/requests/' + q.id + '/decline', 'POST'); } catch (e) {} incoming = null; showInc(); };
}
function craftsCard() {
  const list = (window.__DEMO && window.__DEMO.craftsmen) || [];
  if (!list.length) return '';
  return `<div class="card"><div class="h">صنايعية قريبين منك</div><div class="mut" style="margin-bottom:6px">6 صنايعية تجريبيين · دوس على أي واحد تشوف بياناته</div>${list.map(c => `<div class="cr" data-c="${c.id}"><div class="av">${esc(c.name.slice(0, 1))}</div><div style="flex:1"><div class="crn">${esc(c.name)}</div><div class="mut">${TR[c.trade] || ''} · ${esc(AR[c.area] || '')} · ⭐ ${c.rating} (${c.ratings})</div></div><div class="cd">${c.dist} كم</div></div>`).join('')}</div>`;
}
function drawCraftsman() {
  const c = ((window.__DEMO && window.__DEMO.craftsmen) || []).find(x => x.id === cview);
  if (!c) { cview = null; return draw(); }
  shell(`<button class="btn n" id="cb" style="margin-top:0">← رجوع</button>
  <div class="card"><div class="row" style="align-items:center"><div class="av big">${esc(c.name.slice(0, 1))}</div><div><div class="h" style="margin:0">${esc(c.name)}</div><div class="mut">${TR[c.trade] || ''} · ${esc(AR[c.area] || '')}</div></div></div>
  <div style="margin-top:10px">⭐ ${c.rating} من 5 · ${c.ratings} تقييم · على بعد ${c.dist} كم</div>
  <div style="margin-top:8px">${esc(c.bio)}</div>
  <div class="note">في النسخة الحقيقية الصنايعي بيظهر لك لما يكون متاح وقريب منك، والكلام كله جوه التطبيق من غير أرقام تليفونات. البيانات هنا تجريبية للعرض.</div>
  <button class="btn" id="ord">اطلب ${TR[c.trade] || ''} من ${esc(c.name)}</button></div>`);
  $('#cb').onclick = () => { cview = null; draw(); };
  $('#ord').onclick = async () => {
    err = '';
    try { const q = await call('/requests', 'POST', { trade: c.trade, text: 'محتاج ' + (TR[c.trade] || '') + '، من فضلك.', proId: c.id }); cview = null; st.text = ''; cur = q.id; tab = 'reqs'; draw(); }
    catch (e) { err = e.message; drawCraftsman(); }
  };
}
function draw() { if (cview) return drawCraftsman(); if (tab === 'home') drawHome(); else if (tab === 'reqs') drawReqs(); else drawPro(); }
// location is cached for the pro heartbeat only while he is available (never stored on device)
const sendOff = () => { if (token && me && me.pro && me.pro.status === 'available') { try { navigator.sendBeacon('/api/pro/offline', JSON.stringify({ token })); } catch (e) {} } };
window.addEventListener('pagehide', sendOff);
document.addEventListener('visibilitychange', () => { if (document.hidden) sendOff(); else if (tab === 'pro') draw(); });
(async () => {
  try { cfg = await call('/config'); } catch (e) {}
  if (token) { try { me = await call('/me'); } catch (e) { token = null; } }
  draw();
})();
})();
