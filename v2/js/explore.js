// Explore (home) · v7, Nov 2026: familiar holiday-app layout. Stays first (Airbnbs, holiday homes, resorts),
// monthly rent one tab away. One search: Where -> When -> Who (stays) or Where -> Bedrooms -> Budget (monthly).
document.addEventListener('DOMContentLoaded', function () {
  var V = window.V, T = V.t, $ = V.$, esc = V.esc;
  var ALL = [], BY = { short: {}, long: {} };
  var qs = new URLSearchParams(location.search);
  var S = { tab: qs.get('tab') === 'monthly' ? 'monthly' : 'stays', cat: 'all', where: '', checkin: '', checkout: '', guests: 0, beds: '', max: 0, step: 'where' };
  try { var ss = JSON.parse(sessionStorage.getItem('vs-ab') || 'null'); if (ss && !qs.get('tab')) { S.tab = ss.tab || S.tab; } } catch (e) {}
  function saveTab() { try { sessionStorage.setItem('vs-ab', JSON.stringify({ tab: S.tab })); } catch (e) {} }

  var I = function (p) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; };
  var CATS = [
    ['all', 'All', '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>'],
    ['beach', 'Beach', '<path d="M3 19c3-1.5 6-1.5 9 0s6 1.5 9 0"/><path d="M12 15V5"/><path d="M12 5c-3 0-6 1.5-7 4h14c-1-2.5-4-4-7-4z"/>'],
    ['lakeside', 'Lakeside', '<path d="M2 17c2.5-1.2 5-1.2 7.5 0s5 1.2 7.5 0 3.5-1 5-.5"/><path d="M3 13l5-6 4 4 3-3 6 5"/>'],
    ['safari', 'Safari', '<path d="M4 20h16"/><path d="M12 20v-8"/><path d="M5 9c2-2 12-2 14 0-2 1.5-12 1.5-14 0z"/><circle cx="18" cy="5" r="2"/>'],
    ['resorts', 'Resorts', '<rect x="3" y="9" width="18" height="11" rx="1.5"/><path d="M7 9V6h10v3M8 13h2M14 13h2M11 20v-3h2v3"/>'],
    ['pools', 'Pools', '<path d="M3 17c2-1 4-1 6 0s4 1 6 0 4-1 6 0"/><path d="M3 21c2-1 4-1 6 0s4 1 6 0 4-1 6 0"/><path d="M8 14V5a2 2 0 0 1 4 0M14 14V5a2 2 0 0 1 4 0M8 9h6"/>'],
    ['countryside', 'Countryside', '<path d="M3 20l6-9 4 5 3-3 5 7z"/><path d="M14 6l2-2 2 2M16 4v5"/>'],
    ['city', 'City', '<path d="M4 21V9l5-3v15M9 21V4h7v17M16 21v-9l4 2v7M3 21h18M12 8h1M12 12h1M12 16h1"/>']
  ];
  var CATNAME = { beach: 'Beach stays', lakeside: 'Lakeside stays', safari: 'Safari stays', resorts: 'Resorts', pools: 'Stays with a pool', countryside: 'Countryside stays', city: 'City stays' };
  var BEDS = [['', 'Any'], ['0', 'Studio'], ['1', '1 bed'], ['2', '2 bed'], ['3', '3+ bed']];
  var BUDGET = [[0, 'Any budget'], [30000, 'Up to 30k'], [45000, 'Up to 45k'], [70000, 'Up to 70k'], [100000, 'Up to 100k']];
  var today = (function () { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();
  function addDay(s, n) { var d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dshort(s) { return s ? V.date(s, { day: 'numeric', month: 'short' }) : ''; }
  function stay() { return S.tab === 'stays' ? 'short' : 'long'; }
  function k(n) { return n >= 1000 ? Math.round(n / 1000) + 'k' : String(n); }
  function lbl(list, v) { var m = list.filter(function (x) { return String(x[0]) === String(v); })[0]; return T(m ? m[1] : list[0][1]); }

  // ---------- tabs ----------
  function setTab(t) {
    S.tab = t; S.cat = 'all'; S.where = ''; saveTab();
    Array.prototype.forEach.call(document.querySelectorAll('.ab-tab'), function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-tab') === t)); });
    Array.prototype.forEach.call(document.querySelectorAll('#ab-bar [data-only]'), function (el) { el.hidden = el.getAttribute('data-only') !== t; });
    document.body.classList.toggle('ab-monthly', t === 'monthly');
    summary(); cats(); rows();
    if (!$('#ab-sheet').hidden) sheet();
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.ab-tab'); if (b) setTab(b.getAttribute('data-tab')); });

  function summary() {
    var st = S.tab === 'stays';
    $('#ab-pill-s').textContent = st ? [S.where || T('Anywhere'), S.checkin ? dshort(S.checkin) + (S.checkout ? '–' + dshort(S.checkout) : '') : T('Any week'), S.guests ? T(S.guests === 1 ? '{n} guest' : '{n} guests', { n: S.guests }) : T('Add guests')].join(' · ')
      : [S.where || T('Any area'), S.beds !== '' ? lbl(BEDS, S.beds) : T('Any size'), S.max ? T('Up to {x}', { x: k(S.max) }) : T('Any budget')].join(' · ');
    $('#ab-s-where').textContent = S.where || T(st ? 'Search destinations' : 'Search areas');
    $('#ab-s-in').textContent = S.checkin ? dshort(S.checkin) : T('Add dates');
    $('#ab-s-out').textContent = S.checkout ? dshort(S.checkout) : T('Add dates');
    $('#ab-s-who').textContent = S.guests ? T(S.guests === 1 ? '{n} guest' : '{n} guests', { n: S.guests }) : T('Add guests');
    $('#ab-s-beds').textContent = lbl(BEDS, S.beds);
    $('#ab-s-budget').textContent = lbl(BUDGET, S.max);
  }

  // ---------- categories ----------
  function cats() {
    var box = $('#ab-cats');
    if (S.tab !== 'stays') { box.innerHTML = ''; box.parentNode.hidden = true; return; }
    box.parentNode.hidden = false;
    box.innerHTML = CATS.map(function (c) { return '<button type="button" class="ab-cat" data-cat="' + c[0] + '" aria-pressed="' + (S.cat === c[0]) + '">' + I(c[2]) + '<span>' + esc(T(c[1])) + '</span></button>'; }).join('');
  }
  $('#ab-cats').addEventListener('click', function (e) { var b = e.target.closest('[data-cat]'); if (!b) return; S.cat = b.getAttribute('data-cat'); cats(); rows(); });

  // ---------- rows of cards ----------
  function sec(title, href, list, grid) {
    return '<section class="ab-sec"><div class="ab-h"><h2>' + (href ? '<a href="' + href + '">' + esc(title) + I('<path d="M9 5l7 7-7 7"/>') + '</a>' : esc(title)) + '</h2></div><div class="ab-row' + (grid ? ' ab-grid' : '') + '">' + list.map(V.cardHTML).join('') + '</div></section>';
  }
  function photoFirst(a) { return a.slice().sort(function (x, y) { return (y.photoList.length ? 1 : 0) - (x.photoList.length ? 1 : 0); }); }
  function rows() {
    var box = $('#ab-rows'), st = stay(), by = BY[st], areas = Object.keys(by).sort(function (a, b) { return by[b].length - by[a].length; });
    if (!ALL.length) return;
    var h = '';
    if (st === 'short' && S.cat !== 'all') {
      var list = ALL.filter(function (l) { return l.stay === 'short' && V.catsOf(l).indexOf(S.cat) >= 0; });
      if (list.length) h = sec(T(CATNAME[S.cat]), 'homes.html?stay=short', photoFirst(list), true);
      else h = '<div class="ab-empty"><span class="ab-empty-pic">' + V.scene({ beach: 'beach', lakeside: 'lake', safari: 'safari', resorts: 'pool', pools: 'pool', countryside: 'mountain', city: 'city' }[S.cat]) + '</span><b>' + esc(T('{x} are coming soon', { x: T(CATNAME[S.cat]) })) + '</b><span>' + esc(T('We\'re signing up places now. Want us to tell you when they\'re live?')) + '</span><a class="ab-empty-btn" href="' + V.wa('Hi Viustay, please tell me when ' + CATNAME[S.cat].toLowerCase() + ' are live.') + '" target="_blank" rel="noopener">' + esc(T('Tell me on WhatsApp')) + '</a></div>';
    } else {
      var nbo = areas.filter(function (a) { return V.isNairobi(a); }), away = areas.filter(function (a) { return !V.isNairobi(a); });
      if (st === 'short' && away.length) h += sec(T('Holiday stays across Kenya'), 'homes.html?stay=short', photoFirst([].concat.apply([], away.map(function (a) { return by[a]; }))).slice(0, 10));
      (st === 'short' ? nbo : areas).slice(0, 4).forEach(function (a) {
        var title = st === 'short' ? T('Stays in {a}', { a: a }) : T('Homes for monthly rent in {a}', { a: a });
        h += sec(title, 'homes.html?' + (st === 'short' ? 'stay=short&' : '') + 'area=' + encodeURIComponent(a), photoFirst(by[a]).slice(0, 10));
      });
      if (!h) h = '<p class="muted">' + esc(T('No places here yet.')) + '</p>';
      h += st === 'long' ? '<p class="ab-more"><a href="homes.html">' + esc(T('See all homes for monthly rent')) + ' ›</a></p>' : '<p class="ab-more"><a href="homes.html?stay=short">' + esc(T('See all stays')) + ' ›</a></p>';
    }
    box.innerHTML = h;
  }

  // ---------- search sheet ----------
  var sh = $('#ab-sheet'), last = null;
  function open(step) {
    last = document.activeElement; S.step = step || 'where';
    sh.hidden = false; document.documentElement.classList.add('ab-lock'); sheet();
    setTimeout(function () { var q = $('#ab-q'); if (q && S.step === 'where') q.focus(); }, 80);
  }
  function close() { sh.hidden = true; document.documentElement.classList.remove('ab-lock'); summary(); if (last && last.focus) last.focus(); }
  sh.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sh.hidden) close(); });
  $('#ab-pill').addEventListener('click', function () { open('where'); });
  Array.prototype.forEach.call(document.querySelectorAll('#ab-bar .ab-seg'), function (b) { b.addEventListener('click', function () { open(b.getAttribute('data-step')); }); });
  $('#ab-go').addEventListener('click', function () { if (!S.where && !S.checkin && S.beds === '' && !S.max) open('where'); else go(); });

  function card(step, label, value, body) {
    if (S.step === step) return '<section class="ab-card on" data-card="' + step + '">' + body + '</section>';
    return '<button type="button" class="ab-card" data-open="' + step + '"><span>' + esc(label) + '</span><b>' + esc(value) + '</b></button>';
  }
  function places() {
    var by = BY[stay()];
    return Object.keys(by).sort(function (a, b) { return by[b].length - by[a].length; }).map(function (a) { return { name: a, n: by[a].length, scene: V.sceneOf(by[a][0]) }; });
  }
  function whereBody() {
    var st = S.tab === 'stays', P = places();
    return '<h2>' + esc(T(st ? 'Where to?' : 'Where do you want to live?')) + '</h2>' +
      '<label class="ab-in">' + I('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>') + '<input id="ab-q" type="search" autocomplete="off" enterkeyhint="search" placeholder="' + esc(T(st ? 'Search destinations' : 'Search areas')) + '" value="' + esc(S.where) + '" aria-label="' + esc(T(st ? 'Search destinations' : 'Search areas')) + '"></label>' +
      '<div class="ab-sug" id="ab-sug"></div>' +
      '<div class="ab-k">' + esc(T(st ? 'Popular right now' : 'Popular areas')) + '</div>' +
      '<div class="ab-tiles"><button type="button" class="ab-tile" data-where=""><span class="ab-tp">' + V.scene(st ? 'beach' : 'city') + '</span><b>' + esc(T(st ? 'Anywhere' : 'Any area')) + '</b><small>' + esc(T('Show me everything')) + '</small></button>' +
      P.slice(0, 8).map(function (p) { return '<button type="button" class="ab-tile" data-where="' + esc(p.name) + '"><span class="ab-tp">' + V.scene(p.scene) + '</span><b>' + esc(p.name) + '</b><small>' + esc(T(p.n === 1 ? '{n} place' : '{n} places', { n: p.n })) + '</small></button>'; }).join('') + '</div>';
  }
  function whenBody() {
    return '<h2>' + esc(T('When\'s your trip?')) + '</h2><div class="ab-dates">' +
      '<label><span>' + esc(T('Check in')) + '</span><input type="date" id="ab-in" min="' + today + '" value="' + esc(S.checkin) + '"></label>' +
      '<label><span>' + esc(T('Check out')) + '</span><input type="date" id="ab-out" min="' + (S.checkin ? addDay(S.checkin, 1) : addDay(today, 1)) + '" value="' + esc(S.checkout) + '"></label></div>' +
      '<div class="ab-quick">' + [[T('This weekend'), 'wk'], [T('Next weekend'), 'nwk'], [T('1 week'), '7']].map(function (q) { return '<button type="button" class="ab-chip" data-quick="' + q[1] + '">' + esc(q[0]) + '</button>'; }).join('') + '</div>';
  }
  function whoBody() {
    return '<h2>' + esc(T('Who\'s coming?')) + '</h2><div class="ab-step"><span><b>' + esc(T('Guests')) + '</b><small>' + esc(T('Adults and children')) + '</small></span><span class="ab-stepper"><button type="button" data-g="-1" aria-label="' + esc(T('Fewer guests')) + '"' + (S.guests <= 0 ? ' disabled' : '') + '>−</button><b id="ab-gn">' + S.guests + '</b><button type="button" data-g="1" aria-label="' + esc(T('More guests')) + '"' + (S.guests >= 16 ? ' disabled' : '') + '>+</button></span></div>';
  }
  function chipsBody(title, list, cur, attr) {
    return '<h2>' + esc(T(title)) + '</h2><div class="ab-chips">' + list.map(function (o) { return '<button type="button" class="ab-chip" ' + attr + '="' + o[0] + '" aria-pressed="' + (String(o[0]) === String(cur)) + '">' + esc(T(o[1])) + '</button>'; }).join('') + '</div>';
  }
  function sheet() {
    var st = S.tab === 'stays', b = $('#ab-sh-body');
    Array.prototype.forEach.call(sh.querySelectorAll('.ab-tab'), function (x) { x.setAttribute('aria-selected', String(x.getAttribute('data-tab') === S.tab)); });
    if (st && ['beds', 'budget'].indexOf(S.step) >= 0) S.step = 'where';
    if (!st && ['when', 'who'].indexOf(S.step) >= 0) S.step = 'where';
    b.innerHTML = card('where', T('Where'), S.where || T(st ? 'Anywhere' : 'Any area'), whereBody()) +
      (st ? card('when', T('When'), S.checkin ? dshort(S.checkin) + ' – ' + (S.checkout ? dshort(S.checkout) : '?') : T('Add dates'), whenBody()) +
            card('who', T('Who'), S.guests ? T(S.guests === 1 ? '{n} guest' : '{n} guests', { n: S.guests }) : T('Add guests'), whoBody())
          : card('beds', T('Bedrooms'), lbl(BEDS, S.beds), chipsBody('How many bedrooms?', BEDS, S.beds, 'data-beds')) +
            card('budget', T('Budget'), lbl(BUDGET, S.max), chipsBody('Monthly budget', BUDGET, S.max, 'data-max')));
    var q = $('#ab-q'); if (q) { q.addEventListener('input', sug); q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); pickWhere(q.value.trim()); } }); }
    var di = $('#ab-in'), dout = $('#ab-out');
    if (di) di.addEventListener('change', function () { S.checkin = di.value; if (S.checkout && S.checkout <= S.checkin) S.checkout = ''; sheet(); });
    if (dout) dout.addEventListener('change', function () { S.checkout = dout.value; if (S.checkin && S.checkout > S.checkin) { S.step = 'who'; } sheet(); });
  }
  function sug() {
    var raw = ($('#ab-q').value || '').trim(), t = raw.toLowerCase(), box = $('#ab-sug');
    if (!t) { box.innerHTML = ''; return; }
    var hits = places().filter(function (p) { return p.name.toLowerCase().indexOf(t) >= 0; }).slice(0, 5);
    box.innerHTML = hits.map(function (p) { return '<button type="button" class="ab-sg" data-where="' + esc(p.name) + '">' + I('<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>') + '<span><b>' + esc(p.name) + '</b><small>' + esc(T(p.n === 1 ? '{n} place' : '{n} places', { n: p.n })) + '</small></span></button>'; }).join('') +
      (hits.some(function (p) { return p.name.toLowerCase() === t; }) ? '' : '<button type="button" class="ab-sg" data-where="' + esc(raw) + '">' + I('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>') + '<span><b>' + esc(T('Search for “{q}”', { q: raw })) + '</b></span></button>');
  }
  function pickWhere(v) { S.where = v; S.step = S.tab === 'stays' ? 'when' : 'beds'; sheet(); }
  $('#ab-sh-body').addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]'); if (o) { S.step = o.getAttribute('data-open'); sheet(); return; }
    var w = e.target.closest('[data-where]'); if (w) { pickWhere(w.getAttribute('data-where')); return; }
    var g = e.target.closest('[data-g]'); if (g) { S.guests = Math.max(0, Math.min(16, S.guests + Number(g.getAttribute('data-g')))); sheet(); return; }
    var bd = e.target.closest('[data-beds]'); if (bd) { S.beds = bd.getAttribute('data-beds'); S.step = 'budget'; sheet(); return; }
    var mx = e.target.closest('[data-max]'); if (mx) { S.max = Number(mx.getAttribute('data-max')); sheet(); return; }
    var qk = e.target.closest('[data-quick]'); if (qk) {
      var v = qk.getAttribute('data-quick'), dow = new Date(today + 'T00:00:00').getDay(), toFri = (5 - dow + 7) % 7;
      if (v === '7') { S.checkin = S.checkin || today; S.checkout = addDay(S.checkin, 7); }
      else { var fri = addDay(today, toFri + (v === 'nwk' ? 7 : 0)); S.checkin = fri; S.checkout = addDay(fri, 2); }
      S.step = 'who'; sheet();
    }
  });
  $('#ab-clear').addEventListener('click', function () { S.where = ''; S.checkin = ''; S.checkout = ''; S.guests = 0; S.beds = ''; S.max = 0; S.step = 'where'; sheet(); summary(); });
  $('#ab-search').addEventListener('click', go);
  function go() {
    var p = new URLSearchParams();
    if (S.tab === 'stays') {
      p.set('stay', 'short');
      var sv = V.getSearch() || {}; sv.stay = 'short'; sv.chat = Object.assign({}, sv.chat || {}, { checkin: S.checkin || '', checkout: S.checkout || '', guests: S.guests || '' }); V.setSearch(sv);
    } else { if (S.beds !== '') p.set('beds', S.beds); if (S.max) p.set('max', S.max); }
    if (S.where) p.set('area', S.where);
    location.href = 'homes.html' + (p.toString() ? '?' + p : '');
  }

  // 3-second amber pulse on the search, once per visit
  if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var pulse = function () { ['#ab-pill', '#ab-bar'].forEach(function (s) { var el = $(s); el.classList.add('pl'); setTimeout(function () { el.classList.remove('pl'); }, 3800); }); };
    if (window.VS_LAUNCHING) window.addEventListener('vs-launch-done', pulse, { once: true }); else setTimeout(pulse, 200);
  }
  Array.prototype.forEach.call(document.querySelectorAll('.ab-ai-orb'), function (o) { o.innerHTML = V.sphere(44); });

  // ---------- load ----------
  $('#ab-rows').innerHTML = '<section class="ab-sec"><div class="ab-row">' + (V.skel ? V.skel.cards(4) : '') + '</div></section>';
  setTab(S.tab);
  V.loadListings().then(function (all) {
    ALL = all;
    all.forEach(function (l) { var b = BY[l.stay === 'short' ? 'short' : 'long'], a = l.area || T('Other'); (b[a] = b[a] || []).push(l); });
    rows(); if (!sh.hidden) sheet();
  }).catch(function () { $('#ab-rows').innerHTML = '<p class="muted">' + esc(T('Listings could not load. Please refresh.')) + '</p>'; });
});
