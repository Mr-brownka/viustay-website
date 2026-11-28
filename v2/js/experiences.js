// Experiences (Nov 2026): flat holiday scenes, where a stay is (city / beach / lake ...), and the hidden
// tour-demand test: "Things to do nearby" + "Add an experience". A tap on "I'm interested" is saved to
// Supabase (table tour_interest) so admin can count demand per trip. Nothing is sold or booked here.
(function () {
  var V = window.V = window.V || {}, T = function (s, o) { return V.t ? V.t(s, o) : s; };
  function esc(s) { return V.esc ? V.esc(s) : String(s == null ? '' : s); }

  // ---------- flat scene drawings (used until real photos exist) ----------
  var SC = {
    beach: '<rect width="400" height="380" fill="#BFE6F5"/><circle cx="300" cy="95" r="38" fill="#FFC857"/><rect y="190" width="400" height="80" fill="#2AA7C9"/><rect y="230" width="400" height="40" fill="#1E8DB5"/><path d="M0 262c60-14 140-16 220-6s140 10 180-4v128H0z" fill="#F3DDB2"/><path d="M0 300c80-10 160-8 240 2s120 6 160-2v80H0z" fill="#EBCF9B"/><path d="M92 330c4-60 14-110 34-150" stroke="#7A5532" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M126 180c-30-22-62-24-86-10 30-4 52 4 70 18zM126 180c-6-34-28-56-58-60 22 14 36 34 42 58zM126 180c22-28 54-38 84-30-30 2-56 14-74 36zM126 180c34-6 64 6 80 30-26-14-52-20-78-22z" fill="#2F7D4F"/>',
    lake: '<rect width="400" height="380" fill="#D7ECF6"/><circle cx="90" cy="80" r="26" fill="#FFD27A"/><path d="M0 200l70-60 60 40 80-80 90 70 50-30 50 40v40H0z" fill="#7FA77A"/><path d="M0 215l90-40 70 30 90-50 80 40 70-20v60H0z" fill="#5C8C60"/><rect y="230" width="400" height="150" fill="#4E9EC4"/><path d="M40 270h90M220 300h120M90 330h70" stroke="#A9D6EA" stroke-width="5" stroke-linecap="round"/><path d="M330 380v-70M342 380v-56M318 380v-48" stroke="#3E6B44" stroke-width="5" stroke-linecap="round"/>',
    safari: '<rect width="400" height="380" fill="#FBD38D"/><rect y="150" width="400" height="80" fill="#F6B26B"/><circle cx="250" cy="200" r="60" fill="#F28C38"/><rect y="230" width="400" height="150" fill="#D9A653"/><path d="M0 250c80-8 180-10 400 4v20H0z" fill="#C4913F"/><path d="M110 330v-90" stroke="#3B2A1A" stroke-width="8" stroke-linecap="round"/><path d="M40 236c40-22 120-22 150 0-40 12-110 12-150 0z" fill="#3B2A1A"/>',
    pool: '<rect width="400" height="380" fill="#CFEAF7"/><rect x="60" y="110" width="250" height="140" fill="#FBF7EF"/><rect x="40" y="96" width="290" height="20" fill="#E9DFCC"/><rect x="90" y="150" width="50" height="60" fill="#8FC3DD"/><rect x="170" y="150" width="50" height="60" fill="#8FC3DD"/><rect x="250" y="150" width="40" height="100" fill="#B98A5A"/><rect y="250" width="400" height="130" fill="#EADBC0"/><rect x="40" y="275" width="300" height="80" rx="10" fill="#3CC3E0"/><path d="M70 300h80M190 325h100" stroke="#A6E8F4" stroke-width="5" stroke-linecap="round"/>',
    mountain: '<rect width="400" height="380" fill="#DCEBF5"/><path d="M60 230l120-150 130 150z" fill="#8C9DB0"/><path d="M180 80l-36 45 18 0 18-14 18 14 20 0z" fill="#fff"/><path d="M0 240l90-50 80 40 110-60 120 70v40H0z" fill="#86AE6F"/><rect y="255" width="400" height="125" fill="#6E9A58"/><path d="M0 300c100-20 260-22 400 6v74H0z" fill="#5E8A4B"/><rect x="250" y="250" width="70" height="44" fill="#9C6B43"/><path d="M242 252l43-30 43 30z" fill="#6B4528"/>',
    city: '<rect width="400" height="380" fill="#253B6E"/><rect y="200" width="400" height="180" fill="#1B2D55"/><circle cx="320" cy="70" r="20" fill="#FFE3A3"/><g fill="#0F1E3F"><rect x="20" y="150" width="60" height="230"/><rect x="90" y="100" width="70" height="280"/><rect x="170" y="170" width="50" height="210"/><rect x="230" y="80" width="60" height="300"/><rect x="300" y="140" width="80" height="240"/></g><g fill="#FFC857"><rect x="104" y="120" width="10" height="10"/><rect x="134" y="150" width="10" height="10"/><rect x="244" y="110" width="10" height="10"/><rect x="266" y="160" width="10" height="10"/><rect x="316" y="170" width="10" height="10"/><rect x="34" y="190" width="10" height="10"/></g>',
    boat: '<rect width="400" height="380" fill="#FBD9A8"/><circle cx="200" cy="200" r="70" fill="#F7A04B"/><rect y="210" width="400" height="170" fill="#2E86AB"/><path d="M0 250h400M0 290h400" stroke="#5FA9C8" stroke-width="4"/><path d="M120 250h150l-25 26H145z" fill="#4A2F1A"/><path d="M190 250V120l60 120z" fill="#FFF6E6"/><path d="M190 250V140l-40 100z" fill="#F1E3C8"/>',
    gorge: '<rect width="400" height="380" fill="#F6DFC0"/><path d="M0 380V90l70 20 30 120 20 150z" fill="#B8643C"/><path d="M400 380V70l-80 40-30 130-30 140z" fill="#A4522F"/><path d="M120 380l20-150h100l20 150z" fill="#D58A55"/><circle cx="190" cy="80" r="22" fill="#FFF1C9"/>',
    forest: '<rect width="400" height="380" fill="#DDEFE0"/><g fill="#3F7D52"><path d="M60 300l40-140 40 140z"/><path d="M150 300l50-180 50 180z"/><path d="M270 300l40-130 40 130z"/></g><g fill="#2E6440"><path d="M110 330l30-100 30 100z"/><path d="M220 330l35-120 35 120z"/></g><rect y="300" width="400" height="80" fill="#8DB874"/><path d="M180 380c10-40 30-60 60-80" stroke="#E8D3A6" stroke-width="14" fill="none" stroke-linecap="round"/>',
    giraffe: '<rect width="400" height="380" fill="#FCE3B0"/><rect y="270" width="400" height="110" fill="#D9B26A"/><path d="M200 270v-60l30-120 18 4-20 120v56M240 270v-50" stroke="#C98A3A" stroke-width="16" stroke-linecap="round" fill="none"/><ellipse cx="225" cy="215" rx="38" ry="22" fill="#C98A3A"/><circle cx="242" cy="92" r="12" fill="#C98A3A"/><g fill="#8A5A22"><circle cx="215" cy="210" r="5"/><circle cx="235" cy="222" r="5"/><circle cx="232" cy="150" r="4"/></g>'
  };
  V.scene = function (k) { return '<svg viewBox="0 0 400 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' + (SC[k] || SC.city) + '</svg>'; };

  // ---------- where a stay is ----------
  var LISTS = {
    beach: ['diani', 'galu', 'tiwi', 'ukunda', 'watamu', 'malindi', 'kilifi', 'mombasa', 'nyali', 'bamburi', 'shanzu', 'mtwapa', 'vipingo', 'msambweni', 'lamu', 'shela', 'kikambala', 'shimoni'],
    lakeside: ['naivasha', 'elementaita', 'nakuru', 'baringo', 'bogoria', 'kisumu', 'magadi', 'turkana'],
    safari: ['mara', 'maasai mara', 'masai mara', 'amboseli', 'tsavo', 'samburu', 'laikipia', 'ol pejeta', 'meru park', 'naboisho'],
    countryside: ['nanyuki', 'limuru', 'nyeri', 'machakos', 'kitengela', 'isinya', 'naro moru', 'timau', 'kericho', 'eldoret', 'kajiado']
  };
  function has(list, s) { s = String(s || '').toLowerCase(); return list.some(function (x) { return s.indexOf(x) >= 0; }); }
  V.isNairobi = function (area) { return !!(V.AREAS && V.AREAS[area]) || /nairobi/i.test(area || ''); };
  // categories a listing belongs to: city | beach | lakeside | safari | countryside | resorts | pools | monthly
  V.catsOf = function (l) {
    var c = [], col = String(l.category || '').toLowerCase(), where = (l.area || '') + ' ' + (l.town || '') + ' ' + (l.road || '');
    if (l.stay !== 'short') c.push('monthly');
    col.split(/[;,|]/).map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (x) { if (c.indexOf(x) < 0) c.push(x === 'lake' ? 'lakeside' : x === 'pool' ? 'pools' : x === 'resort' ? 'resorts' : x); });
    if (has(LISTS.beach, where)) c.push('beach');
    if (has(LISTS.lakeside, where)) c.push('lakeside');
    if (has(LISTS.safari, where)) c.push('safari');
    if (has(LISTS.countryside, where)) c.push('countryside');
    if (/resort|lodge|camp|hotel/i.test(l.type || '')) c.push('resorts');
    if ((l.amenityList || []).concat(l.includedList || []).some(function (a) { return /pool/i.test(a); })) c.push('pools');
    if (!c.filter(function (x) { return x !== 'monthly' && x !== 'pools' && x !== 'resorts'; }).length && (V.isNairobi(l.area) || !l.area)) c.push('city');
    return c.filter(function (x, i) { return c.indexOf(x) === i; });
  };
  V.sceneOf = function (l) { var c = V.catsOf(l); return c.indexOf('beach') >= 0 ? 'beach' : c.indexOf('lakeside') >= 0 ? 'lake' : c.indexOf('safari') >= 0 ? 'safari' : c.indexOf('countryside') >= 0 ? 'mountain' : c.indexOf('pools') >= 0 ? 'pool' : 'city'; };
  V.place = function (l) { return (l.area || '') + (V.isNairobi(l.area) ? ', Nairobi' : ', Kenya'); };

  // ---------- trips we test demand for (no prices: we WhatsApp the price) ----------
  var XP = {
    nairobi: [['nbo-park', 'Nairobi National Park game drive', 'safari', 'Lions and giraffes 20 minutes from town'],
      ['nbo-giraffe', 'Giraffe Centre and baby elephants', 'giraffe', 'Feed giraffes, see the elephant orphanage'],
      ['nbo-karura', 'Karura Forest walk or bike ride', 'forest', 'Waterfall, caves and quiet trails'],
      ['nbo-naivasha', 'Lake Naivasha boat ride, day trip', 'boat', 'Hippos and birds, back the same day'],
      ['nbo-hells', 'Hell\'s Gate cycling, day trip', 'gorge', 'Cycle past zebras through the gorge']],
    beach: [['cst-dhow', 'Sunset dhow cruise', 'boat', 'Sail out at golden hour'],
      ['cst-snorkel', 'Snorkelling at a marine park', 'beach', 'Reef fish, turtles and dolphins'],
      ['cst-shimba', 'Shimba Hills day trip', 'forest', 'Forest, elephants and a waterfall']],
    lakeside: [['lk-boat', 'Lake boat ride', 'boat', 'Hippos, fish eagles and flamingos'],
      ['lk-hells', 'Hell\'s Gate cycling', 'gorge', 'Cycle past zebras through the gorge'],
      ['lk-crescent', 'Crescent Island walk', 'giraffe', 'Walk among giraffes and zebras']],
    safari: [['sf-drive', 'Full-day game drive', 'safari', 'With a local guide and packed lunch'],
      ['sf-village', 'Maasai village visit', 'mountain', 'Meet the community, learn the culture']],
    countryside: [['ct-olpejeta', 'Ol Pejeta day trip', 'safari', 'Rhinos and chimpanzees'],
      ['ct-hike', 'Guided mountain hike', 'mountain', 'Trails with Mt Kenya views']]
  };
  function region(area) {
    if (has(LISTS.beach, area)) return 'beach'; if (has(LISTS.lakeside, area)) return 'lakeside';
    if (has(LISTS.safari, area)) return 'safari'; if (has(LISTS.countryside, area)) return 'countryside';
    return 'nairobi';
  }
  var KEY = 'vs-xp-int', QKEY = 'vs-xp-queue';
  function load(k) { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } }
  function keep(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function send(row) {
    if (!V.ensureDb) return Promise.reject(new Error('no db'));
    return V.ensureDb().then(function (db) { return db.from('tour_interest').insert(row); }).then(function (r) { if (r && r.error) throw r.error; });
  }
  function flush() { var q = load(QKEY); if (!q.length) return; keep(QKEY, []); q.forEach(function (row) { send(row).catch(function () { var a = load(QKEY); a.push(row); keep(QKEY, a.slice(-30)); }); }); }
  setTimeout(flush, 4000);

  V.XP = {
    list: function (area) { return (XP[region(area)] || XP.nairobi).map(function (x) { return { id: x[0], title: x[1], scene: x[2], blurb: x[3] }; }); },
    interested: function (id) { return load(KEY).indexOf(id) >= 0; },
    // ctx: { area, listing, ref, source }
    tap: function (x, ctx) {
      var mine = load(KEY); if (mine.indexOf(x.id) >= 0) return false;
      mine.push(x.id); keep(KEY, mine);
      var row = { experience: x.id, title: x.title, area: ctx.area || null, listing_id: ctx.listing || null, booking_ref: ctx.ref || null, source: ctx.source || 'page', page: (location.pathname.split('/').pop() || 'index.html') };
      send(row).catch(function () { var q = load(QKEY); q.push(row); keep(QKEY, q.slice(-30)); });
      return true;
    },
    // style: 'row' (cards side by side) or 'list' (one per line, after paying)
    mount: function (el, ctx) {
      if (!el) return; ctx = ctx || {};
      var items = V.XP.list(ctx.area || '');
      el.innerHTML = items.map(function (x) {
        var on = V.XP.interested(x.id);
        return '<div class="xp-i"><span class="xp-pic">' + V.scene(x.scene) + '</span><span class="xp-t"><b>' + esc(T(x.title)) + '</b><small>' + esc(T(x.blurb)) + '</small></span>' +
          '<button type="button" class="xp-int" data-xp="' + esc(x.id) + '" aria-pressed="' + on + '">' + esc(on ? T('✓ Interested') : T('I\'m interested')) + '</button></div>';
      }).join('');
      el.onclick = function (e) {
        var b = e.target.closest('[data-xp]'); if (!b) return;
        var x = items.filter(function (i) { return i.id === b.getAttribute('data-xp'); })[0]; if (!x) return;
        if (V.XP.tap(x, ctx)) { b.setAttribute('aria-pressed', 'true'); b.textContent = T('✓ Interested'); if (V.toast) V.toast(T('Noted! We\'ll WhatsApp you the price and dates.')); }
      };
    }
  };
})();
