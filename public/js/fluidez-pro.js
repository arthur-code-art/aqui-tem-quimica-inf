(function () {
  // 1. Cache instantaneo em sessionStorage para /api/extras-dados e /data/moleculas-3d.json
  var origFetch = window.fetch;
  if (typeof origFetch === 'function') {
    window.fetch = function (input, init) {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var method = (init && init.method ? String(init.method) : 'GET').toUpperCase();
      var cleanPath = url.replace(window.location.origin, '').split('?')[0];

      if (method === 'GET' && (cleanPath === '/api/extras-dados' || cleanPath === '/data/moleculas-3d.json')) {
        var sKey = 'atq_fast_v1_' + cleanPath;
        try {
          var raw = sessionStorage.getItem(sKey);
          if (raw) {
            var entry = JSON.parse(raw);
            if (entry && entry.d && (Date.now() - entry.t) < 600000) {
              if ((Date.now() - entry.t) > 120000) {
                origFetch.call(window, input, init)
                  .then(function (r) { return r && r.ok ? r.text() : null; })
                  .then(function (txt) {
                    if (txt && (txt.trim()[0] === '[' || txt.trim()[0] === '{')) {
                      try { sessionStorage.setItem(sKey, JSON.stringify({ t: Date.now(), d: txt })); } catch (e) {}
                    }
                  }).catch(function () {});
              }
              return Promise.resolve(new Response(entry.d, {
                status: 200,
                headers: { 'Content-Type': 'application/json; charset=utf-8' }
              }));
            }
          }
        } catch (e) {}

        return origFetch.call(window, input, init).then(function (res) {
          if (res && res.ok) {
            res.clone().text().then(function (txt) {
              if (txt && (txt.trim()[0] === '[' || txt.trim()[0] === '{')) {
                try { sessionStorage.setItem(sKey, JSON.stringify({ t: Date.now(), d: txt })); } catch (e) {}
              }
            }).catch(function () {});
          }
          return res;
        });
      }
      return origFetch.call(window, input, init);
    };
  }

  // 2. Prefetch inteligente de paginas internas ao passar o mouse ou iniciar toque
  var prefetched = new Set();
  var saveData = navigator.connection && navigator.connection.saveData;

  function podePrefetch(a) {
    if (saveData || !a || !a.href) return null;
    if (a.target && a.target !== '_self') return null;
    if (a.hasAttribute('download')) return null;
    try {
      var u = new URL(a.href, window.location.origin);
      if (u.origin !== window.location.origin) return null;
      if (u.pathname === window.location.pathname && u.search === window.location.search) return null;
      if (/\.(png|jpg|jpeg|webp|pdf|zip|json|svg)$/i.test(u.pathname)) return null;
      return u.pathname + u.search;
    } catch (e) { return null; }
  }

  function dispararPrefetch(href) {
    if (!href || prefetched.has(href)) return;
    prefetched.add(href);
    var lk = document.createElement('link');
    lk.rel = 'prefetch';
    lk.as = 'document';
    lk.href = href;
    document.head.appendChild(lk);
  }

  function aoInteragirLink(ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    var href = podePrefetch(a);
    if (href) dispararPrefetch(href);
  }

  document.addEventListener('pointerenter', aoInteragirLink, true);
  document.addEventListener('touchstart', aoInteragirLink, { capture: true, passive: true });

  // 3. Barra discreta de progresso no topo durante a troca de pagina
  function mostrarBarraNavegacao() {
    var bar = document.getElementById('atq-nav-progress');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'atq-nav-progress';
      document.body.appendChild(bar);
    }
    bar.classList.remove('done');
    bar.classList.add('active');
  }

  document.addEventListener('click', function (ev) {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    var href = podePrefetch(a);
    if (href) mostrarBarraNavegacao();
  });

  window.addEventListener('pageshow', function () {
    var bar = document.getElementById('atq-nav-progress');
    if (bar) {
      bar.classList.remove('active');
      bar.classList.add('done');
    }
  });

  // 4. Aquecer cache em segundo plano apos a pagina principal ficar ociosa
  window.addEventListener('load', function () {
    if (saveData) return;
    var agendar = window.requestIdleCallback || function (fn) { setTimeout(fn, 1400); };
    agendar(function () {
      var rotas = ['/plaquinhas', '/mapa', '/classes', '/laboratorio', '/tabela'];
      rotas.forEach(function (r) {
        if (r !== window.location.pathname) dispararPrefetch(r);
      });
    });
  });
})();