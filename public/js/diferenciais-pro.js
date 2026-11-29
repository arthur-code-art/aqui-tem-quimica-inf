(function () {
  var INST_OFICIAL = '1º Ano de Informática · UFCIMG — Escola de Aplicação, Divinópolis (MG)';
  var KEY_VIS = 'atq_plaquinhas_visitadas_v1';
  var KEY_A11Y = 'atq_a11y_prefs_v1';
  var deferredPrompt = null;
  var vlibrasCarregado = false;

  // 1. Registrar PWA / Service Worker (funciona offline em corredores sem sinal)
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    var btnInst = document.getElementById('atq-a11y-install');
    if (btnInst) btnInst.style.display = 'flex';
  });

  function lerVisitadas() {
    try {
      var arr = JSON.parse(localStorage.getItem(KEY_VIS) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function lerA11y() {
    try { return JSON.parse(localStorage.getItem(KEY_A11Y) || '{}') || {}; }
    catch (e) { return {}; }
  }

  function salvarA11y(obj) {
    try { localStorage.setItem(KEY_A11Y, JSON.stringify(obj)); } catch (e) {}
  }

  function aplicarA11y() {
    var p = lerA11y();
    var scale = Number(p.fontScale) || 100;
    document.documentElement.style.fontSize = scale === 100 ? '' : (scale + '%');
    document.documentElement.classList.toggle('atq-dislexia', Boolean(p.dislexia));
  }

  function injetarEstilos() {
    if (document.getElementById('atq-dif-css')) return;
    var st = document.createElement('style');
    st.id = 'atq-dif-css';
    st.textContent =
      'html.atq-dislexia body, html.atq-dislexia p, html.atq-dislexia li, html.atq-dislexia dd { font-family: Verdana, Arial, sans-serif !important; letter-spacing: 0.045em !important; word-spacing: 0.14em !important; line-height: 1.72 !important; }' +
      '.atq-a11y-btn { display:inline-flex; align-items:center; justify-content:center; width:34px; height:34px; border-radius:999px; border:1px solid rgba(200,162,77,0.55); background:rgba(255,255,255,0.08); color:#f5d37a; font-size:15px; cursor:pointer; flex-shrink:0; }' +
      '[data-tema="claro"] .atq-a11y-btn { background:#ffffff !important; color:#8a6208 !important; border-color:#c89b3c !important; }' +
      '#atq-a11y-pop { position:fixed; top:58px; right:14px; z-index:10040; width:min(300px, calc(100vw - 24px)); padding:14px; border-radius:16px; background:linear-gradient(160deg,#150b29,#22123d); color:#f7f3ff; border:1.5px solid #f5d37a; box-shadow:0 18px 46px rgba(0,0,0,0.58); display:none; flex-direction:column; gap:10px; font-family:"Plus Jakarta Sans",system-ui,sans-serif; }' +
      '#atq-a11y-pop.aberto { display:flex; }' +
      '[data-tema="claro"] #atq-a11y-pop { background:#ffffff !important; color:#1f1a14 !important; border-color:#c89b3c !important; box-shadow:0 16px 40px rgba(138,98,8,0.22) !important; }' +
      '.atq-a11y-row { display:flex; gap:6px; align-items:center; justify-content:space-between; }' +
      '.atq-a11y-opt { width:100%; display:flex; align-items:center; justify-content:space-between; gap:8px; padding:9px 11px; border-radius:10px; border:1px solid rgba(200,162,77,0.38); background:rgba(255,255,255,0.06); color:inherit; font-size:12.5px; font-weight:700; cursor:pointer; text-align:left; }' +
      '[data-tema="claro"] .atq-a11y-opt { background:#faf3e3 !important; color:#1f1a14 !important; border-color:rgba(184,134,11,0.36) !important; }' +
      '.atq-a11y-opt.on { background:linear-gradient(135deg,#6d4aa3,#9333ea) !important; color:#fff !important; border-color:#f5d37a !important; }' +
      '[data-tema="claro"] .atq-a11y-opt.on { background:linear-gradient(135deg,#c89b3c,#9a6d08) !important; color:#fff !important; border-color:#8a6208 !important; }' +
      '#atq-prof-bar { position:relative; z-index:9970; background:linear-gradient(90deg,#1f1038,#4a2c6d,#1f1038); color:#f5d37a; border-bottom:1px solid #f5d37a; padding:7px 14px; font-family:"Plus Jakarta Sans",system-ui,sans-serif; font-size:12px; display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:10px; }' +
      '[data-tema="claro"] #atq-prof-bar { background:linear-gradient(90deg,#faf0d7,#fff9eb,#faf0d7); color:#7c5605; border-bottom-color:#c89b3c; }' +
      '.atq-cert-strip { margin:12px 0 14px; padding:12px; border-radius:14px; border:1px solid rgba(200,162,77,0.42); background:rgba(200,162,77,0.08); }' +
      '.atq-cert-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; margin-top:8px; }' +
      '.atq-cert-lvl { padding:9px 8px; border-radius:11px; text-align:center; border:1px solid rgba(200,162,77,0.34); background:rgba(255,255,255,0.05); font-size:11px; }' +
      '.atq-cert-lvl.ok { border-color:#22c55e; background:rgba(34,197,94,0.14); }' +
      '.atq-mix-sec { max-width:1120px; margin:24px auto; padding:20px; border-radius:18px; font-family:"Plus Jakarta Sans",system-ui,sans-serif; }' +
      '.atq-mix-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(220px,1fr)); gap:9px; margin:12px 0 14px; }' +
      '.atq-mix-btn { padding:11px 12px; border-radius:12px; border:1px solid rgba(200,162,77,0.38); background:rgba(255,255,255,0.06); color:inherit; font-size:12.5px; font-weight:700; cursor:pointer; text-align:left; }' +
      '.atq-mix-btn.ativo { border-color:#ef4444 !important; background:rgba(239,68,68,0.18) !important; }' +
      '.atq-mix-btn.seguro.ativo { border-color:#16a34a !important; background:rgba(22,163,74,0.18) !important; }' +
      '.atq-mix-card { padding:16px; border-radius:14px; border:1.5px solid rgba(239,68,68,0.55); background:rgba(239,68,68,0.08); }' +
      '.atq-mix-card.seguro { border-color:rgba(22,163,74,0.55); background:rgba(22,163,74,0.08); }' +
      '@media(max-width:600px){ .atq-cert-grid { grid-template-columns:1fr; } }' +
      '@media print{ #atq-a11y-pop, #atq-prof-bar, .atq-a11y-btn { display:none !important; } }';
    document.head.appendChild(st);
  }

  // ==================== 2. CERTIFICADO DIGITAL POR NIVEIS (PNG PAISAGEM) ====================
  var NIVEIS = [
    { id: 'iniciante', titulo: 'Explorador Iniciante', meta: 5,  badge: '🥉', cor: '#cd7f32' },
    { id: 'junior',    titulo: 'Químico Júnior',       meta: 15, badge: '🥈', cor: '#cbd5e1' },
    { id: 'mestre',    titulo: 'Mestre do Campus',     meta: 38, badge: '🥇', cor: '#f5d37a' }
  ];

  function baixarCertificadoNivel(nivel, nome, qtd) {
    var c = document.createElement('canvas');
    c.width = 1400; c.height = 990;
    var ctx = c.getContext('2d');

    var g = ctx.createLinearGradient(0, 0, 1400, 990);
    g.addColorStop(0, '#100720');
    g.addColorStop(0.5, '#251346');
    g.addColorStop(1, '#100720');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1400, 990);

    ctx.strokeStyle = '#f5d37a';
    ctx.lineWidth = 10;
    ctx.strokeRect(38, 38, 1324, 914);
    ctx.strokeStyle = 'rgba(245,211,122,0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(58, 58, 1284, 874);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5d37a';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('AQUI TEM QUÍMICA!  ·  ' + INST_OFICIAL.toUpperCase(), 700, 145);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 68px Georgia, serif';
    ctx.fillText('CERTIFICADO DE EXPLORAÇÃO', 700, 260);

    ctx.fillStyle = nivel.cor;
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('NÍVEL CONQUISTADO: ' + nivel.titulo.toUpperCase(), 700, 326);

    ctx.fillStyle = '#d8ccf0';
    ctx.font = '28px sans-serif';
    ctx.fillText('Certificamos que', 700, 425);

    ctx.fillStyle = '#f5d37a';
    ctx.font = 'bold 58px Georgia, serif';
    ctx.fillText((nome || 'Explorador(a) Químico(a)').slice(0, 34), 700, 505);

    ctx.fillStyle = '#f7f3ff';
    ctx.font = '28px sans-serif';
    ctx.fillText('escaneou ' + qtd + ' de 38 plaquinhas químicas reais espalhadas pelas 9 zonas da escola,', 700, 590);
    ctx.fillText('investigando Ácidos, Bases, Sais e Óxidos presentes no cotidiano.', 700, 632);

    var agora = new Date().toLocaleDateString('pt-BR');
    ctx.strokeStyle = 'rgba(245,211,122,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(220, 790); ctx.lineTo(580, 790); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(820, 790); ctx.lineTo(1180, 790); ctx.stroke();

    ctx.fillStyle = '#e2d9f3';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Equipe @primeiro.gp', 400, 825);
    ctx.fillText('Emitido em ' + agora, 1000, 825);

    ctx.fillStyle = '#c89b3c';
    ctx.font = '20px sans-serif';
    ctx.fillText(INST_OFICIAL + '  ·  aqui-tem-quimica-inf.onrender.com', 700, 895);

    var a = document.createElement('a');
    a.download = 'certificado-' + nivel.id + '-aqui-tem-quimica.png';
    a.href = c.toDataURL('image/png');
    a.click();
  }

  function injetarCertificadosNoPassaporte() {
    var box = document.getElementById('atq-pass-conteudo');
    if (!box || document.getElementById('atq-cert-strip')) return;

    var qtd = lerVisitadas().length;
    var nomeSalvo = '';
    try {
      var meta = JSON.parse(localStorage.getItem('atq_passaporte_brinde_v2') || '{}');
      nomeSalvo = meta.nomeVisitante || '';
    } catch (e) {}

    var strip = document.createElement('div');
    strip.id = 'atq-cert-strip';
    strip.className = 'atq-cert-strip';
    strip.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">' +
        '<strong style="font-size:12.5px;">🎓 Certificados Digitais por Nível</strong>' +
        '<span style="font-size:11px;opacity:0.82;">Desbloqueie conforme escaneia os QR Codes</span>' +
      '</div>' +
      '<div class="atq-cert-grid">' +
        NIVEIS.map(function (nv) {
          var ok = qtd >= nv.meta;
          return '<div class="atq-cert-lvl ' + (ok ? 'ok' : '') + '">' +
            '<div style="font-size:18px;">' + nv.badge + '</div>' +
            '<div style="font-weight:800;margin:2px 0;">' + nv.titulo + '</div>' +
            '<div style="opacity:0.8;margin-bottom:6px;">' + (ok ? '✅ Liberado (' + nv.meta + '+ QR)' : '🔒 Faltam ' + (nv.meta - qtd) + ' QR') + '</div>' +
            (ok ? '<button type="button" class="btn btn-primary atq-dl-cert" data-nv="' + nv.id + '" style="padding:4px 9px;font-size:11px;width:100%;">💾 Baixar PNG</button>' : '') +
          '</div>';
        }).join('') +
      '</div>';

    var tabs = box.querySelector('.atq-pass-tabs');
    if (tabs && tabs.parentNode) tabs.parentNode.insertBefore(strip, tabs);
    else box.appendChild(strip);

    Array.from(strip.querySelectorAll('.atq-dl-cert')).forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-nv');
        var nv = NIVEIS.find(function (x) { return x.id === id; });
        var nome = window.prompt('Digite seu nome para aparecer no Certificado:', nomeSalvo || '') || nomeSalvo || 'Explorador(a) Químico(a)';
        try {
          var m = JSON.parse(localStorage.getItem('atq_passaporte_brinde_v2') || '{}');
          m.nomeVisitante = nome;
          localStorage.setItem('atq_passaporte_brinde_v2', JSON.stringify(m));
        } catch (e) {}
        if (nv) baixarCertificadoNivel(nv, nome, qtd);
      };
    });
  }

  // ==================== 3. MODO PROFESSORA / AVALIACAO (?avaliacao=1) ====================
  function ehModoAvaliacao() {
    try {
      var qs = new URLSearchParams(window.location.search);
      if (qs.get('avaliacao') === '1' || qs.get('professora') === '1') {
        sessionStorage.setItem('atq_modo_avaliacao', '1');
        return true;
      }
      if (qs.get('avaliacao') === '0') {
        sessionStorage.removeItem('atq_modo_avaliacao');
        return false;
      }
      return sessionStorage.getItem('atq_modo_avaliacao') === '1';
    } catch (e) { return false; }
  }

  function abrirRelatorioProfessora() {
    var old = document.getElementById('atq-prof-modal');
    if (old) old.remove();

    fetch('/api/extras-dados').then(function (r) { return r.json(); }).then(function (dados) {
      var totalSubs = dados.length;
      var totalPlacas = 0;
      var zonas = new Set();
      var classes = { 'Ácido': 0, 'Base': 0, 'Sal': 0, 'Óxido': 0 };
      var comFisQui = 0, comUsos = 0, comAbnt = 0, comReacao = 0, autorizadas = 0;

      dados.forEach(function (s) {
        if (s.caracteristicasFisicas && s.caracteristicasQuimicas) comFisQui++;
        if (Array.isArray(s.usosEspecificos) && s.usosEspecificos.length >= 2) comUsos++;
        if (Array.isArray(s.fontesAbnt) && s.fontesAbnt.length >= 2) comAbnt++;
        if (s.reacaoCampus && s.reacaoCampus.equacao) comReacao++;
        (s.ocorrencias || []).forEach(function (o) {
          totalPlacas++;
          zonas.add(o.zona);
          if (classes[s.classe] != null) classes[s.classe]++;
          if (!o.autorizacao || o.autorizacao.aprovada !== false) autorizadas++;
        });
      });

      var linkAval = window.location.origin + '/?avaliacao=1';
      var bg = document.createElement('div');
      bg.id = 'atq-prof-modal';
      bg.className = 'atq-modal-bg';
      bg.innerHTML =
        '<div class="atq-modal-box" role="dialog" aria-label="Painel de Avaliação do Edital">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">' +
            '<div>' +
              '<div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#c89b3c;">PAINEL DE AVALIAÇÃO · ' + INST_OFICIAL + '</div>' +
              '<h3 style="margin:3px 0 0;font-size:21px;font-family:\'Playfair Display\',serif;">Relatório de Conformidade do Projeto</h3>' +
            '</div>' +
            '<button type="button" id="atq-prof-close" class="btn" style="padding:6px 11px;">✕</button>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:9px;margin:14px 0;">' +
            '<div style="padding:10px;border-radius:12px;border:1px solid rgba(200,162,77,0.38);"><strong>' + totalPlacas + ' plaquinhas</strong><div style="font-size:11px;opacity:0.8;">' + totalSubs + ' substâncias em ' + zonas.size + ' zonas</div></div>' +
            '<div style="padding:10px;border-radius:12px;border:1px solid rgba(200,162,77,0.38);"><strong>' + comFisQui + '/' + totalSubs + '</strong><div style="font-size:11px;opacity:0.8;">Prop. Físicas e Químicas</div></div>' +
            '<div style="padding:10px;border-radius:12px;border:1px solid rgba(200,162,77,0.38);"><strong>' + comUsos + '/' + totalSubs + '</strong><div style="font-size:11px;opacity:0.8;">Uso Principal + 2 Usos Reais</div></div>' +
            '<div style="padding:10px;border-radius:12px;border:1px solid rgba(200,162,77,0.38);"><strong>' + comAbnt + '/' + totalSubs + '</strong><div style="font-size:11px;opacity:0.8;">Fontes Confiáveis ABNT</div></div>' +
            '<div style="padding:10px;border-radius:12px;border:1px solid rgba(200,162,77,0.38);"><strong>' + comReacao + '/' + totalSubs + '</strong><div style="font-size:11px;opacity:0.8;">Reações Balanceadas</div></div>' +
            '<div style="padding:10px;border-radius:12px;border:1px solid rgba(200,162,77,0.38);"><strong>' + autorizadas + '/' + totalPlacas + '</strong><div style="font-size:11px;opacity:0.8;">Locais Autorizados</div></div>' +
          '</div>' +
          '<div style="font-size:12.5px;line-height:1.55;padding:12px;border-radius:12px;border:1px solid rgba(200,162,77,0.3);margin-bottom:12px;">' +
            '<strong>Distribuição das 4 Funções:</strong> 🔴 Ácidos (' + classes['Ácido'] + ') · 🔵 Bases (' + classes['Base'] + ') · 🟢 Sais (' + classes['Sal'] + ') · 🟠 Óxidos (' + classes['Óxido'] + ')<br>' +
            '<strong>Fotos Anti-Spoiler:</strong> neste Modo Avaliação, todas as fotos das plaquinhas ficam automaticamente visíveis sem exigir escaneamento do QR Code físico.<br>' +
            '<strong>Link direto para a professora:</strong> <code style="font-size:11.5px;">' + linkAval + '</code>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" id="atq-prof-copy" class="btn btn-primary">🔗 Copiar link da professora</button>' +
            '<a href="/mapa" class="btn" style="text-decoration:none;">🖨️ Ir para Tabela Oficial / PDF</a>' +
            '<button type="button" id="atq-prof-sair" class="btn">Sair do Modo Avaliação</button>' +
          '</div>' +
        '</div>';

      document.body.appendChild(bg);
      document.getElementById('atq-prof-close').onclick = function () { bg.remove(); };
      bg.addEventListener('click', function (ev) { if (ev.target === bg) bg.remove(); });
      document.getElementById('atq-prof-copy').onclick = function () {
        var b = this;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(linkAval).then(function () {
            b.textContent = '✅ Link copiado!';
            setTimeout(function () { b.textContent = '🔗 Copiar link da professora'; }, 1800);
          });
        }
      };
      document.getElementById('atq-prof-sair').onclick = function () {
        try { sessionStorage.removeItem('atq_modo_avaliacao'); } catch (e) {}
        window.location.href = window.location.pathname;
      };
    });
  }

  function montarBarraProfessora() {
    if (!ehModoAvaliacao() || document.getElementById('atq-prof-bar')) return;
    var bar = document.createElement('div');
    bar.id = 'atq-prof-bar';
    bar.innerHTML =
      '<span>👩‍🏫 <strong>Modo Avaliação ativo:</strong> todas as fotos das plaquinhas estão liberadas sem spoiler.</span>' +
      '<button type="button" id="atq-prof-open-btn" class="btn" style="padding:4px 10px;font-size:11.5px;">📋 Ver Relatório do Edital</button>' +
      '<button type="button" id="atq-prof-off-btn" class="btn" style="padding:4px 9px;font-size:11.5px;">✕ Sair</button>';
    var hdr = document.getElementById('atq-global-header');
    if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(bar, hdr.nextSibling);
    else document.body.insertBefore(bar, document.body.firstChild);

    document.getElementById('atq-prof-open-btn').onclick = abrirRelatorioProfessora;
    document.getElementById('atq-prof-off-btn').onclick = function () {
      try { sessionStorage.removeItem('atq_modo_avaliacao'); } catch (e) {}
      window.location.href = window.location.pathname;
    };
  }

  // ==================== 4. MENU DE ACESSIBILIDADE + VLIBRAS SOB DEMANDA ====================
  function ativarVLibras() {
    if (vlibrasCarregado) return;
    vlibrasCarregado = true;
    var wrap = document.createElement('div');
    wrap.setAttribute('vw', '');
    wrap.className = 'enabled';
    wrap.innerHTML = '<div vw-access-button class="active"></div><div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div>';
    document.body.appendChild(wrap);

    var s = document.createElement('script');
    s.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
    s.onload = function () {
      try { new window.VLibras.Widget('https://vlibras.gov.br/app'); } catch (e) {}
    };
    document.body.appendChild(s);
  }

  function montarMenuAcessibilidade() {
    var actions = document.querySelector('.atq-nav-actions');
    if (!actions || document.getElementById('atq-a11y-trigger')) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'atq-a11y-trigger';
    btn.className = 'atq-a11y-btn';
    btn.title = 'Acessibilidade, Libras e Modo Professora';
    btn.setAttribute('aria-label', 'Abrir menu de acessibilidade e avaliação');
    btn.textContent = '♿';
    var burger = document.getElementById('atq-nav-burger');
    if (burger) actions.insertBefore(btn, burger);
    else actions.appendChild(btn);

    var pop = document.createElement('div');
    pop.id = 'atq-a11y-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Opções de Acessibilidade');
    pop.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<strong style="font-size:13px;">♿ Acessibilidade &amp; Extras</strong>' +
        '<button type="button" id="atq-a11y-x" style="background:transparent;border:0;color:inherit;font-size:15px;cursor:pointer;">✕</button>' +
      '</div>' +
      '<div class="atq-a11y-row">' +
        '<span style="font-size:12px;">Tamanho do texto</span>' +
        '<div style="display:flex;gap:5px;">' +
          '<button type="button" id="atq-fs-dec" class="btn" style="padding:4px 9px;font-size:12px;">A-</button>' +
          '<button type="button" id="atq-fs-rst" class="btn" style="padding:4px 9px;font-size:12px;">A</button>' +
          '<button type="button" id="atq-fs-inc" class="btn" style="padding:4px 9px;font-size:12px;">A+</button>' +
        '</div>' +
      '</div>' +
      '<button type="button" id="atq-dislexia-btn" class="atq-a11y-opt"><span>📖 Modo Leitura Fácil (Dislexia)</span><span id="atq-dis-st">OFF</span></button>' +
      '<button type="button" id="atq-vlibras-btn" class="atq-a11y-opt"><span>🤟 Tradutor em Libras (VLibras)</span><span id="atq-vl-st">Ativar</span></button>' +
      '<button type="button" id="atq-prof-toggle" class="atq-a11y-opt"><span>👩‍🏫 Modo Avaliação (Professora)</span><span>' + (ehModoAvaliacao() ? 'ON' : 'Abrir') + '</span></button>' +
      '<button type="button" id="atq-a11y-install" class="atq-a11y-opt" style="display:none;"><span>📲 Instalar App no Celular</span><span>PWA</span></button>';
    document.body.appendChild(pop);

    function syncUi() {
      var p = lerA11y();
      var bD = document.getElementById('atq-dislexia-btn');
      var stD = document.getElementById('atq-dis-st');
      if (bD && stD) {
        bD.classList.toggle('on', Boolean(p.dislexia));
        stD.textContent = p.dislexia ? 'ON' : 'OFF';
      }
      if (deferredPrompt) {
        var bi = document.getElementById('atq-a11y-install');
        if (bi) bi.style.display = 'flex';
      }
    }
    syncUi();

    btn.onclick = function (e) { e.stopPropagation(); pop.classList.toggle('aberto'); syncUi(); };
    document.getElementById('atq-a11y-x').onclick = function () { pop.classList.remove('aberto'); };
    document.addEventListener('click', function (e) {
      if (pop.classList.contains('aberto') && !pop.contains(e.target) && e.target !== btn) {
        pop.classList.remove('aberto');
      }
    });

    function setScale(delta, reset) {
      var p = lerA11y();
      p.fontScale = reset ? 100 : Math.max(90, Math.min(130, (Number(p.fontScale) || 100) + delta));
      salvarA11y(p);
      aplicarA11y();
    }
    document.getElementById('atq-fs-dec').onclick = function () { setScale(-10, false); };
    document.getElementById('atq-fs-rst').onclick = function () { setScale(0, true); };
    document.getElementById('atq-fs-inc').onclick = function () { setScale(10, false); };

    document.getElementById('atq-dislexia-btn').onclick = function () {
      var p = lerA11y();
      p.dislexia = !p.dislexia;
      salvarA11y(p);
      aplicarA11y();
      syncUi();
    };

    document.getElementById('atq-vlibras-btn').onclick = function () {
      ativarVLibras();
      this.classList.add('on');
      document.getElementById('atq-vl-st').textContent = 'Ativo';
      pop.classList.remove('aberto');
    };

    document.getElementById('atq-prof-toggle').onclick = function () {
      pop.classList.remove('aberto');
      try { sessionStorage.setItem('atq_modo_avaliacao', '1'); } catch (e) {}
      montarBarraProfessora();
      abrirRelatorioProfessora();
    };

    document.getElementById('atq-a11y-install').onclick = function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt = null;
      this.style.display = 'none';
      pop.classList.remove('aberto');
    };
  }

  // ==================== 5. SIMULADOR DE MISTURAS PROIBIDAS (/laboratorio) ====================
  var MISTURAS = [
    {
      id: 'cloro-vinagre', seguro: false,
      titulo: 'Água Sanitária + Vinagre',
      subtitulo: 'NaClO + CH₃COOH',
      risco: 'ALTO RISCO — GÁS TÓXICO',
      equacao: 'NaClO(aq) + 2 CH₃COOH(aq) → Cl₂(g)↑ + H₂O(l) + CH₃COONa(aq)',
      produto: 'Gás Cloro (Cl₂)',
      efeitos: 'Irrita imediatamente olhos, garganta e pulmões; pode causar tosse intensa, falta de ar e edema pulmonar em ambientes fechados.',
      emergencia: 'Saia do ambiente imediatamente, abra portas/janelas para ventilar e ligue para o CIATox (0800 722 6001) ou SAMU (192) se houver falta de ar.'
    },
    {
      id: 'cloro-amonia', seguro: false,
      titulo: 'Água Sanitária + Amônia / Limpa-vidros',
      subtitulo: 'NaClO + NH₄OH',
      risco: 'ALTO RISCO — GASES ASFIXIANTES',
      equacao: 'NaClO(aq) + NH₃(aq) → NH₂Cl(g)↑ + NaOH(aq)',
      produto: 'Cloraminas (NH₂Cl / NHCl₂)',
      efeitos: 'Causa ardência severa nos olhos, chiado no peito, náusea e lesões respiratórias; em excesso pode gerar hidrazina tóxica.',
      emergencia: 'Não tente cheirar nem neutralizar. Afaste-se para local arejado, lave olhos com água corrente e acione 0800 722 6001 / 192.'
    },
    {
      id: 'cloro-alcool', seguro: false,
      titulo: 'Água Sanitária + Álcool 70%',
      subtitulo: 'NaClO + C₂H₅OH',
      risco: 'ALTO RISCO — VAPOR ANESTÉSICO TÓXICO',
      equacao: 'NaClO + C₂H₅OH → CHCl₃(g)↑ (clorofórmio) + outros derivados clorados',
      produto: 'Clorofórmio (CHCl₃) e ácido clorídrico',
      efeitos: 'Provoca tontura, sonolência, desmaio, irritação cutânea/ocular e toxicidade hepática e neurológica.',
      emergencia: 'Interrompa o contato, busque ar fresco imediatamente e procure atendimento médico se sentir tontura ou náusea.'
    },
    {
      id: 'cloro-acido', seguro: false,
      titulo: 'Água Sanitária + Limpa-pedras (HCl)',
      subtitulo: 'NaClO + HCl',
      risco: 'RISCO EXTREMO — LIBERAÇÃO RÁPIDA DE Cl₂',
      equacao: 'NaClO(aq) + 2 HCl(aq) → Cl₂(g)↑ + NaCl(aq) + H₂O(l)',
      produto: 'Grande volume de Gás Cloro (Cl₂)',
      efeitos: 'Liberação instantânea e concentrada de gás cloro amarelo-esverdeado, capaz de provocar queimaduras químicas nas vias aéreas.',
      emergencia: 'Evacue o local imediatamente, evite inalar o vapor e ligue para Bombeiros (193) ou SAMU (192).'
    },
    {
      id: 'vinagre-bicarb', seguro: true,
      titulo: 'Vinagre + Bicarbonato de Sódio',
      subtitulo: 'CH₃COOH + NaHCO₃',
      risco: 'REAÇÃO DIDÁTICA SEGURA (NÃO TÓXICA)',
      equacao: 'CH₃COOH(aq) + NaHCO₃(s) → CH₃COONa(aq) + H₂O(l) + CO₂(g)↑',
      produto: 'Gás Carbônico (CO₂) + Acetato de Sódio',
      efeitos: 'Efervescência inofensiva (libera CO₂, o mesmo gás de refrigerantes). Obs.: os dois se neutralizam, reduzindo o poder de limpeza de ambos.',
      emergencia: 'Reação segura em recipiente aberto (nunca feche em garrafa lacrada para evitar acúmulo de pressão).'
    }
  ];

  function montarSimuladorMisturasProibidas() {
    var p = window.location.pathname.toLowerCase();
    if (p.indexOf('/laboratorio') !== 0) return;
    if (document.getElementById('atq-mix-proibidas')) return;

    var main = document.querySelector('main') || document.body;
    var sec = document.createElement('section');
    sec.id = 'atq-mix-proibidas';
    sec.className = 'card atq-mix-sec atq-visivel';
    sec.innerHTML =
      '<div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#ef4444;">⚠️ SIMULADOR DE SEGURANÇA QUÍMICA</div>' +
      '<h2 style="margin:3px 0 4px;font-size:23px;">O que acontece se misturar produtos domésticos?</h2>' +
      '<p style="margin:0;font-size:13px;opacity:0.86;">Selecione uma combinação abaixo para ver a reação balanceada, o gás liberado e o protocolo de segurança — <strong>simulação 100% digital, nunca faça em casa</strong>.</p>' +
      '<div class="atq-mix-grid" id="atq-mix-btns">' +
        MISTURAS.map(function (m, i) {
          return '<button type="button" class="atq-mix-btn ' + (m.seguro ? 'seguro ' : '') + (i === 0 ? 'ativo' : '') + '" data-mid="' + m.id + '">' +
            '<div>' + (m.seguro ? '🟢 ' : '☣️ ') + m.titulo + '</div>' +
            '<div style="font-size:11px;opacity:0.75;font-family:\'JetBrains Mono\',monospace;margin-top:2px;">' + m.subtitulo + '</div>' +
          '</button>';
        }).join('') +
      '</div>' +
      '<div id="atq-mix-res"></div>';

    main.appendChild(sec);

    function renderMix(id) {
      var m = MISTURAS.find(function (x) { return x.id === id; }) || MISTURAS[0];
      var box = document.getElementById('atq-mix-res');
      box.innerHTML =
        '<div class="atq-mix-card ' + (m.seguro ? 'seguro' : '') + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
            '<strong style="font-size:16px;">' + m.titulo + '</strong>' +
            '<span style="font-size:11px;font-weight:800;padding:3px 10px;border-radius:999px;background:' + (m.seguro ? '#16a34a' : '#dc2626') + ';color:#fff;">' + m.risco + '</span>' +
          '</div>' +
          '<div style="font-family:\'JetBrains Mono\',monospace;font-size:13.5px;padding:10px 12px;border-radius:10px;background:rgba(0,0,0,0.22);margin-bottom:10px;overflow-x:auto;">' + m.equacao + '</div>' +
          '<div style="font-size:13.5px;line-height:1.5;display:grid;gap:6px;">' +
            '<div><strong>Substância / Gás gerado:</strong> ' + m.produto + '</div>' +
            '<div><strong>O que causa:</strong> ' + m.efeitos + '</div>' +
            '<div><strong>Protocolo de segurança:</strong> ' + m.emergencia + '</div>' +
          '</div>' +
        '</div>';
    }

    Array.from(sec.querySelectorAll('.atq-mix-btn')).forEach(function (b) {
      b.onclick = function () {
        Array.from(sec.querySelectorAll('.atq-mix-btn')).forEach(function (x) { x.classList.toggle('ativo', x === b); });
        renderMix(b.getAttribute('data-mid'));
      };
    });
    renderMix(MISTURAS[0].id);
  }

  aplicarA11y();
  document.addEventListener('DOMContentLoaded', function () {
    injetarEstilos();
    montarBarraProfessora();
    montarSimuladorMisturasProibidas();
    setTimeout(montarMenuAcessibilidade, 120);
    setTimeout(montarMenuAcessibilidade, 700);

    // Observar abertura do modal do Passaporte para injetar os Certificados por Nivel
    if (window.MutationObserver && document.body) {
      var obs = new MutationObserver(function () {
        if (document.getElementById('atq-pass-conteudo')) {
          injetarCertificadosNoPassaporte();
        }
      });
      obs.observe(document.body, { childList: true, subtree: false });
    }
  });
})();