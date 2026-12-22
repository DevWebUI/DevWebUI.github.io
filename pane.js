/* The sample pane on the home page. It copies how the DevWebUI app behaves (states, port
   conflicts, one entry per repeated error, the log drawer) with made-up projects. Nothing is
   started anywhere: every server here is a plain object, and it all lives in this page. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var pane = $('pane');
  if (!pane) return;
  var CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLORS = ['#818cf8', '#2fec78', '#f97522', '#009de7', '#e879b9', '#eab308'];

  var ICON = {
    chev: '<path d="m6 9 6 6 6-6"/>',
    play: '<path d="M7 4.5v15l12-7.5z"/>',
    stop: '<rect x="5.5" y="5.5" width="13" height="13" rx="1.5"/>',
    more: '<path d="M12 5.5v.01M12 12v.01M12 18.5v.01" stroke-width="3.2"/>',
    bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20.5a2.2 2.2 0 0 0 4 0"/>',
    add: '<path d="M4 6.5A1.5 1.5 0 0 1 5.500 5H9l2 2.500h7.500A1.500 1.500 0 0 1 20 9v8.500a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500zM12 10.500v5M9.500 13h5"/>',
    warn: '<path d="M12 4 2.500 20h19zM12 10.500v4M12 17.300v.01"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>'
  };
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'on') n.addEventListener('click', attrs[k]);
      else if (attrs[k] !== null) n.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    if (tag === 'button') n.type = 'button';
    return n;
  }
  function icon(name) {
    var t = document.createElement('template');
    t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[name] + '</svg>';
    return t.content.firstChild;
  }
  function btn(cls, name, label, on) {
    return el('button', { 'class': cls, 'aria-label': label, title: label, on: on }, [icon(name)]);
  }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function rnd(a, b) { return Math.round(a + Math.random() * (b - a)); }

  /* ---------- the made-up projects ---------- */
  var REFUSED = 'Error: connect ECONNREFUSED 127.0.0.1:6379';
  var projects = [], procs = [], errors = [], job = 412;

  function addProject(def) {
    var p = { id: def.id, name: def.name, autostart: def.autostart !== false, open: def.open !== false, procs: [] };
    def.processes.forEach(function (d, i) {
      var q = {
        id: d.id, name: d.name, command: d.command, port: d.port || null, color: d.color || COLORS[(procs.length + i) % COLORS.length],
        mem0: d.mem || rnd(48, 96), boot: d.boot || ['ready in ' + rnd(180, 640) + ' ms'].concat(d.port ? ['listening on http://localhost:' + d.port] : []),
        chat: d.chat || function () { return 'GET / 200 in ' + rnd(2, 40) + ' ms'; },
        blocked: d.blocked || null, status: 'stopped', since: 0, cpu: 0, mem: 0, log: [], next: 0, project: p, timer: 0
      };
      p.procs.push(q);
    });
    projects.push(p);
    procs = procs.concat(p.procs);
    return p;
  }

  addProject({
    id: 'store', name: 'Storefront', processes: [
      { id: 'api', name: 'API server', command: 'bun run api', port: 5001, color: '#818cf8', mem: 74,
        chat: function () { return pick(['GET /products 200 in ', 'GET /cart/81 200 in ', 'POST /cart 201 in ', 'GET /health 200 in ']) + rnd(2, 38) + ' ms'; } },
      { id: 'web', name: 'Vite dev', command: 'vite --port 5173', port: 5173, color: '#2fec78', mem: 118,
        boot: ['VITE ready in 312 ms', 'Local: http://localhost:5173/'],
        chat: function () {
          return Math.random() < 0.5 ? '[vite] hmr update /src/' + pick(['Cart.vue', 'pages/Home.vue', 'ProductCard.vue', 'styles.css'])
            : pick(['GET / 200 in ', 'GET /src/main.ts 200 in ', 'GET /cart 200 in ', 'GET /products/81 200 in ']) + rnd(2, 24) + ' ms';
        } },
      { id: 'queue', name: 'Worker', command: 'bun run worker', color: '#f97522', mem: 61, boot: ['worker up, waiting for jobs'],
        chat: function () {
          if (find('redis').status !== 'running') return { err: REFUSED };
          job += 1;
          return 'job ' + job + ' done in ' + rnd(20, 240) + ' ms';
        } },
      { id: 'redis', name: 'Redis', command: 'redis-server --port 6379', port: 6379, color: '#009de7', mem: 12,
        boot: ['Ready to accept connections tcp'],
        chat: function () { return 'DB 0: ' + rnd(38, 52) + ' keys, 1 client connected'; } }
    ]
  });
  addProject({
    id: 'docs', name: 'Docs site', autostart: false, processes: [
      { id: 'docs', name: 'Astro docs', command: 'astro dev --port 4321', port: 4321, color: '#e879b9', mem: 96,
        boot: ['astro ready in 428 ms', 'Local http://localhost:4321/'],
        chat: function () { return pick(['GET /guides/setup 200 in ', 'GET /reference 200 in ', 'GET / 200 in ']) + rnd(3, 30) + ' ms'; } }
    ]
  });
  function find(id) { return procs.filter(function (p) { return p.id === id; })[0]; }

  /* ---------- what a server does ---------- */
  function lineText(line) { return line.n > 1 ? line.t + '  \u00d7' + line.n : line.t; }
  function write(p, text, err) {
    var last = p.log[p.log.length - 1], again = !!err && !!last && last.t === text;
    if (again) last.n += 1;
    else p.log.push({ t: text, n: 1, e: err ? 'e' : text.charAt(0) === '$' ? 'c' : '' });
    if (p.log.length > 90) p.log.shift();
    if (err) {
      var hit = errors.filter(function (e) { return e.p === p && e.t === text; })[0];
      if (hit) { hit.n += 1; hit.at = Date.now(); hit.fixed = false; } else errors.unshift({ p: p, t: text, n: 1, at: Date.now(), src: 'Stderr' });
    }
    if (ui.mode !== 'log' || ui.sel !== p) return;
    if (again && logBox && logBox.lastChild) logBox.lastChild.textContent = lineText(last);
    else appendLog(p.log[p.log.length - 1]);
  }
  function set(p, status) { p.status = status; draw(); }
  function after(p, ms, fn) { clearTimeout(p.timer); p.timer = setTimeout(fn, CALM ? 0 : ms); }

  function start(p) {
    if (p.status === 'running' || p.status === 'starting') return;
    errors = errors.filter(function (e) { return e.p !== p; });
    write(p, '$ ' + p.command);
    set(p, 'starting');
    after(p, 850, function () {
      if (p.blocked) {
        write(p, 'Error: listen EADDRINUSE: address already in use :::' + p.port, true);
        errors.unshift({ p: p, t: 'Process exited with code 1', n: 1, at: Date.now(), src: 'Crash' });
        set(p, 'crashed');
        return;
      }
      p.since = Date.now(); p.cpu = rnd(4, 14); p.mem = p.mem0; p.next = Date.now() + 1200;
      p.boot.forEach(function (l) { write(p, l); });
      set(p, 'running');
      if (p.id === 'redis') recovered();
    });
  }
  function stop(p, then) {
    if (p.status === 'stopped' || p.status === 'crashed') { if (then) then(); return; }
    if (p.status === 'stopping' && !then) return;
    set(p, 'stopping');
    after(p, 550, function () {
      write(p, 'shutting down');
      p.cpu = p.mem = 0;
      set(p, 'stopped');
      if (then) then();
    });
  }
  /* ---------- one error on request, and its one-press fix ---------- */
  function recovered() {
    var hit = errors.filter(function (e) { return e.t === REFUSED && !e.fixed; });
    if (!hit.length) return;
    hit.forEach(function (e) { e.fixed = true; });
    if (find('queue').status === 'running') write(find('queue'), 'connected to redis on 6379');
    ui.sig = '';
    draw();
  }
  function breakRedis() {
    var redis = find('redis'), queue = find('queue');
    if (queue.status !== 'running') { queue.status = 'running'; queue.since = Date.now(); queue.cpu = 2; queue.mem = queue.mem0; }
    clearTimeout(redis.timer);
    redis.cpu = redis.mem = 0; redis.status = 'stopped';
    write(redis, 'Redis was stopped');
    queue.next = Date.now() + 1000;
    for (var i = 0; i < 12; i++) write(queue, REFUSED, true);
    showErrors(queue);
  }
  function open_() { return errors.filter(function (e) { return !e.fixed; }); }
  function restart(p) { stop(p, function () { start(p); }); }
  function active(list) { return list.filter(function (p) { return p.status === 'running'; }).length; }

  /* ---------- the window ---------- */
  var ui = { mode: 'log', sel: find('web'), errOf: null, cards: false, q: '', filter: '' };
  var liveN = el('span'), live = el('div', { 'class': 'p-live' }, [el('i'), el('b', { text: 'Live' }), el('span', {}, [liveN, el('span', { 'class': 'a', text: ' active' })])]);
  var bellN = el('span', { 'class': 'bell-n' });
  var bell = btn('ib', 'bell', 'Notifications', function () { showErrors(null); });
  bell.appendChild(bellN);
  var search = el('input', { 'class': 'p-search', type: 'search', placeholder: 'Search projects and processes', 'aria-label': 'Search projects and processes' });
  search.addEventListener('input', function () { ui.q = search.value.trim().toLowerCase(); build(); });
  var moreB = btn('ib', 'more', 'More', function () {
    menu(moreB, [
      [ui.cards ? 'View: Table' : 'View: Cards', function () { ui.cards = !ui.cards; build(); }],
      ['Start all', startAll], ['Stop all', askStopAll]
    ]);
  });
  var list = el('div', { 'class': 'p-list', tabindex: '-1' }), drawer = el('div', { 'class': 'drawer' });
  pane.textContent = '';
  pane.appendChild(el('div', { 'class': 'p-top' }, [
    el('span', { 'class': 'p-logo', text: 'DevWebUI' }), live, search,
    btn('ib add', 'add', 'Add project', function () { $('how').scrollIntoView(); $('src').focus({ preventScroll: true }); }), bell, moreB
  ]));
  pane.appendChild(el('div', { 'class': 'p-body' }, [list, drawer]));

  function startAll() { procs.forEach(start); }
  function askStopAll() { ask('Stop all running processes?', 'Every server in every project stops.', 'Stop all', stopAll); }
  function stopAll() { procs.forEach(function (p) { stop(p); }); }

  function build() {
    list.textContent = '';
    list.classList.toggle('cards', ui.cards);
    var any = false;
    projects.forEach(function (pr) {
      var show = pr.procs.filter(function (p) { return !ui.q || (p.name + ' ' + p.command + ' ' + pr.name).toLowerCase().indexOf(ui.q) >= 0; });
      if (!show.length) return;
      any = true;
      pr.n = el('span', { 'class': 'count' });
      var fold = el('button', { 'class': 'fold', 'aria-expanded': pr.open, on: function () { pr.open = !pr.open; fold.setAttribute('aria-expanded', pr.open); rows.hidden = !pr.open; } },
        [icon('chev'), el('span', { 'class': 'nm', text: pr.name }), pr.n]);
      var sw = el('button', { 'class': 'sw', role: 'switch', 'aria-checked': pr.autostart, 'aria-label': 'Autostart ' + pr.name, title: 'Autostart on next load. It never starts or stops a server now.',
        on: function () { pr.autostart = !pr.autostart; sw.setAttribute('aria-checked', pr.autostart); } });
      var rows = el('div', { 'class': 'rows' }, [el('div', { 'class': 'row head', 'aria-hidden': 'true' }, [
        el('span', { text: 'Process' }), el('span', { text: 'Status' }), el('span', { 'class': 'num port', text: 'Port' }), el('span', { 'class': 'num up', text: 'Uptime' }),
        el('span', { 'class': 'num cpu', text: 'CPU' }), el('span', { 'class': 'num mem', text: 'Mem' }), el('span', { 'class': 'num', text: 'Actions' })])]);
      rows.hidden = !pr.open;
      show.forEach(function (p) { rows.appendChild(row(p)); });
      list.appendChild(el('div', { 'class': 'proj' }, [el('div', { 'class': 'proj-h' }, [fold, sw,
        btn('ib go', 'play', 'Start all in ' + pr.name, function () { pr.procs.forEach(start); }),
        btn('ib', 'stop', 'Stop all in ' + pr.name, function () { pr.procs.forEach(function (p) { stop(p); }); })]), rows]));
    });
    if (!any) list.appendChild(el('div', { 'class': 'none', text: 'No process matches your search.' }));
    draw();
  }

  function row(p) {
    var u = p.ui = {};
    u.who = el('button', { 'class': 'who', style: '--c:' + p.color, title: p.command, 'aria-label': p.name + ', show log', on: function (e) { e.stopPropagation(); showLog(p); } }, [el('i'), el('span', { text: p.name })]);
    u.errN = el('span');
    u.err = el('button', { 'class': 'err', on: function (e) { e.stopPropagation(); showErrors(p); } }, [icon('warn'), u.errN]);
    u.st = el('span', { 'class': 'st' });
    u.port = el('span', { 'class': 'num port', 'data-l': 'port', text: p.port || '\u2013' });
    u.up = el('span', { 'class': 'num up', 'data-l': 'uptime' });
    u.cpu = el('span', { 'class': 'num cpu', 'data-l': 'cpu' });
    u.mem = el('span', { 'class': 'num mem', 'data-l': 'mem' });
    u.go = btn('ib go', 'play', 'Start ' + p.name, function (e) {
      e.stopPropagation();
      if (p.status === 'stopping') return;
      showLog(p);
      if (p.status === 'running' || p.status === 'starting') stop(p); else start(p);
    });
    var more = btn('ib', 'more', 'More for ' + p.name, function (e) {
      e.stopPropagation();
      menu(more, [['Restart', function () { showLog(p); restart(p); }], ['Logs', function () { showLog(p); }]]);
    });
    u.root = el('div', { 'class': 'row', on: function () { showLog(p); } }, [
      el('div', { 'class': 'who-w' }, [u.who, u.err]), u.st, u.port, u.up, u.cpu, u.mem, el('div', { 'class': 'acts' }, [u.go, more])]);
    u.busy = el('div', { 'class': 'busy-port' }, [el('span', { text: 'Port ' + p.port + ' already in use' }),
      el('button', { text: 'Free it', on: function (e) { e.stopPropagation(); askFree(p); } })]);
    u.root.appendChild(u.busy);
    return u.root;
  }

  function uptime(p) {
    var s = Math.floor((Date.now() - p.since) / 1000);
    return s < 60 ? s + 's' : s < 3600 ? Math.floor(s / 60) + 'm ' + (s % 60) + 's' : Math.floor(s / 3600) + 'h ' + Math.floor(s % 3600 / 60) + 'm';
  }
  function put(n, t) { if (n.textContent !== t) n.textContent = t; }
  function draw() {
    var n = active(procs);
    put(liveN, '\u00b7 ' + n + ' of ' + procs.length);
    live.classList.toggle('off', !n);
    var bad = open_().length;
    bellN.hidden = !bad;
    put(bellN, bad > 9 ? '9+' : String(bad));
    projects.forEach(function (pr) {
      if (!pr.n) return;
      var a = active(pr.procs);
      put(pr.n, a + '/' + pr.procs.length);
      pr.n.classList.toggle('on', a > 0);
    });
    procs.forEach(function (p) {
      var u = p.ui;
      if (!u || !u.root.isConnected) return;
      var on = p.status === 'running', mine = open_().filter(function (e) { return e.p === p; }).length;
      u.root.classList.toggle('dim', !on);
      u.root.classList.toggle('sel', ui.mode === 'log' && ui.sel === p);
      put(u.st, p.status.charAt(0).toUpperCase() + p.status.slice(1));
      u.st.className = 'st ' + p.status;
      put(u.up, on ? uptime(p) : '\u2013');
      put(u.cpu, on ? p.cpu + '%' : '\u2013');
      put(u.mem, on ? p.mem + ' MB' : '\u2013');
      u.err.hidden = !mine;
      put(u.errN, String(mine));
      u.err.setAttribute('aria-label', mine + (mine === 1 ? ' error for ' : ' errors for ') + p.name);
      u.busy.hidden = !p.blocked;
      var halt = on || p.status === 'starting';
      if (u.halt !== halt) {
        u.halt = halt;
        u.go.className = 'ib ' + (halt ? 'halt' : 'go');
        u.go.replaceChild(icon(halt ? 'stop' : 'play'), u.go.firstChild);
        var label = (halt ? 'Stop ' : 'Start ') + p.name;
        u.go.setAttribute('aria-label', label);
        u.go.title = label;
      }
      u.go.setAttribute('aria-disabled', p.status === 'stopping');
    });
    if (ui.mode === 'errors') drawErrors();
  }

  /* ---------- drawer: a log, or the errors ---------- */
  var logBox = null;
  function appendLog(line) {
    if (!logBox || (ui.filter && line.t.toLowerCase().indexOf(ui.filter) < 0)) return;
    var stick = logBox.scrollHeight - logBox.scrollTop - logBox.clientHeight < 40;
    var none = logBox.querySelector('.none');
    if (none) none.remove();
    logBox.appendChild(el('div', { 'class': line.e, text: lineText(line) }));
    if (logBox.childNodes.length > 90) logBox.removeChild(logBox.firstChild);
    if (stick) logBox.scrollTop = logBox.scrollHeight;
  }
  function fillLog() {
    logBox.textContent = '';
    ui.sel.log.forEach(appendLog);
    if (!logBox.childNodes.length) logBox.appendChild(el('div', { 'class': 'none', text: ui.sel.log.length ? 'No lines match your filter.' : 'No output yet.' }));
    logBox.scrollTop = logBox.scrollHeight;
  }
  function showLog(p) {
    if (ui.mode === 'log' && ui.sel === p && logBox) return;
    ui.mode = 'log'; ui.sel = p; ui.filter = '';
    var f = el('input', { 'class': 'd-f', type: 'search', placeholder: 'Filter lines', 'aria-label': 'Filter log lines' });
    f.addEventListener('input', function () { ui.filter = f.value.trim().toLowerCase(); fillLog(); });
    logBox = el('div', { 'class': 'log', tabindex: '0', role: 'log', 'aria-label': p.name + ' log', 'aria-live': 'off' });
    drawer.textContent = '';
    drawer.appendChild(el('div', { 'class': 'd-h' }, [el('div', {}, [el('b', { text: p.name }), el('code', { text: p.command })])]));
    drawer.appendChild(f);
    drawer.appendChild(logBox);
    fillLog();
    draw();
  }
  function showErrors(p) { ui.mode = 'errors'; ui.errOf = p; ui.sig = ''; logBox = null; draw(); }
  function drawErrors() {
    var mine = errors.filter(function (e) { return !ui.errOf || e.p === ui.errOf; });
    var sig = mine.map(function (e) { return e.p.id + e.t + !!e.fixed + (find('redis').status === 'running'); }).join('|') || 'none';
    if (sig !== ui.sig) {
      ui.sig = sig;
      var box = el('div', { 'class': 'errs' });
      mine.forEach(function (e) {
        e.nEl = el('span', { 'class': 'x' });
        e.atEl = el('span');
        var fix = null;
        if (e.fixed) fix = el('p', { 'class': 'ok', text: 'Fixed. Redis is running and the worker reconnected.' });
        else if (e.t === REFUSED && find('redis').status !== 'running') fix = el('button', { 'class': 'fix', text: 'Start Redis', on: function () { start(find('redis')); } });
        box.appendChild(el('div', { 'class': 'ecard' + (e.fixed ? ' done' : '') }, [el('div', {}, [el('b', { text: e.p.name }), el('span', { text: e.src }), e.nEl, e.atEl]), el('pre', { text: e.t }), fix]));
      });
      if (!mine.length) box.appendChild(el('div', { 'class': 'none', text: 'No errors recorded.' }));
      drawer.textContent = '';
      drawer.appendChild(el('div', { 'class': 'd-h' }, [el('div', {}, [el('b', { text: 'Errors' }), el('code', { text: ui.errOf ? ui.errOf.name : 'All projects' })]),
        mine.length ? el('button', { 'class': 'ib', style: 'width:auto;padding:0 10px', text: 'Clear', on: function () { errors = errors.filter(function (e) { return mine.indexOf(e) < 0; }); draw(); } }) : null,
        btn('ib', 'x', 'Close errors', function () { ui.mode = ''; showLog(ui.sel); })]));
      drawer.appendChild(box);
    }
    mine.forEach(function (e) {
      put(e.nEl, '\u00d7' + e.n);
      put(e.atEl, Math.floor((Date.now() - e.at) / 1000) + 's ago');
    });
  }

  /* ---------- menu and questions ---------- */
  var openMenu = null;
  function closeMenu(back) {
    if (!openMenu) return;
    openMenu.n.remove();
    if (back) openMenu.from.focus();
    openMenu = null;
  }
  function menu(from, items) {
    var same = openMenu && openMenu.from === from;
    closeMenu();
    if (same) return;
    var m = el('div', { 'class': 'menu' }, items.map(function (i) { return el('button', { text: i[0], on: function (e) { e.stopPropagation(); closeMenu(true); i[1](); } }); }));
    pane.appendChild(m);
    var a = from.getBoundingClientRect(), b = pane.getBoundingClientRect();
    m.style.right = Math.max(6, b.right - a.right) + 'px';
    m.style.top = Math.min(a.bottom - b.top + 2, b.height - m.offsetHeight - 6) + 'px';
    openMenu = { n: m, from: from };
    m.firstChild.focus({ preventScroll: true });
  }
  document.addEventListener('pointerdown', function (e) { if (openMenu && !openMenu.n.contains(e.target) && !openMenu.from.contains(e.target)) closeMenu(); });
  list.addEventListener('scroll', function () { closeMenu(); });

  var asking = null;
  function closeAsk() { if (asking) { asking.n.remove(); if (asking.from && asking.from.isConnected) asking.from.focus({ preventScroll: true }); asking = null; } }
  function ask(title, body, yes, fn) {
    closeAsk();
    var from = document.activeElement;
    var no = el('button', { text: 'Cancel', on: closeAsk });
    var go = el('button', { 'class': 'kill', text: yes, on: function () { closeAsk(); fn(); } });
    var n = el('div', { 'class': 'ask', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': title, on: function (e) { if (e.target === n) closeAsk(); } },
      [el('div', {}, [el('b', { text: title }), el('p', { text: body }), el('div', { 'class': 'yn' }, [no, go])])]);
    n.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === no ? go : no).focus(); }
    });
    pane.appendChild(n);
    asking = { n: n, from: from };
    no.focus({ preventScroll: true });
  }
  pane.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (asking) closeAsk(); else closeMenu(true); }
    if (openMenu && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      var kids = [].slice.call(openMenu.n.children), i = kids.indexOf(document.activeElement);
      kids[(i + (e.key === 'ArrowDown' ? 1 : -1) + kids.length) % kids.length].focus();
    }
  });
  function askFree(p) {
    ask('Port held by ' + p.blocked.name + ' (PID ' + p.blocked.pid + ')', 'These processes aren\u2019t managed by DevWebUI. Kill them to free port ' + p.port + '?', 'Kill anyway', function () { free(p); });
  }
  function free(p) { p.blocked = null; draw(); showLog(p); start(p); }

  /* ---------- the same pane, called by an agent ---------- */
  function flash(ps) {
    if (CALM) return;
    ps.forEach(function (p) { if (!p.ui) return; var r = p.ui.root; r.classList.remove('hit'); void r.offsetWidth; r.classList.add('hit'); });
  }
  var CALLS = {
    start_all: function () { startAll(); flash(procs); return 'every server told to start'; },
    stop_all: function () { stopAll(); flash(procs); return 'every server told to stop'; },
    restart_process: function () { var p = ui.sel; showLog(p); restart(p); flash([p]); return p.name + ' restarting'; },
    list_errors: function () {
      showErrors(null);
      return open_().length ? open_().map(function (e) { return e.p.name + ' \u00d7' + e.n; }).join(', ') : 'no errors';
    },
    free_port: function () {
      var p = procs.filter(function (q) { return q.blocked; })[0];
      if (!p) return 'nothing is holding a port';
      var b = p.blocked; free(p); flash([p]);
      return 'port ' + p.port + ' freed, ' + b.name + ' (' + b.pid + ') ended';
    }
  };
  $('agent').hidden = false;
  document.querySelectorAll('[data-call]').forEach(function (b) {
    b.addEventListener('click', function () { closeAsk(); closeMenu(); $('said').textContent = b.dataset.call + ' \u2192 ' + CALLS[b.dataset.call](); });
  });

  /* ---------- the .devwebui file becomes a project ---------- */
  var src = $('src'), made = $('made'), load = $('load'), good = null;
  function read() {
    var d;
    try { d = JSON.parse(src.value); } catch (e) { return 'Not valid JSON yet'; }
    if (!d || !Array.isArray(d.processes) || !d.processes.length) return 'Needs a processes list';
    if (d.processes.length > 12) return 'Up to 12 in this sample';
    var ids = {}, bad = '';
    var ps = d.processes.map(function (p, i) {
      if (!p || !p.command) { bad = 'Every process needs a command'; return null; }
      var id = String(p.id || 'p' + i);
      if (ids[id]) bad = 'Two processes share an id';
      ids[id] = 1;
      return { id: 'mine-' + id, name: String(p.name || id).slice(0, 40), command: String(p.command).slice(0, 120), port: Number(p.port) || null, color: /^#[0-9a-f]{3,8}$/i.test(p.color) ? p.color : COLORS[i % COLORS.length] };
    });
    if (bad) return bad;
    return { id: 'mine', name: String(d.name || 'Untitled').slice(0, 40), processes: ps };
  }
  function preview() {
    var r = read();
    good = typeof r === 'string' ? null : r;
    $('srcState').textContent = good ? '' : r;
    load.disabled = !good;
    if (!good) return;
    made.textContent = '';
    made.appendChild(el('b', { text: good.name }));
    made.appendChild(el('ul', {}, good.processes.map(function (p) {
      return el('li', { style: '--c:' + p.color }, [el('i'), el('span', { text: p.name }), el('span', { text: p.port || '' }), el('code', { text: p.command })]);
    })));
  }
  src.addEventListener('input', preview);
  load.hidden = false;
  load.addEventListener('click', function () {
    if (!good) return;
    procs.forEach(function (p) { if (p.project.id === 'mine') clearTimeout(p.timer); });
    procs = procs.filter(function (p) { return p.project.id !== 'mine'; });
    errors = errors.filter(function (e) { return e.p.project.id !== 'mine'; });
    projects = projects.filter(function (p) { return p.id !== 'mine'; });
    var pr = addProject(good);
    projects.unshift(projects.pop());
    search.value = ui.q = '';
    build();
    showLog(pr.procs[0]);
    flash(pr.procs);
    list.scrollTop = 0;
    pane.scrollIntoView({ block: 'center' });
    list.focus({ preventScroll: true });
  });

  /* ---------- the clock ---------- */
  function tick(force) {
    var now = Date.now();
    procs.forEach(function (p) {
      if (p.status !== 'running') return;
      p.cpu = Math.max(0, Math.min(18, p.cpu + rnd(-3, 2)));
      p.mem = Math.max(8, p.mem + rnd(-1, 1));
      if (!force && now < p.next) return;
      p.next = now + (p.id === 'queue' && find('redis').status !== 'running' ? 1000 : rnd(1600, 4200));
      var line = p.chat();
      if (line.err) write(p, line.err, true); else write(p, line);
    });
    draw();
  }
  // Everything has been up for a while, and everything is fine.
  [['redis', 290], ['api', 286], ['web', 281], ['queue', 274], ['docs', 198]].forEach(function (s) {
    var p = find(s[0]);
    p.status = 'running'; p.since = Date.now() - s[1] * 1000; p.cpu = rnd(1, 4); p.mem = p.mem0; p.next = Date.now() + 900 + rnd(0, 900);
    write(p, '$ ' + p.command);
    p.boot.forEach(function (l) { write(p, l); });
    if (p.id !== 'web') for (var i = 0; i < 5; i++) write(p, p.chat());
  });
  ['GET / 200 in 18 ms', 'GET /src/main.ts 200 in 6 ms', '[vite] hmr update /src/Cart.vue', 'GET /cart 200 in 11 ms',
    '[vite] hmr update /src/styles.css', 'GET /products/81 200 in 9 ms', '[vite] hmr update /src/pages/Home.vue'].forEach(function (l) { write(find('web'), l); });
  build();
  showLog(ui.sel);
  $('breakIt').hidden = false;
  $('breakIt').addEventListener('click', function () {
    closeAsk(); closeMenu();
    breakRedis();
    pane.scrollIntoView({ block: 'nearest', behavior: CALM ? 'auto' : 'smooth' });
  });

  var seen = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(pane);
  // With reduced motion nothing runs by itself: the pane changes only when it is pressed.
  if (!CALM) setInterval(function () { if (seen && !document.hidden) tick(); }, 1000);
  else pane.addEventListener('click', function () { setTimeout(function () { tick(true); }, 30); });

  /* ---------- smaller scenes further down ---------- */
  if ('IntersectionObserver' in window) {
    var vis = new IntersectionObserver(function (l) { l.forEach(function (e) { e.target.classList.toggle('play', e.isIntersecting); }); }, { threshold: 0.3 });
    document.querySelectorAll('[data-play]').forEach(function (n) { vis.observe(n); });
  }
  var tp = $('tryPort'), tb = tp.querySelector('button'), step = 0;
  tb.hidden = false;
  tb.addEventListener('click', function () {
    step = (step + 1) % 3;
    tp.classList.toggle('ok', step === 2);
    tp.querySelector('span').textContent = ['Port 4321 already in use', 'Held by node (PID 18244)', 'Port 4321 is free'][step];
    tb.textContent = ['Free it', 'Kill anyway', 'Again'][step];
  });

  var hub = $('hub'), man = $('human'), bot = $('robot'), up = true;
  function flip(side) {
    up = !up;
    var st = hub.querySelector('.st');
    st.textContent = up ? 'Running' : 'Stopped';
    st.className = 'st ' + (up ? 'running' : 'stopped');
    man.textContent = (up ? 'Stop' : 'Start') + ' Vite dev';
    bot.textContent = up ? 'stop_process' : 'start_process';
    hub.querySelector('small').textContent = (side === 'l' ? 'you clicked' : 'the agent called') + ', both see it';
    hub.classList.toggle('l', side === 'l');
    hub.classList.toggle('rr', side === 'r');
  }
  man.hidden = bot.hidden = false;
  man.addEventListener('click', function () { flip('l'); });
  bot.addEventListener('click', function () { flip('r'); });

  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.setAttribute('aria-label', 'Copy ' + b.dataset.copy);
    b.addEventListener('click', function () {
      function done(ok) { b.textContent = ok ? 'Copied' : 'Copy failed'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); }
      if (!navigator.clipboard) return done(false);
      navigator.clipboard.writeText(b.dataset.copy).then(function () { done(true); }, function () { done(false); });
    });
  });

  /* ---------- light and dark, as the app has both ---------- */
  var root = document.documentElement, theme = $('theme');
  function label() { theme.textContent = root.dataset.theme === 'light' ? 'Dark' : 'Light'; theme.setAttribute('aria-label', 'Switch to ' + theme.textContent.toLowerCase() + ' theme'); }
  theme.hidden = false;
  label();
  theme.addEventListener('click', function () {
    if (root.dataset.theme === 'light') delete root.dataset.theme; else root.dataset.theme = 'light';
    try { localStorage.setItem('dw-theme', root.dataset.theme || 'dark'); } catch (e) { /* storage blocked: the choice lasts for this visit */ }
    label();
  });
})();
