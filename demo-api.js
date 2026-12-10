/* Mr. Repair - static preview build.
   No server: every /api/* call is answered locally with demo data.
   The real Pi login path stays in app.js for the Mainnet build. */
(() => {
  'use strict';
  window.__DEMO_MODE = true;

  const CONFIG = {
    sandbox: true,
    demo: true,
    trades: ['plumber', 'electrician', 'carpenter', 'builder', 'tv', 'decor', 'roadside', 'other'],
    areas: ['smouha', 'sidibishr', 'montaza', 'agami', 'miami', 'sanstefano', 'ibrahimia', 'kafrabdu', 'moharram', 'asafra', 'shatby', 'laurent']
  };

  const craftsmen = [
    { id: 1, name: 'محمد سيد', trade: 'plumber', area: 'smouha', rating: 4.8, ratings: 36, dist: 0.6, bio: 'سباك محترف، 12 سنة خبرة، شغل نظيف وضمان أسبوع على أي إصلاح.' },
    { id: 2, name: 'إبراهيم عبد الله', trade: 'electrician', area: 'sidibishr', rating: 4.7, ratings: 52, dist: 1.1, bio: 'كهربائي منازل، لوحات وتأسيس وتمديدات، بشتغل بفواتير ومقاسات واضحة.' },
    { id: 3, name: 'أحمد فتحي', trade: 'carpenter', area: 'montaza', rating: 4.9, ratings: 28, dist: 1.4, bio: 'نجار موبيليا وأبواب، تفصيل وتصليح، وممكن أمر على البيت للمعاينة.' },
    { id: 4, name: 'مصطفى كمال', trade: 'builder', area: 'agami', rating: 4.5, ratings: 19, dist: 2.2, bio: 'بنّا ومحارة، تشطيبات وترميم حوائط وأرضيات.' },
    { id: 5, name: 'كريم يوسف', trade: 'tv', area: 'miami', rating: 4.6, ratings: 41, dist: 1.8, bio: 'فني تلفزيونات وشاشات، تصليح في البيت وتعليق شاشات على الحيطة.' },
    { id: 6, name: 'سامح رشاد', trade: 'roadside', area: 'sanstefano', rating: 4.4, ratings: 23, dist: 2.6, bio: 'ميكانيكي طريق، بطارية وكاوتش ومساعدات، بتحرك على طول.' }
  ];
  window.__DEMO = { craftsmen };

  const DEMO_USER = { name: 'demo_user', pro: null };
  let me = null;
  let incoming = null;
  let nextId = 1001;
  const reqs = new Map();
  const msgs = new Map();
  const timers = [];

  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const err = (status, message) => ({ status, body: { error: message } });
  const ok = body => ({ status: 200, body });

  const proOf = id => craftsmen.find(c => c.id === id) || craftsmen[0];

  function newRequest(body) {
    const pro = body.proId ? proOf(+body.proId) : (craftsmen.find(c => c.trade === body.trade) || craftsmen[0]);
    const q = {
      id: nextId++,
      trade: body.trade || 'other',
      text: body.text || '',
      role: 'customer',
      state: 'offered',
      offerUntil: Date.now() + 120000,
      dist: pro.dist,
      pro: { name: pro.name, trade: pro.trade, area: pro.area, rating: pro.rating },
      customer: 'demo_user',
      rated: false
    };
    reqs.set(q.id, q);
    msgs.set(q.id, []);
    later(() => {
      const r = reqs.get(q.id);
      if (!r || r.state !== 'offered') return;
      r.state = 'accepted';
      msgs.get(q.id).push({ mine: false, text: 'أهلاً يا فندم، وصلني طلبك. أنا ' + pro.name + '، جاي لك خلال نص ساعة إن شاء الله.' });
    }, 6000);
    return q;
  }

  function handle(path, method, body) {
    const token = (window.__DEMO_TOKEN = window.__DEMO_TOKEN || null);
    if (path === '/config' && method === 'GET') return ok(CONFIG);

    if (path === '/pi/login' && method === 'POST') {
      me = JSON.parse(JSON.stringify(DEMO_USER));
      window.__DEMO_TOKEN = 'demo-token';
      return ok({ token: 'demo-token', user: me });
    }

    if (path === '/me' && method === 'GET') {
      if (!window.__DEMO_TOKEN) return err(401, 'سجّل دخول الأول');
      return ok(me || DEMO_USER);
    }

    if (path === '/pro' && method === 'POST') {
      me = me || JSON.parse(JSON.stringify(DEMO_USER));
      me.pro = { trades: body.trades || [], area: body.area || 'smouha', bio: body.bio || '', status: 'busy', rating: 0, ratings: 0 };
      return ok(me);
    }

    if (path === '/pro/status' && method === 'POST') {
      me = me || JSON.parse(JSON.stringify(DEMO_USER));
      if (!me.pro) return err(400, 'سجّل كصنايعي الأول');
      me.pro.status = body.status === 'available' ? 'available' : 'busy';
      if (me.pro.status === 'available') {
        later(() => {
          if (!me.pro || me.pro.status !== 'available') return;
          incoming = { id: 9000 + Math.floor(Math.random() * 900), trade: (me.pro.trades && me.pro.trades[0]) || 'plumber', text: 'تسريب مية تحت الحوض في المطبخ', dist: 1.2, customer: 'عميل تجريبي', until: Date.now() + 120000 };
        }, 9000);
      } else { incoming = null; }
      return ok(me);
    }

    if (path === '/pro/ping' && method === 'POST') {
      return ok({ incoming, status: (me && me.pro && me.pro.status) || 'busy' });
    }

    if (path === '/pro/offline' && method === 'POST') return ok({ ok: true });

    if (path === '/requests' && method === 'POST') return ok(newRequest(body));

    if (path === '/requests' && method === 'GET') {
      return ok([...reqs.values()].map(q => ({ id: q.id, trade: q.trade, text: q.text, role: q.role, state: q.state, pro: q.pro, customer: q.customer })));
    }

    const m = path.match(/^\/requests\/(\d+)(\/[a-z]+)?$/);
    if (m) {
      const id = +m[1];
      const q = reqs.get(id);
      const act = m[2] || '';
      if (id >= 9000 && act === '/accept' && incoming && incoming.id === id) {
        const nq = { id: nextId++, trade: incoming.trade, text: incoming.text, role: 'pro', state: 'accepted', customer: incoming.customer, pro: { name: 'demo_user' }, rated: false };
        reqs.set(nq.id, nq);
        msgs.set(nq.id, [{ mine: true, text: 'أهلاً، وصلني طلبك وجاي لك دلوقتي.' }]);
        incoming = null;
        return ok({ id: nq.id });
      }
      if (id >= 9000 && act === '/decline') { incoming = null; return ok({ ok: true }); }
      if (!q) return err(404, 'الطلب مش موجود');
      if (act === '' && method === 'GET') return ok(q);
      if (act === '/cancel' && method === 'POST') { q.state = 'cancelled'; return ok(q); }
      if (act === '/messages' && method === 'GET') return ok(msgs.get(id) || []);
      if (act === '/messages' && method === 'POST') {
        const list = msgs.get(id) || [];
        list.push({ mine: true, text: body.text || '' });
        msgs.set(id, list);
        later(() => {
          const l2 = msgs.get(id);
          if (l2) l2.push({ mine: false, text: 'تمام، شوفت رسالتك. هبعت لك لما أخلص.' });
        }, 2600);
        return ok({ ok: true });
      }
      if (act === '/rate' && method === 'POST') { q.rated = true; return ok({ ok: true }); }
      if (act === '/report' && method === 'POST') return ok({ ok: true });
    }
    return err(404, 'غير موجود');
  }

  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    const path = url.replace(location.origin, '');
    if (!path.startsWith('/api')) return realFetch(input, init);
    const method = ((init && init.method) || 'GET').toUpperCase();
    let body = {};
    try { body = init && init.body ? JSON.parse(init.body) : {}; } catch (e) {}
    let res;
    try { res = handle(path.slice(4), method, body); } catch (e) { res = err(500, 'خطأ في العرض التجريبي'); }
    return new Response(JSON.stringify(res.body), { status: res.status, headers: { 'content-type': 'application/json' } });
  };
  navigator.sendBeacon = () => true;

  try {
    if (!localStorage.getItem('fn_tok')) localStorage.setItem('fn_tok', 'demo-token');
    window.__DEMO_TOKEN = 'demo-token';
  } catch (e) {}
})();
