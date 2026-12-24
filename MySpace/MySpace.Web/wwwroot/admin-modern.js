/* MySpace modern workspace: presentation + motion only. Reads saved records, never writes them. */
(function () {
  'use strict';
  var body = document.body;
  if (!body || !body.classList.contains('msm')) return;
  var D = window.MySpaceData;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var file = (location.pathname.split('/').pop() || '').toLowerCase();
  var pro = body.classList.contains('msm-pro');
  if (pro && !D?.isProfessional()) { body.classList.remove('msm', 'msm-pro'); return; }
  if (file === 'admin-dashboard.html') body.classList.add('msm-dash');
  if (!pro && file !== 'admin-login.html') {
    var cardStyle = document.createElement('link');
    cardStyle.rel = 'stylesheet';
    cardStyle.href = '/admin-cards.css?v=walnut-restored';
    document.head.append(cardStyle);
  }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (v) { return String(v == null ? '' : v).trim().toLowerCase().replace(/_/g, ' '); };
  var list = function (key) { try { var r = D && D.read(key, []); return Array.isArray(r) ? r.filter(function (x) { return x && typeof x === 'object'; }) : []; } catch (e) { return []; } };
  var svg = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };

  var I = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-4M17 3.1a4 4 0 0 1 0 7.8"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    cal: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/>',
    sofa: '<path d="M4 11V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3"/><path d="M2 13a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5H2zM6 18v2M18 18v2"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/>',
    help: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="m5.6 5.6 3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    bars: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-5.4A8 8 0 1 1 21 12z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    home: '<path d="M3 10l9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
    arrow: '<path d="M5 19 19 5M5 5h14v14"/>'
  };
  var ICON_BY_HREF = {
    'admin-dashboard.html': 'grid', 'admin-users.html': 'users', 'admin-designers.html': 'pen', 'admin-providers.html': 'tool',
    'admin-projects.html': 'folder', 'admin-bookings.html': 'cal', 'admin-reuse.html': 'sofa', 'admin-reviews.html': 'star',
    'admin-complaints.html': 'help', 'admin-content.html': 'doc', 'admin-notifications.html': 'bell', 'admin-reports.html': 'bars',
    'admin-subscriptions.html': 'card', 'admin-settings.html': 'sliders',
    'professional-dashboard.html': 'grid', 'professional-profile.html': 'user', 'professional-dashboard.html#requests': 'inbox',
    'myprojects.html': 'folder', 'chat.html': 'chat', 'provider-tools.html': 'tool', 'subscription-account.html': 'card', 'setting.html': 'sliders'
  };

  /* ---------- counts from saved records ---------- */
  function counts() {
    var profiles = list('myspace_professional_profiles'), requests = list('myspace_service_requests');
    var pend = function (p) { return norm(p.status) === 'pending review'; };
    var design = profiles.filter(function (p) { return p.role === 'Interior Designer'; });
    var prov = profiles.filter(function (p) { return p.role !== 'Interior Designer'; });
    var open = function (r) { return ['open', 'in review', 'pending', 'new'].indexOf(norm(r.status)) > -1; };
    return {
      profiles: profiles,
      pendingTotal: profiles.filter(pend).length,
      'admin-designers.html': design.filter(pend).length,
      'admin-providers.html': prov.filter(pend).length,
      'admin-bookings.html': requests.filter(function (r) { return norm(r.status) === 'pending'; }).length,
      'admin-complaints.html': list('myspace_complaints').filter(open).length,
      'admin-notifications.html': list('myspace_notifications').filter(function (n) { return !n.read; }).length,
      'admin-reuse.html': list('mySpaceFurniturePosts').filter(function (f) { return ['pending', 'pending review', 'in review'].indexOf(norm(f.status)) > -1; }).length
    };
  }

  /* ---------- professional pages: build the same shell around the page ---------- */
  function buildProShell() {
    if ($('.admin-shell')) return;
    var oldHeader = $('body > header.topbar') || $('header.topbar');
    var page = $('main.ms-page') || $('main');
    if (!page) return;
    var links = $$('.main-nav a', oldHeader || document).map(function (a) { return { href: a.getAttribute('href'), label: a.textContent.trim() }; });
    var groups = [
      ['Workspace', ['professional-dashboard.html', 'professional-dashboard.html#requests', 'myprojects.html']],
      ['Work', ['chat.html', 'provider-tools.html']],
      ['Account', ['professional-profile.html', 'subscription-account.html', 'setting.html']]
    ];
    var used = {};
    var nav = groups.map(function (g) {
      var items = g[1].map(function (h) { return links.filter(function (l) { return l.href === h; })[0]; }).filter(Boolean);
      items.forEach(function (i) { used[i.href] = 1; });
      return items.length ? '<p class="nav-group-label">' + g[0] + '</p>' + items.map(function (l) { return linkHtml(l.href, l.label); }).join('') : '';
    }).join('');
    var rest = links.filter(function (l) { return !used[l.href]; });
    if (rest.length) nav += '<p class="nav-group-label">More</p>' + rest.map(function (l) { return linkHtml(l.href, l.label); }).join('');
    var user = D && D.read ? D.read('myspace_current_user', null) : null;
    var name = (user && user.name) || 'Account';
    var shell = document.createElement('div');
    shell.className = 'admin-shell';
    shell.innerHTML = '<aside class="sidebar"><a class="brand" href="professional-dashboard.html"><strong>MySpace</strong><span>Professional workspace</span></a><nav class="side-nav" aria-label="Professional navigation">' + nav + '</nav><div class="side-bottom"><span>' + esc(name) + '</span><p><button class="row-actions" id="msmLogout" type="button">Logout</button></p></div></aside>' +
      '<header class="admin-utility" aria-label="Workspace toolbar"><span class="utility-location">' + svg(I.home) + '<span>Workspace &nbsp;/&nbsp; <b>' + esc(titleFor()) + '</b></span></span><a class="utility-icon" id="msmUpdates" href="#" aria-label="Updates">' + svg(I.bell) + '</a><a class="utility-account" href="setting.html"><span class="utility-monogram">' + esc(name.slice(0, 2).toUpperCase()) + '</span><span>' + esc(name) + '<small>Professional</small></span></a></header>';
    var main = document.createElement('main');
    main.className = 'main';
    while (page.firstChild) main.appendChild(page.firstChild);
    if (page.getAttribute('id')) main.id = page.getAttribute('id');
    shell.appendChild(main);
    if (oldHeader) oldHeader.classList.add('msm-pro-hide');
    page.classList.add('msm-pro-hide');
    page.parentNode.insertBefore(shell, page);
    $$('.workspace-journey,.navigation-toggle,.global-back-button').forEach(function (n) { n.classList.add('msm-pro-hide'); });
    var out = $('#workspaceLogout') || $('#logoutButton');
    $('#msmLogout').addEventListener('click', function () { if (out) out.click(); else D.signOut(); });
    var upd = $('.notification-shortcut');
    $('#msmUpdates').addEventListener('click', function (e) { e.preventDefault(); if (upd) upd.click(); else location.href = 'professional-dashboard.html'; });
    if (upd) { var m = /\((\d+)\)/.exec(upd.textContent); if (m && +m[1]) $('#msmUpdates').insertAdjacentHTML('beforeend', '<span class="nav-badge">' + m[1] + '</span>'); }
  }
  function titleFor() { var h = $('main h1') || $('.ms-page h1'); return h ? h.textContent.trim().replace(/^Welcome back.*/, 'Dashboard') : 'Dashboard'; }
  function linkHtml(href, label) { var k = ICON_BY_HREF[href]; return '<a href="' + esc(href) + '">' + (k ? svg(I[k]) : '') + '<span>' + esc(label) + '</span></a>'; }

  /* ---------- sidebar: icons, badges, moving highlight, queue card ---------- */
  function compactIcon(path) {
    return svg(path).replace('<svg ', '<svg width="16" height="16" ');
  }
  function decorateSidebar() {
    var nav = $('.side-nav'); if (!nav) return;
    var c = counts();
    $$('a', nav).forEach(function (a) {
      var href = (a.getAttribute('href') || '').toLowerCase();
      if (!$('svg', a) && ICON_BY_HREF[href]) a.insertAdjacentHTML('afterbegin', svg(I[ICON_BY_HREF[href]]));
      if (!$('.nav-badge', a) && !pro && c[href]) a.insertAdjacentHTML('beforeend', '<span class="nav-badge">' + c[href] + '</span>');
      if (a.childNodes.length && !$('span:not(.nav-badge)', a)) { /* wrap bare text for icon spacing */ }
      var here = href.split('#')[0] === file && (href.indexOf('#') < 0 || location.hash === '#requests' || !location.hash);
      if (pro) { a.classList.toggle('active', href === 'professional-dashboard.html#requests' ? (file === 'professional-dashboard.html' && location.hash === '#requests') : (href.split('#')[0] === file && !(file === 'professional-dashboard.html' && location.hash === '#requests'))); if (a.classList.contains('active')) a.setAttribute('aria-current', 'page'); }
    });
    // moving highlight
    var pill = $('.msm-pill', nav);
    if (!pill) { pill = document.createElement('i'); pill.className = 'msm-pill'; nav.prepend(pill); }
    var active = $('a.active', nav);
    var place = function (el) { pill.style.transform = 'translateY(' + el.offsetTop + 'px)'; pill.style.height = el.offsetHeight + 'px'; };
    if (active) {
      var prev = null; try { prev = sessionStorage.getItem('msm_prev_nav'); } catch (e) {}
      var from = prev && $('a[href="' + prev + '"]', nav);
      if (from && from !== active && !reduce) { pill.style.transition = 'none'; place(from); void pill.offsetWidth; pill.style.transition = ''; requestAnimationFrame(function () { place(active); }); }
      else { pill.style.transition = 'none'; place(active); void pill.offsetWidth; pill.style.transition = ''; }
      try { sessionStorage.setItem('msm_prev_nav', active.getAttribute('href')); } catch (e) {}
      active.scrollIntoView && active.scrollIntoView({ block: 'nearest' });
    } else pill.style.display = 'none';
    window.addEventListener('resize', function () { var a = $('a.active', nav); if (a) { pill.style.transition = 'none'; place(a); } });

    // queue card
    if (!pro && file !== 'admin-dashboard.html' && !$('.msm-queue')) {
      var total = c.profiles.length, n = c.pendingTotal;
      var target = c['admin-designers.html'] >= c['admin-providers.html'] ? 'admin-designers.html' : 'admin-providers.html';
      var card = document.createElement('a');
      card.className = 'msm-queue msm-review-card';
      card.href = target;
      if (n) card.classList.add('has-pending');
      var status = n ? '<strong>' + n + '</strong> ' + (n === 1 ? 'profile waiting' : 'profiles waiting') : 'No profiles waiting';
      card.innerHTML = '<span class="msm-review-heading">' + compactIcon(I.doc) + '<span>Profile reviews</span></span>' +
        '<span class="msm-review-count">' + (!n ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>' : '') + '<span>' + status + '</span></span>' +
        '<span class="msm-review-footer"><span>' + total + (total === 1 ? ' profile total' : ' profiles total') +
        '</span><span aria-hidden="true">' + compactIcon(I.arrow) + '</span></span>';
      var bottom = $('.side-bottom'); bottom ? bottom.before(card) : nav.after(card);
    }
    if (pro && !$('.msm-queue')) {
      var pc = $('#pendingCount'); var val = pc ? pc.textContent : '0';
      var card2 = document.createElement('a'); card2.className = 'msm-queue'; card2.href = 'professional-dashboard.html#requests';
      card2.innerHTML = '<b id="msmPending">' + esc(val) + '</b><span>requests waiting for you</span>';
      var b2 = $('.side-bottom'); b2 && b2.before(card2);
      if (pc) new MutationObserver(function () { var t = $('#msmPending'); if (t) t.textContent = pc.textContent; }).observe(pc, { childList: true, characterData: true, subtree: true });
    }
  }

  /* ---------- top bar: search, live pill, shortcut ---------- */
  function decorateUtility() {
    var bar = $('.admin-utility'); if (!bar || $('.msm-search', bar)) return;
    var loc = $('.utility-location', bar);
    var s = document.createElement('label'); s.className = 'msm-search';
    s.innerHTML = svg(I.search) + '<input type="search" placeholder="' + (pro ? 'Jump to a page…' : 'Search') + '" aria-label="Search workspace pages" autocomplete="off">' + (pro ? '<kbd>/</kbd>' : '');
    (loc || bar.firstChild) && loc.after(s);
    var input = $('input', s);
    var links = $$('.side-nav a');
    input.addEventListener('input', function () {
      var q = norm(input.value);
      var more = $('.walnut-admin-more');
      if (q && more) more.open = true;
      links.forEach(function (a) { a.style.display = !q || norm(a.textContent).indexOf(q) > -1 ? '' : 'none'; });
      $$('.nav-group-label').forEach(function (l) { var n = l.nextElementSibling, vis = false; while (n && !n.classList.contains('nav-group-label')) { if (n.tagName === 'A' && n.style.display !== 'none') vis = true; n = n.nextElementSibling; } l.style.display = vis ? '' : 'none'; });
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { var hit = links.filter(function (a) { return a.style.display !== 'none'; })[0]; if (hit && input.value) go(hit.href); }
      if (e.key === 'Escape') { input.value = ''; input.dispatchEvent(new Event('input')); input.blur(); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === '/' && !/input|textarea|select/i.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); var disclosure = input.closest('details'); if (disclosure) disclosure.open = true; input.focus(); } });
    var cur = $('.side-nav a.active span:not(.nav-badge)') || $('.side-nav a.active'); var crumb = $('.utility-location b', bar);
    if (crumb && cur && !pro) crumb.textContent = cur.textContent.trim();
    if (pro) {
      var live = document.createElement('span');
      live.className = 'msm-live';
      live.innerHTML = '<i></i>Workspace online';
      s.after(live);
      return;
    }

    var leading = document.createElement('div'), trailing = document.createElement('div');
    leading.className = 'admin-toolbar-leading';
    trailing.className = 'admin-toolbar-actions';
    var actions = $('.main > .topbar .admin-header-actions');
    if (actions) {
      trailing.append(...actions.children);
      actions.remove();
    }
    var settings = $('.utility-icon[aria-label="Settings"]', bar);
    if (settings) {
      settings.innerHTML = compactIcon('<path d="M10 2h4l.6 2.5 1.4.8 2.5-.7 2 3.4-1.9 1.8v1.7l1.9 1.8-2 3.4-2.5-.7-1.4.8L14 20h-4l-.6-2.2-1.4-.8-2.5.7-2-3.4 1.9-1.8V9.8L3.5 8l2-3.4 2.5.7 1.4-.8z"/><circle cx="12" cy="11" r="2.8"/>');
    }
    if (loc) leading.append(loc);
    for (const control of [...bar.children]) {
      if (control !== s) trailing.append(control);
    }
    bar.classList.add('admin-toolbar-centered');
    bar.append(leading, s, trailing);
  }

  /* ---------- page header ---------- */
  function decorateHeader() {
    if (pro || file !== 'admin-dashboard.html') return;
    var top = $('.main > .topbar'); if (!top) return;
    var h1 = $('h1', top), p = $('p:not(.eyebrow)', top);
    if (h1) h1.textContent = 'Admin Dashboard';
    if (p) p.textContent = 'Platform overview and operations';
    var acts = $('.admin-header-actions', top) || (function () { var d = document.createElement('div'); d.className = 'admin-header-actions'; top.appendChild(d); return d; })();
    if (!$('.is-dark', acts)) {
      acts.insertAdjacentHTML('afterbegin', '<a href="admin-reports.html">' + svg(I.bars) + 'Reports</a><a class="is-dark" href="admin-designers.html">' + svg(I.pen) + 'Review queue</a>');
    }
  }

  /* ---------- insights: tile columns, queue card, status chips, count-up ---------- */
  function countUp(el) {
    if (reduce || el.dataset.msmCounted) return; el.dataset.msmCounted = '1';
    var txt = el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild.nodeValue : null; if (txt == null) return;
    var m = /^(\D*)(\d[\d,]*)(.*)$/.exec(txt.trim()); if (!m) return;
    var end = parseInt(m[2].replace(/,/g, ''), 10); if (!end) return;
    var t0 = performance.now(), dur = 800;
    (function step(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = Math.round(end * e); el.firstChild.nodeValue = m[1] + (m[2].indexOf(',') > -1 ? v.toLocaleString('en-US') : v) + m[3]; if (k < 1) requestAnimationFrame(step); })(t0);
  }
  function enhanceInsights() {
    var host = $('.ms-insights'); if (!host) return;
    $$('.volume-column:not(.walnut-status-column)', host).forEach(function (col, ci) {
      if ($('.msm-tiles', col)) return;
      var v = parseInt(($('strong', col) || {}).textContent, 10) || 0;
      var all = $$('.volume-column strong', host).map(function (s) { return parseInt(s.textContent, 10) || 0; });
      var max = Math.max.apply(null, all.concat([1])), N = 12, filled = v ? Math.max(1, Math.round(v / max * N)) : 0;
      var t = ''; for (var i = 0; i < N; i++) t += '<i style="--i:' + i + ';--col:' + ci + '"' + (i < filled ? (i === 0 ? ' class="base"' : ' class="on"') : '') + '></i>';
      var track = $('.volume-track', col); if (track) track.insertAdjacentHTML('afterbegin', '<div class="msm-tiles" role="img" aria-label="' + v + ' records">' + t + '</div>');
    });
    var box = $('.insight-action', host);
    if (box && !box.dataset.msm) {
      box.dataset.msm = '1';
      var link = $('a', box), href = link ? link.getAttribute('href') : 'admin-designers.html';
      var c = counts(), pend = c.profiles.filter(function (p) { return norm(p.status) === 'pending review'; });
      var rows = pend.slice(0, 3).map(function (p) { var nm = p.name || p.fullName || p.businessName || p.email || 'Applicant'; return '<li><b>' + esc(String(nm).split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase()) + '</b>' + esc(nm) + '<em>' + esc(p.role || '') + '</em></li>'; }).join('');
      box.classList.add('msm-dashboard-review');
      box.innerHTML = '<div class="msm-review-intro"><span class="msm-review-symbol" aria-hidden="true">' +
        compactIcon(I.inbox) + '</span><h2>Review queue</h2></div>' +
        '<div class="msm-review-tally"><strong>' + pend.length + '</strong><span>' +
        (pend.length === 1 ? 'application waiting' : 'applications waiting') + '</span></div>' +
        '<p class="msm-review-total">' + c.profiles.length + (c.profiles.length === 1 ? ' professional profile total' : ' professional profiles total') + '</p>' +
        (rows ? '<ul class="msm-q-list">' + rows + '</ul>' : '') +
        '<a href="' + esc(href) + '">Open queue ' + compactIcon(I.arrow) + '</a>';
    }
    $$('.insight-kpi > strong, .insight-donut strong, .msm-q-num, .msm-queue b', document).forEach(countUp);
  }
  function chips() {
    $$('.table-wrap table, .billing-table-wrap table, table.ms-table').forEach(function (tb) {
      var heads = $$('thead th', tb).map(function (t) { return norm(t.textContent); });
      var idx = heads.indexOf('status'); if (idx < 0) return;
      $$('tbody tr', tb).forEach(function (tr) {
        var td = tr.children[idx]; if (!td || $('.msm-chip, .status, .ms-status, select, button, input', td)) return;
        var txt = td.textContent.trim(); if (!txt || txt === '—') return;
        var s = norm(txt), cls = '';
        if (/reject|declin|cancel|suspend|block|expired|failed|removed/.test(s)) cls = 'is-bad';
        else if (/inactive|archiv|unspecified|hidden|closed/.test(s)) cls = 'is-mute';
        else if (/pending|review|open|draft|unread|new|waiting|scheduled|hold/.test(s)) cls = 'is-wait';
        else if (/\b(active|approved|accepted|completed|published|resolved|paid|read|visible|verified)\b/.test(s)) cls = 'is-good';
        else if (/in progress|underway/.test(s)) cls = 'is-progress';
        if (s === 'active' || s === 'active demo') cls += ' is-active-plain';
        td.innerHTML = '<span class="msm-chip ' + cls + '">' + esc(txt) + '</span>';
      });
    });
  }

  /* ---------- page leave transition ---------- */
  function go(url) { body.classList.add('msm-leaving'); setTimeout(function () { location.href = url; }, reduce ? 0 : 170); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button || a.target || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin && location.protocol !== 'file:') return;
    if (u.href.split('#')[0] === location.href.split('#')[0] || !/\.html?$/i.test(u.pathname)) return;
    if (!a.closest('.side-nav, .admin-utility, .admin-header-actions, .msm-queue, .quick-actions, .insight-kpi, .insight-chart, .insight-action')) return;
    e.preventDefault(); go(a.href);
  });
  window.addEventListener('pageshow', function () { body.classList.remove('msm-leaving'); });

  /* ---------- run ---------- */
  function run() {
    // Professional accounts use the shared workspace sidebar mounted by ice-room.js.
    if (pro && D?.isProfessional()) {
      body.classList.add('msm-ready');
      return;
    }
    if (pro) buildProShell();
    if (!$('.admin-shell')) { body.classList.add('msm-ready'); return; }
    decorateSidebar(); decorateUtility(); decorateHeader(); enhanceInsights(); chips();
    if (pro && file === 'professional-dashboard.html') {
      var search = $('.msm-search'), main = $('.admin-shell > main');
      var toolbar = $('.admin-utility'), sidebar = $('.sidebar');
      if (toolbar && sidebar) sidebar.append(toolbar);
      if (main) {
        var profile = $('#profileBanner', main), metrics = $('.professional-metrics', main);
        if (profile && metrics) {
          var overviewRow = document.createElement('div');
          overviewRow.className = 'studio-professional-overview';
          metrics.before(overviewRow);
          overviewRow.append(profile, metrics);
        }
      }
      var subscription = main && $('.subscription-banner', main);
      if (subscription) main.append(subscription);
      var overview = $('.side-nav a[href="professional-dashboard.html"]');
      if (overview) overview.innerHTML = svg(I.home) + 'Dashboard';
      var requests = $('.side-nav a[href="professional-dashboard.html#requests"]');
      if (!requests && overview) overview.insertAdjacentHTML('afterend', linkHtml('professional-dashboard.html#requests', 'Requests'));
      var signOut = $('#msmLogout');
      if (signOut && toolbar) toolbar.append(signOut);
      if (search && main) {
        var lookup = document.createElement('details');
        lookup.className = 'professional-lookup';
        var summary = document.createElement('summary');
        summary.textContent = 'Find a workspace page';
        lookup.append(summary, search);
        main.append(lookup);
      }
    }
    $$('.metric-card > strong, .ms-grid > .ms-card > strong').forEach(countUp);
    requestAnimationFrame(function () { body.classList.add('msm-ready'); });
    var host = $('.ms-insights'); if (host) new MutationObserver(function () { enhanceInsights(); }).observe(host, { childList: true });
    var root = $('#adminPageContent, #billingRoot, .main'); var t;
    if (root) new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { chips(); enhanceInsights(); }, 80); }).observe(root, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 0); }, { once: true }); else setTimeout(run, 0);
})();









