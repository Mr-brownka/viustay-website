// Admin -> People -> Tour interest: counts "I'm interested" taps per trip and per area (table tour_interest).
(function () {
  var V = window.V;
  function esc(s) { return V.esc(s); }
  function when(ts) { return ts ? new Date(ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''; }
  var SRC = { 'stay-page': 'Stay page', 'after-pay': 'After paying', page: 'Other' };
  window.VToursAdmin = {
    open: function () {
      var box = V.$('#x-main');
      box.innerHTML = '<div class="actions" style="justify-content:space-between"><h1 style="font-size:30px">Tour interest</h1><button type="button" class="btn btn-outline" id="x-refresh" style="font-size:15px;padding:10px 16px">Refresh</button></div>' +
        '<p class="note" style="margin:0">Each tap on "I\'m interested" on a stay page or after paying. One tap per phone per trip. Use it to decide which tours to run first.</p><div id="x-body" class="stack-sm" style="margin-top:14px"><p class="muted">Loading…</p></div>';
      V.$('#x-refresh').addEventListener('click', function () { window.VToursAdmin.open(); });
      V.db.from('tour_interest').select('*').order('created_at', { ascending: false }).limit(2000).then(function (r) {
        var b = V.$('#x-body');
        if (r.error) { b.innerHTML = '<p class="error" role="alert">Could not load. Did you run supabase/add-tour-interest.sql? (' + esc(r.error.message || '') + ')</p>'; return; }
        var rows = r.data || [];
        if (!rows.length) { b.innerHTML = '<div class="box"><b>No taps yet.</b><p class="muted" style="margin:6px 0 0">They show here as soon as guests tap "I\'m interested".</p></div>'; return; }
        var by = {}, areas = {}, week = Date.now() - 7 * 864e5;
        rows.forEach(function (x) {
          var k = x.experience; by[k] = by[k] || { title: x.title || k, n: 0, w: 0, paid: 0, areas: {} };
          by[k].n++; if (new Date(x.created_at).getTime() > week) by[k].w++; if (x.source === 'after-pay') by[k].paid++;
          if (x.area) { by[k].areas[x.area] = (by[k].areas[x.area] || 0) + 1; areas[x.area] = (areas[x.area] || 0) + 1; }
        });
        var list = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, c) { return c.n - a.n; }), top = list[0].n;
        b.innerHTML = '<div class="box"><b style="font-size:18px">' + rows.length + ' taps</b> <span class="muted">· ' + list.length + ' trips · ' + rows.filter(function (x) { return new Date(x.created_at).getTime() > week; }).length + ' in the last 7 days</span></div>' +
          list.map(function (t) {
            var a = Object.keys(t.areas).sort(function (x, y) { return t.areas[y] - t.areas[x]; }).slice(0, 4).map(function (x) { return esc(x) + ' ' + t.areas[x]; }).join(' · ');
            return '<article class="box" style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;gap:12px;align-items:baseline"><b style="font-size:16px">' + esc(t.title) + '</b><b style="font-size:20px">' + t.n + '</b></div>' +
              '<span style="display:block;height:8px;border-radius:9px;background:#EEF2F7;overflow:hidden"><span style="display:block;height:100%;width:' + Math.max(4, Math.round(t.n / top * 100)) + '%;background:#1554D1;border-radius:9px"></span></span>' +
              '<span class="muted" style="font-size:13.5px">' + t.w + ' this week · ' + t.paid + ' from paying guests' + (a ? ' · ' + a : '') + '</span></article>';
          }).join('') +
          '<h2 style="font-size:19px;margin:18px 0 6px">Latest taps</h2>' +
          rows.slice(0, 30).map(function (x) { return '<div class="row-between" style="font-size:14px;border-bottom:1px solid #EEF2F7;padding:8px 0"><span><b>' + esc(x.title || x.experience) + '</b> <span class="muted">· ' + esc(x.area || '–') + ' · ' + esc(SRC[x.source] || x.source || '') + (x.booking_ref ? ' · ' + esc(x.booking_ref) : '') + '</span></span><span class="muted">' + esc(when(x.created_at)) + '</span></div>'; }).join('');
      });
    }
  };
})();
