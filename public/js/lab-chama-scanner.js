(function () {
  if (window.location.pathname.toLowerCase().indexOf('/laboratorio') !== 0) return;

  var CORES_CLASSE = {
    'Ácido': { hex: '#ef4444', bg: 'rgba(239,68,68,0.16)' },
    'Base':  { hex: '#2563eb', bg: 'rgba(37,99,235,0.16)' },
    'Sal':   { hex: '#16a34a', bg: 'rgba(22,163,74,0.16)' },
    'Óxido': { hex: '#d97706', bg: 'rgba(217,119,6,0.16)' }
  };

  var METAIS_CHAMA = [
    {
      sym: 'Na', ion: 'Na⁺', nome: 'Sódio', corNome: 'Amarelo-dourado intenso',
      nm: 589, linhasNm: [589, 590],
      corBase: [255, 190, 20], corTopo: [255, 240, 120], hex: '#fbbf24', faiscas: false,
      fogos: 'Usado em fogos de artifício dourados e lâmpadas de vapor de sódio nas ruas.',
      explicacao: 'Ao ser aquecido na chama azul, o elétron de valência do sódio salta para um nível mais energético e, ao retornar, emite o famoso dubleto amarelo-dourado em 589 nm.'
    },
    {
      sym: 'Ca', ion: 'Ca²⁺', nome: 'Cálcio', corNome: 'Vermelho-tijolo / Laranja',
      nm: 622, linhasNm: [423, 554, 622],
      corBase: [255, 82, 32], corTopo: [255, 154, 72], hex: '#f97316', faiscas: false,
      fogos: 'Produz clarões laranja-avermelhados intensos em fogos de artifício.',
      explicacao: 'Os íons Ca²⁺ excitados pelo calor emitem fótons principalmente na faixa vermelho-alaranjada (622 nm), criando a cor tijolo característica.'
    },
    {
      sym: 'Ba', ion: 'Ba²⁺', nome: 'Bário', corNome: 'Verde-maçã / Verde-limão',
      nm: 524, linhasNm: [487, 514, 524, 553],
      corBase: [110, 235, 70], corTopo: [205, 255, 120], hex: '#84cc16', faiscas: false,
      fogos: 'Principal responsável pela cor verde brilhante dos fogos de artifício.',
      explicacao: 'Compostos de bário emitem radiação concentrada no verde-amarelado (524 nm) quando seus elétrons retornam ao estado fundamental.'
    },
    {
      sym: 'Cu', ion: 'Cu²⁺', nome: 'Cobre', corNome: 'Verde-esmeralda / Turquesa',
      nm: 510, linhasNm: [465, 510, 522, 578],
      corBase: [12, 232, 180], corTopo: [80, 255, 225], hex: '#10b981', faiscas: false,
      fogos: 'Gera efeitos azul-turquesa e verde-esmeralda em shows pirotécnicos.',
      explicacao: 'As transições eletrônicas do cobre (e de haletos de cobre na chama) emitem forte luminescência azul-esverdeada entre 465 e 522 nm.'
    },
    {
      sym: 'K', ion: 'K⁺', nome: 'Potássio', corNome: 'Lilás / Violeta suave',
      nm: 404, linhasNm: [404, 694, 766],
      corBase: [195, 115, 255], corTopo: [232, 185, 255], hex: '#c084fc', faiscas: false,
      fogos: 'Cria tonalidades lilás e violeta delicadas (facilmente mascaradas pelo sódio).',
      explicacao: 'O potássio emite linhas no extremo violeta (404 nm) e vermelho distante (766 nm), combinando-se visualmente como uma chama lilás.'
    },
    {
      sym: 'In', ion: 'In³⁺', nome: 'Índio', corNome: 'Azul-índigo profundo',
      nm: 451, linhasNm: [410, 451],
      corBase: [56, 118, 255], corTopo: [130, 200, 255], hex: '#3b82f6', faiscas: false,
      fogos: 'Curiosidade: o elemento Índio recebeu esse nome justamente por sua linha espectral cor índigo (451 nm)!',
      explicacao: 'Presente no filme condutor transparente (In₂O₃) das telas de monitores da escola, o índio emite um azul-índigo vibrante e inconfundível.'
    },
    {
      sym: 'Fe', ion: 'Fe³⁺', nome: 'Ferro', corNome: 'Faíscas douradas incandescentes',
      nm: 527, linhasNm: [438, 495, 527, 540],
      corBase: [245, 165, 35], corTopo: [255, 235, 145], hex: '#f59e0b', faiscas: true,
      fogos: 'Cria as chuvas de faíscas douradas e "estrelinhas" (sparklers) de festas.',
      explicacao: 'Partículas de ferro atingem alta incandescência na chama e projetam faíscas douradas brilhantes ao oxidarem no ar.'
    },
    {
      sym: 'Zn', ion: 'Zn²⁺', nome: 'Zinco', corNome: 'Azul-esverdeado pálido',
      nm: 481, linhasNm: [468, 472, 481, 636],
      corBase: [90, 220, 240], corTopo: [185, 248, 255], hex: '#06b6d4', faiscas: false,
      fogos: 'Usado em efeitos de fumaça e brilho azul-prateado na pirotecnia.',
      explicacao: 'O zinco excita linhas azuis-esverdeadas (468–481 nm), produzindo um halo claro e luminoso ao redor do cone da chama.'
    }
  ];

  var EXEMPLOS_ROTULO = [
    { label: '🥤 Refrigerante Cola', texto: 'Água gaseificada, açúcar, extrato de noz de cola, cafeína, corante caramelo IV, acidulante INS 338 (ácido fosfórico), aroma natural.' },
    { label: '🪥 Creme Dental', texto: 'Carbonato de cálcio, água, sorbitol, sílica hidratada, lauril sulfato de sódio, fluoreto de sódio (1450 ppm), dióxido de titânio (CI 77891).' },
    { label: '🧴 Água Sanitária', texto: 'Hipoclorito de sódio (teor de cloro ativo 2,0% a 2,5%), hidróxido de sódio (estabilizante), cloreto de sódio e água.' },
    { label: '🧼 Shampoo / Sabonete', texto: 'Aqua, sodium laureth sulfate (lauril éter sulfato de sódio), cloreto de sódio, ácido cítrico (INS 330), dióxido de titânio, óxido de zinco.' }
  ];

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function normFormula(f) {
    var m = { '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9' };
    return String(f || '').replace(/[₀-₉]/g, function (c) { return m[c]; }).replace(/\s+/g, '');
  }

  function injetarEstilos() {
    if (document.getElementById('atq-lab-pro-css')) return;
    var st = document.createElement('style');
    st.id = 'atq-lab-pro-css';
    st.textContent =
      '.atq-lab-mod { max-width:1120px; margin:22px auto; padding:22px; border-radius:20px; font-family:"Plus Jakarta Sans",system-ui,sans-serif; }' +
      '.atq-lab-kicker { font-size:11px; font-weight:800; letter-spacing:0.09em; text-transform:uppercase; color:#f5d37a; margin-bottom:4px; }' +
      '[data-tema="claro"] .atq-lab-kicker { color:#8a6208 !important; }' +
      '.atq-lab-title { margin:0 0 6px; font-size:clamp(20px,3vw,26px); font-family:"Playfair Display",serif; }' +
      '.atq-lab-sub { margin:0 0 16px; font-size:13.5px; opacity:0.86; line-height:1.5; }' +

      '.atq-ft-layout { display:grid; grid-template-columns:minmax(0,1.08fr) minmax(0,1fr); gap:18px; align-items:start; }' +
      '.atq-ft-stage { position:relative; border-radius:16px; overflow:hidden; border:1.5px solid rgba(200,162,77,0.42); background:radial-gradient(circle at 50% 42%, #190e2e 0%, #090512 72%, #040208 100%); }' +
      '#atq-ft-canvas { width:100%; height:330px; display:block; }' +
      '.atq-ft-hud { position:absolute; top:10px; left:10px; right:10px; display:flex; justify-content:space-between; align-items:center; gap:8px; pointer-events:none; flex-wrap:wrap; }' +
      '.atq-ft-pill { pointer-events:auto; padding:4px 10px; border-radius:999px; font-size:11px; font-weight:800; background:rgba(12,6,24,0.82); color:#f5d37a; border:1px solid rgba(245,211,122,0.45); backdrop-filter:blur(6px); }' +
      '.atq-ft-ctrls { display:flex; gap:8px; flex-wrap:wrap; margin-top:10px; }' +
      '.atq-ft-spec { margin-top:12px; padding:10px 12px; border-radius:12px; background:rgba(6,3,14,0.88); border:1px solid rgba(200,162,77,0.34); color:#f7f3ff; }' +
      '.atq-ft-spec-bar { position:relative; height:24px; border-radius:8px; background:#05030a; border:1px solid rgba(255,255,255,0.12); overflow:hidden; margin:6px 0 4px; }' +
      '.atq-ft-spec-line { position:absolute; top:0; bottom:0; width:3px; transform:translateX(-50%); box-shadow:0 0 10px currentColor, 0 0 18px currentColor; }' +
      '.atq-ft-spec-scale { display:flex; justify-content:space-between; font-size:10px; font-family:"JetBrains Mono",monospace; opacity:0.72; }' +
      '.atq-ft-metals { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; margin-bottom:12px; }' +
      '.atq-ft-mbtn { display:flex; align-items:center; gap:9px; padding:10px 11px; border-radius:12px; border:1px solid rgba(200,162,77,0.34); background:rgba(255,255,255,0.05); color:inherit; cursor:pointer; text-align:left; transition:transform 0.14s, border-color 0.14s; }' +
      '.atq-ft-mbtn:hover { transform:translateY(-1px); }' +
      '.atq-ft-mbtn.ativo { border-width:2px; border-color:var(--mcor,#f5d37a) !important; background:rgba(200,162,77,0.14) !important; box-shadow:0 6px 18px rgba(0,0,0,0.22); }' +
      '[data-tema="claro"] .atq-ft-mbtn { background:#faf3e3 !important; }' +
      '.atq-ft-dot { width:14px; height:14px; border-radius:50%; flex-shrink:0; box-shadow:0 0 10px currentColor; }' +
      '.atq-ft-info { padding:14px; border-radius:14px; border:1px solid rgba(200,162,77,0.34); background:rgba(255,255,255,0.04); font-size:13px; line-height:1.5; }' +
      '[data-tema="claro"] .atq-ft-info { background:#faf3e3 !important; }' +
      '.atq-ft-placas { display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }' +
      '.atq-ft-placas a { display:inline-flex; align-items:center; gap:4px; padding:4px 9px; border-radius:999px; font-size:11.5px; font-weight:700; text-decoration:none; border:1px solid rgba(200,162,77,0.45); background:rgba(200,162,77,0.12); color:inherit; }' +

      '.atq-sc-layout { display:grid; grid-template-columns:minmax(0,0.95fr) minmax(0,1.05fr); gap:18px; align-items:start; }' +
      '.atq-sc-drop { position:relative; border-radius:16px; border:1.5px dashed rgba(200,162,77,0.52); padding:16px; text-align:center; background:rgba(255,255,255,0.03); }' +
      '[data-tema="claro"] .atq-sc-drop { background:#faf3e3 !important; }' +
      '.atq-sc-preview-wrap { position:relative; display:none; margin:0 auto 12px; border-radius:12px; overflow:hidden; max-height:240px; border:1px solid rgba(200,162,77,0.45); background:#090512; }' +
      '.atq-sc-preview-wrap img { width:100%; max-height:240px; object-fit:contain; display:block; }' +
      '.atq-sc-laser { position:absolute; left:0; right:0; height:3px; background:linear-gradient(90deg,transparent,#22d3ee,#f5d37a,#22d3ee,transparent); box-shadow:0 0 14px #22d3ee; display:none; animation:atqLaser 1.6s linear infinite; }' +
      '@keyframes atqLaser { 0%{top:4%;} 50%{top:94%;} 100%{top:4%;} }' +
      '.atq-sc-preview-wrap.scanning .atq-sc-laser { display:block; }' +
      '.atq-sc-actions { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; margin-bottom:10px; }' +
      '.atq-sc-textarea { width:100%; min-height:74px; border-radius:12px; border:1px solid rgba(200,162,77,0.42); background:rgba(0,0,0,0.18); color:inherit; padding:10px 11px; font-family:inherit; font-size:12.5px; resize:vertical; box-sizing:border-box; }' +
      '[data-tema="claro"] .atq-sc-textarea { background:#ffffff !important; color:#1f1a14 !important; }' +
      '.atq-sc-chips { display:flex; flex-wrap:wrap; gap:6px; margin:8px 0 10px; }' +
      '.atq-sc-chip { padding:5px 10px; border-radius:999px; border:1px solid rgba(200,162,77,0.42); background:rgba(200,162,77,0.12); color:inherit; font-size:11.5px; font-weight:700; cursor:pointer; }' +
      '.atq-sc-res { padding:16px; border-radius:16px; border:1px solid rgba(200,162,77,0.38); background:rgba(255,255,255,0.03); min-height:220px; }' +
      '[data-tema="claro"] .atq-sc-res { background:#ffffff !important; }' +
      '.atq-sc-item { padding:11px 12px; border-radius:12px; border:1px solid rgba(200,162,77,0.32); margin-top:10px; background:rgba(255,255,255,0.04); }' +
      '[data-tema="claro"] .atq-sc-item { background:#faf3e3 !important; }' +
      '.atq-sc-match { margin-top:8px; padding:8px 10px; border-radius:10px; background:rgba(200,155,60,0.16); border:1px solid rgba(245,211,122,0.55); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:6px; font-size:12px; }' +
      '@media(max-width:860px){ .atq-ft-layout, .atq-sc-layout { grid-template-columns:1fr; } #atq-ft-canvas { height:275px; } }' +
      '@media(max-width:480px){ .atq-ft-metals, .atq-sc-actions { grid-template-columns:1fr; } }';
    document.head.appendChild(st);
  }

  function nmParaCorHex(nm) {
    if (nm < 440) return '#a855f7';
    if (nm < 485) return '#3b82f6';
    if (nm < 515) return '#14b8a6';
    if (nm < 565) return '#22c55e';
    if (nm < 595) return '#facc15';
    if (nm < 625) return '#f97316';
    return '#ef4444';
  }

  function encontrarPlacasDoMetal(sym, dadosCampus) {
    var rx = new RegExp(sym + '(?![a-z])');
    var saida = [];
    (dadosCampus || []).forEach(function (s) {
      var f = normFormula(s.formula);
      if (rx.test(f)) {
        (s.ocorrencias || []).forEach(function (o) {
          saida.push({ codigo: o.codigo, nome: s.nomeIupac, formula: s.formula, zona: o.zona });
        });
      }
    });
    return saida;
  }

  // ==================== 1. SIMULADOR DE TESTE DE CHAMA (60FPS CANVAS) ====================
  function montarTesteDeChama(container, dadosCampus) {
    var sec = document.createElement('section');
    sec.id = 'atq-teste-chama';
    sec.className = 'card atq-lab-mod atq-visivel';
    sec.innerHTML =
      '<div class="atq-lab-kicker">🔥 ESPECTROSCOPIA DE EMISSÃO ATÔMICA</div>' +
      '<h2 class="atq-lab-title">Simulador de Teste de Chama (Cores dos Fogos de Artifício)</h2>' +
      '<p class="atq-lab-sub">Escolha um metal presente nas substâncias da escola para mergulhar a alça de platina na chama azul do bico de Bunsen e observar o salto quântico dos elétrons.</p>' +
      '<div class="atq-ft-layout">' +
        '<div>' +
          '<div class="atq-ft-stage">' +
            '<canvas id="atq-ft-canvas"></canvas>' +
            '<div class="atq-ft-hud">' +
              '<span class="atq-ft-pill" id="atq-ft-hud-metal">🔥 Chama Oxidante (sem amostra)</span>' +
              '<span class="atq-ft-pill" id="atq-ft-hud-temp">~1.500 °C · Ar Aberto</span>' +
            '</div>' +
          '</div>' +
          '<div class="atq-ft-ctrls">' +
            '<button type="button" id="atq-ft-air" class="btn ativo">💨 Ar Aberto (Chama Azul)</button>' +
            '<button type="button" id="atq-ft-limpar" class="btn">🧹 Limpar Alça</button>' +
            '<button type="button" id="atq-ft-misterio" class="btn btn-primary">🎲 Amostra Misteriosa</button>' +
          '</div>' +
          '<div class="atq-ft-spec">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;font-weight:700;">' +
              '<span>🌈 Espectro de Emissão Atômica</span>' +
              '<span id="atq-ft-nm" style="font-family:\'JetBrains Mono\',monospace;color:#f5d37a;">400 – 750 nm</span>' +
            '</div>' +
            '<div class="atq-ft-spec-bar" id="atq-ft-spec-bar"></div>' +
            '<div class="atq-ft-spec-scale"><span>400 nm (Violeta)</span><span>550 nm (Verde)</span><span>750 nm (Vermelho)</span></div>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="atq-ft-metals" id="atq-ft-metals">' +
            METAIS_CHAMA.map(function (m) {
              return '<button type="button" class="atq-ft-mbtn" data-sym="' + m.sym + '" style="--mcor:' + m.hex + ';">' +
                '<span class="atq-ft-dot" style="background:' + m.hex + ';color:' + m.hex + ';"></span>' +
                '<div><div style="font-weight:800;font-size:13px;">' + m.nome + ' <span style="opacity:0.75;font-family:\'JetBrains Mono\',monospace;">(' + m.ion + ')</span></div>' +
                '<div style="font-size:11px;opacity:0.78;">' + m.corNome + '</div></div>' +
              '</button>';
            }).join('') +
          '</div>' +
          '<div class="atq-ft-info" id="atq-ft-info"></div>' +
        '</div>' +
      '</div>';

    container.appendChild(sec);

    var canvas = document.getElementById('atq-ft-canvas');
    var ctx = canvas.getContext('2d');
    var metalAtual = METAIS_CHAMA[0];
    var arAberto = true;
    var modoMisterio = false;
    var misterioAlvo = null;
    var misterioAcertou = false;
    var alcaProgresso = 0; // 0 = fora, 1 = dentro da chama
    var alcaAlvo = 1;
    var particulas = [];
    var faiscas = [];
    var visivel = true;

    function ajustarCanvas() {
      var rect = canvas.getBoundingClientRect();
      if (rect.width < 20) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    ajustarCanvas();
    if (window.ResizeObserver) new ResizeObserver(ajustarCanvas).observe(canvas);
    window.addEventListener('resize', ajustarCanvas);

    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entries) {
        visivel = entries[0] ? entries[0].isIntersecting : true;
      }, { threshold: 0.05 }).observe(canvas);
    }

    function atualizarEspectro(metal) {
      var bar = document.getElementById('atq-ft-spec-bar');
      var nmEl = document.getElementById('atq-ft-nm');
      if (!bar || !nmEl) return;
      if (!metal) {
        bar.innerHTML = '';
        nmEl.textContent = 'Sem amostra';
        return;
      }
      nmEl.textContent = 'Pico principal: ' + metal.nm + ' nm';
      bar.innerHTML = metal.linhasNm.map(function (lam) {
        var pct = Math.max(2, Math.min(98, ((lam - 390) / (770 - 390)) * 100));
        var c = nmParaCorHex(lam);
        return '<span class="atq-ft-spec-line" style="left:' + pct.toFixed(1) + '%;background:' + c + ';color:' + c + ';" title="' + lam + ' nm"></span>';
      }).join('');
    }

    function atualizarPainelInfo() {
      var infoEl = document.getElementById('atq-ft-info');
      var hudMetal = document.getElementById('atq-ft-hud-metal');
      var hudTemp = document.getElementById('atq-ft-hud-temp');
      var btns = Array.from(sec.querySelectorAll('.atq-ft-mbtn'));

      hudTemp.textContent = arAberto ? '~1.500 °C · Ar Aberto' : '~900 °C · Ar Fechado';

      if (modoMisterio && misterioAlvo) {
        hudMetal.textContent = misterioAcertou ? ('✅ Acertou: ' + misterioAlvo.nome + ' (' + misterioAlvo.ion + ')') : '🎲 Amostra Misteriosa — Qual é o metal?';
        atualizarEspectro(misterioAlvo);
        btns.forEach(function (b) { b.classList.toggle('ativo', misterioAcertou && b.getAttribute('data-sym') === misterioAlvo.sym); });

        if (!misterioAcertou) {
          infoEl.innerHTML =
            '<div style="font-size:15px;font-weight:800;color:#f5d37a;margin-bottom:6px;">🕵️ Desafio do Teste de Chama</div>' +
            '<p style="margin:0 0 8px;">Observe a cor da chama no bico de Bunsen e as linhas no espectroscópio ao lado. <strong>Clique no botão do metal correto acima</strong> para descobrir se acertou!</p>' +
            (!arAberto ? '<div style="color:#f97316;font-weight:700;">💡 Dica: abra a entrada de ar (Chama Azul) para enxergar a cor real do metal!</div>' : '<div style="opacity:0.82;">Dica: o pico principal está em <strong>' + misterioAlvo.nm + ' nm</strong>.</div>');
          return;
        }
      }

      var m = modoMisterio ? misterioAlvo : metalAtual;
      btns.forEach(function (b) { b.classList.toggle('ativo', Boolean(m) && b.getAttribute('data-sym') === m.sym); });

      if (!m) {
        hudMetal.textContent = arAberto ? '🔥 Chama Oxidante (sem amostra)' : '🔥 Chama Luminosa (sem amostra)';
        atualizarEspectro(null);
        infoEl.innerHTML = '<strong>Alça limpa!</strong> Escolha qualquer metal acima para mergulhar na chama azul e visualizar sua cor de emissão e seu espectro atômico.';
        return;
      }

      hudMetal.textContent = '✨ ' + m.nome + ' (' + m.ion + ') · ' + m.nm + ' nm';
      atualizarEspectro(m);
      var placas = encontrarPlacasDoMetal(m.sym, dadosCampus);
      var placasHtml = placas.length
        ? '<div style="margin-top:10px;font-size:11.5px;font-weight:800;opacity:0.86;">📍 Onde esse metal aparece na escola:</div><div class="atq-ft-placas">' +
            placas.slice(0, 6).map(function (pl) {
              return '<a href="/plaquinha/' + encodeURIComponent(pl.codigo) + '">🧪 ' + esc(pl.codigo) + ' · ' + esc(pl.formula) + '</a>';
            }).join('') +
          '</div>'
        : '';

      infoEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">' +
          '<strong style="font-size:16px;color:' + m.hex + ';">' + m.nome + ' (' + m.ion + ') — ' + m.corNome + '</strong>' +
          '<span style="font-family:\'JetBrains Mono\',monospace;font-size:11.5px;opacity:0.82;">λ = ' + m.nm + ' nm</span>' +
        '</div>' +
        '<p style="margin:0 0 8px;">' + esc(m.explicacao) + '</p>' +
        '<div style="font-size:12.5px;opacity:0.9;">🎆 <strong>Fogos &amp; Cotidiano:</strong> ' + esc(m.fogos) + '</div>' +
        (!arAberto ? '<div style="margin-top:8px;color:#f59e0b;font-size:12px;font-weight:700;">⚠️ Com o ar fechado, a fuligem amarela mascara a cor do metal. Clique em "Ar Aberto" para o teste correto!</div>' : '') +
        placasHtml;
    }

    Array.from(sec.querySelectorAll('.atq-ft-mbtn')).forEach(function (b) {
      b.onclick = function () {
        var sym = b.getAttribute('data-sym');
        var escolhido = METAIS_CHAMA.find(function (x) { return x.sym === sym; });
        if (!escolhido) return;

        if (modoMisterio && misterioAlvo && !misterioAcertou) {
          if (escolhido.sym === misterioAlvo.sym) {
            misterioAcertou = true;
            atualizarPainelInfo();
          } else {
            var infoEl = document.getElementById('atq-ft-info');
            infoEl.innerHTML =
              '<div style="color:#ef4444;font-weight:800;margin-bottom:4px;">❌ Ainda não é ' + escolhido.nome + '!</div>' +
              '<p style="margin:0;">Observe novamente a cor da chama e o pico em <strong>' + misterioAlvo.nm + ' nm</strong> no espectroscópio. Tente outro metal!</p>';
          }
          return;
        }

        modoMisterio = false;
        metalAtual = escolhido;
        alcaProgresso = 0.05;
        alcaAlvo = 1;
        atualizarPainelInfo();
      };
    });

    document.getElementById('atq-ft-air').onclick = function () {
      arAberto = !arAberto;
      this.classList.toggle('ativo', arAberto);
      this.textContent = arAberto ? '💨 Ar Aberto (Chama Azul)' : '🟠 Ar Fechado (Chama Amarela)';
      atualizarPainelInfo();
    };

    document.getElementById('atq-ft-limpar').onclick = function () {
      modoMisterio = false;
      misterioAlvo = null;
      metalAtual = null;
      alcaAlvo = 0;
      atualizarPainelInfo();
    };

    document.getElementById('atq-ft-misterio').onclick = function () {
      var anterior = misterioAlvo ? misterioAlvo.sym : '';
      var opcoes = METAIS_CHAMA.filter(function (x) { return x.sym !== anterior; });
      misterioAlvo = opcoes[Math.floor(Math.random() * opcoes.length)];
      modoMisterio = true;
      misterioAcertou = false;
      arAberto = true;
      var btnAr = document.getElementById('atq-ft-air');
      btnAr.classList.add('ativo');
      btnAr.textContent = '💨 Ar Aberto (Chama Azul)';
      alcaProgresso = 0.05;
      alcaAlvo = 1;
      atualizarPainelInfo();
    };

    atualizarPainelInfo();

    // Loop 60fps do Bico de Bunsen + Particulas Volumetricas + Faiscas
    var t0 = performance.now();
    function renderChama(agora) {
      requestAnimationFrame(renderChama);
      if (!visivel) return;
      var t = (agora - t0) * 0.001;
      var w = canvas.clientWidth, h = canvas.clientHeight;
      if (w < 20 || h < 20) return;

      alcaProgresso += (alcaAlvo - alcaProgresso) * 0.085;
      var mAtivo = modoMisterio ? misterioAlvo : metalAtual;
      var intensidadeMetal = (mAtivo && arAberto) ? Math.max(0, (alcaProgresso - 0.35) / 0.65) : 0;

      ctx.clearRect(0, 0, w, h);

      var cx = w * 0.5;
      var topoTubo = h * 0.69;

      // Halo luminoso no fundo reagindo a cor do metal
      var haloCor = mAtivo && intensidadeMetal > 0.1
        ? 'rgba(' + mAtivo.corBase[0] + ',' + mAtivo.corBase[1] + ',' + mAtivo.corBase[2] + ',' + (0.28 * intensidadeMetal).toFixed(3) + ')'
        : (arAberto ? 'rgba(56,145,255,0.16)' : 'rgba(255,168,38,0.22)');
      var gHalo = ctx.createRadialGradient(cx, topoTubo - 62, 8, cx, topoTubo - 62, 145);
      gHalo.addColorStop(0, haloCor);
      gHalo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gHalo;
      ctx.fillRect(0, 0, w, h);

      // Gerar particulas da chama
      for (var n = 0; n < 4; n++) {
        var rBase = arAberto ? [45, 135, 255] : [255, 145, 20];
        var rTop  = arAberto ? [120, 210, 255] : [255, 232, 110];
        if (mAtivo && intensidadeMetal > 0.05) {
          rBase = [
            Math.round(rBase[0] + (mAtivo.corBase[0] - rBase[0]) * intensidadeMetal),
            Math.round(rBase[1] + (mAtivo.corBase[1] - rBase[1]) * intensidadeMetal),
            Math.round(rBase[2] + (mAtivo.corBase[2] - rBase[2]) * intensidadeMetal)
          ];
          rTop = [
            Math.round(rTop[0] + (mAtivo.corTopo[0] - rTop[0]) * intensidadeMetal),
            Math.round(rTop[1] + (mAtivo.corTopo[1] - rTop[1]) * intensidadeMetal),
            Math.round(rTop[2] + (mAtivo.corTopo[2] - rTop[2]) * intensidadeMetal)
          ];
        }
        particulas.push({
          x: cx + (Math.random() - 0.5) * 18,
          y: topoTubo - 4,
          vx: (Math.random() - 0.5) * 0.55,
          vy: -(2.4 + Math.random() * 2.5),
          life: 1.0,
          decay: 0.022 + Math.random() * 0.016,
          size: 10 + Math.random() * 14,
          c1: rBase,
          c2: rTop
        });
      }

      // Faiscas extras quando o ferro (ou qualquer metal no inicio) queima
      if (mAtivo && intensidadeMetal > 0.5 && (mAtivo.faiscas || Math.random() < 0.25)) {
        var qtdF = mAtivo.faiscas ? 3 : 1;
        for (var f = 0; f < qtdF; f++) {
          faiscas.push({
            x: cx + (Math.random() - 0.5) * 14,
            y: topoTubo - 48 + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * (mAtivo.faiscas ? 4.4 : 2.0),
            vy: -(1.4 + Math.random() * (mAtivo.faiscas ? 4.2 : 2.6)),
            life: 1.0,
            cor: mAtivo.hex
          });
        }
      }

      // Desenhar chama com blend additive (brilho realista)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var i = particulas.length - 1; i >= 0; i--) {
        var p = particulas[i];
        p.x += p.vx + Math.sin(t * 7 + p.y * 0.06) * 0.32;
        p.y += p.vy;
        p.life -= p.decay;
        if (p.life <= 0) { particulas.splice(i, 1); continue; }
        var ratio = 1 - p.life;
        var cr = Math.round(p.c1[0] + (p.c2[0] - p.c1[0]) * ratio);
        var cg = Math.round(p.c1[1] + (p.c2[1] - p.c1[1]) * ratio);
        var cb = Math.round(p.c1[2] + (p.c2[2] - p.c1[2]) * ratio);
        var rad = p.size * (0.35 + p.life * 0.9);
        var gr = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, rad);
        gr.addColorStop(0, 'rgba(' + cr + ',' + cg + ',' + cb + ',' + (p.life * 0.55).toFixed(3) + ')');
        gr.addColorStop(1, 'rgba(' + cr + ',' + cg + ',' + cb + ',0)');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cone interno azul caracteristico do bico de Bunsen
      if (arAberto) {
        var wobble = Math.sin(t * 14) * 1.6;
        var gCone = ctx.createLinearGradient(cx, topoTubo, cx, topoTubo - 58);
        gCone.addColorStop(0, 'rgba(65,180,255,0.85)');
        gCone.addColorStop(0.65, 'rgba(130,225,255,0.55)');
        gCone.addColorStop(1, 'rgba(130,225,255,0)');
        ctx.fillStyle = gCone;
        ctx.beginPath();
        ctx.moveTo(cx - 11, topoTubo);
        ctx.quadraticCurveTo(cx - 6, topoTubo - 32, cx + wobble, topoTubo - 58);
        ctx.quadraticCurveTo(cx + 6, topoTubo - 32, cx + 11, topoTubo);
        ctx.closePath();
        ctx.fill();
      }

      // Faiscas
      for (var k = faiscas.length - 1; k >= 0; k--) {
        var sp = faiscas[k];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.08;
        sp.life -= 0.028;
        if (sp.life <= 0) { faiscas.splice(k, 1); continue; }
        ctx.globalAlpha = sp.life;
        ctx.strokeStyle = sp.cor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sp.x, sp.y);
        ctx.lineTo(sp.x - sp.vx * 2.2, sp.y - sp.vy * 2.2);
        ctx.stroke();
      }
      ctx.restore();

      // Desenhar alca de platina entrando na chama pela direita
      if (alcaProgresso > 0.02) {
        var tipX = cx + 135 - alcaProgresso * 133;
        var tipY = topoTubo - 46 + Math.sin(t * 3) * 1.2;
        ctx.save();
        // Cabo isolante
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tipX + 95, tipY + 26);
        ctx.lineTo(tipX + 185, tipY + 52);
        ctx.stroke();
        // Fio de platina/nicromo
        ctx.strokeStyle = intensidadeMetal > 0.4 ? '#fde68a' : '#cbd5e1';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(tipX + 8, tipY + 2);
        ctx.lineTo(tipX + 96, tipY + 26);
        ctx.stroke();
        // Argola incandescente na ponta
        ctx.strokeStyle = intensidadeMetal > 0.3 && mAtivo ? mAtivo.hex : '#e2e8f0';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(tipX, tipY, 5.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Desenhar o Bico de Bunsen metalico realista
      var gTubo = ctx.createLinearGradient(cx - 14, 0, cx + 14, 0);
      gTubo.addColorStop(0, '#475569');
      gTubo.addColorStop(0.35, '#cbd5e1');
      gTubo.addColorStop(0.7, '#94a3b8');
      gTubo.addColorStop(1, '#334155');
      ctx.fillStyle = gTubo;
      ctx.fillRect(cx - 13, topoTubo, 26, h * 0.22);

      // Bocal superior
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(cx - 15, topoTubo - 3, 30, 5);

      // Colarinho regulador de ar (abre/fecha)
      ctx.fillStyle = '#64748b';
      ctx.fillRect(cx - 16, topoTubo + h * 0.14, 32, 16);
      ctx.fillStyle = arAberto ? '#0f172a' : '#94a3b8';
      ctx.beginPath();
      ctx.ellipse(cx, topoTubo + h * 0.14 + 8, arAberto ? 6 : 2, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Entrada lateral de gas
      ctx.fillStyle = '#b45309';
      ctx.fillRect(cx - 42, topoTubo + h * 0.17, 28, 7);

      // Base pesada do bico de Bunsen
      var baseY = topoTubo + h * 0.21;
      var gBase = ctx.createLinearGradient(cx - 56, baseY, cx + 56, baseY);
      gBase.addColorStop(0, '#1e293b');
      gBase.addColorStop(0.5, '#64748b');
      gBase.addColorStop(1, '#0f172a');
      ctx.fillStyle = gBase;
      ctx.beginPath();
      ctx.moveTo(cx - 56, baseY + 18);
      ctx.lineTo(cx - 34, baseY);
      ctx.lineTo(cx + 34, baseY);
      ctx.lineTo(cx + 56, baseY + 18);
      ctx.closePath();
      ctx.fill();
    }
    requestAnimationFrame(renderChama);
  }

  // ==================== 2. SCANNER DE ROTULOS COM IA ====================
  function comprimirImagemParaBase64(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('Falha ao ler arquivo')); };
      reader.onload = function (ev) {
        var img = new Image();
        img.onerror = function () { reject(new Error('Imagem inválida')); };
        img.onload = function () {
          var maxDim = 1080;
          var w = img.width, h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) { h = Math.round(h * (maxDim / w)); w = maxDim; }
            else { w = Math.round(w * (maxDim / h)); h = maxDim; }
          }
          var c = document.createElement('canvas');
          c.width = w; c.height = h;
          var ctx = c.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          var dataUrl = c.toDataURL('image/jpeg', 0.82);
          resolve({ dataUrl: dataUrl, base64: dataUrl.split(',')[1], mimeType: 'image/jpeg' });
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function montarScannerRotulos(container) {
    var sec = document.createElement('section');
    sec.id = 'atq-scanner-rotulo';
    sec.className = 'card atq-lab-mod atq-visivel';
    sec.innerHTML =
      '<div class="atq-lab-kicker">📷 VISÃO COMPUTACIONAL + QUÍMICA INORGÂNICA</div>' +
      '<h2 class="atq-lab-title">Scanner de Rótulos com IA</h2>' +
      '<p class="atq-lab-sub">Fotografe a lista de ingredientes de qualquer produto (refrigerante, creme dental, shampoo, limpeza ou salgadinho). A IA lê os ingredientes e códigos INS e avisa na hora se alguma substância tem <strong>plaquinha física na escola</strong>!</p>' +
      '<div class="atq-sc-layout">' +
        '<div class="atq-sc-drop">' +
          '<div class="atq-sc-preview-wrap" id="atq-sc-prev-wrap">' +
            '<img id="atq-sc-prev-img" alt="Prévia do rótulo">' +
            '<div class="atq-sc-laser"></div>' +
          '</div>' +
          '<input type="file" id="atq-sc-cam-input" accept="image/*" capture="environment" style="display:none;">' +
          '<input type="file" id="atq-sc-gal-input" accept="image/*" style="display:none;">' +
          '<div class="atq-sc-actions">' +
            '<button type="button" id="atq-sc-btn-cam" class="btn btn-primary">📷 Tirar Foto do Rótulo</button>' +
            '<button type="button" id="atq-sc-btn-gal" class="btn">🖼️ Escolher da Galeria</button>' +
          '</div>' +
          '<div style="font-size:11.5px;font-weight:700;opacity:0.8;text-align:left;margin-bottom:5px;">Ou digite/cole ingredientes (ou teste um exemplo real):</div>' +
          '<textarea id="atq-sc-text" class="atq-sc-textarea" placeholder="Ex.: Água gaseificada, acidulante INS 338, fluoreto de sódio, carbonato de cálcio..."></textarea>' +
          '<div class="atq-sc-chips" id="atq-sc-chips">' +
            EXEMPLOS_ROTULO.map(function (ex, i) {
              return '<button type="button" class="atq-sc-chip" data-ex="' + i + '">' + ex.label + '</button>';
            }).join('') +
          '</div>' +
          '<button type="button" id="atq-sc-run-text" class="btn btn-primary" style="width:100%;">🔬 Analisar Ingredientes</button>' +
        '</div>' +
        '<div class="atq-sc-res" id="atq-sc-res">' +
          '<div style="text-align:center;padding:28px 12px;opacity:0.82;">' +
            '<div style="font-size:34px;margin-bottom:8px;">🧴🔍</div>' +
            '<strong style="display:block;font-size:15px;margin-bottom:6px;">Pronto para escanear um rótulo</strong>' +
            '<span style="font-size:12.5px;">Tire foto dos ingredientes ou clique em um dos 4 exemplos reais ao lado para ver a IA identificar Ácidos, Bases, Sais e Óxidos em segundos.</span>' +
          '</div>' +
        '</div>' +
      '</div>';

    container.appendChild(sec);

    var camInput = document.getElementById('atq-sc-cam-input');
    var galInput = document.getElementById('atq-sc-gal-input');
    var prevWrap = document.getElementById('atq-sc-prev-wrap');
    var prevImg = document.getElementById('atq-sc-prev-img');
    var textEl = document.getElementById('atq-sc-text');
    var resEl = document.getElementById('atq-sc-res');
    var analisando = false;

    function renderResultado(data) {
      if (!data || data.ok === false) {
        resEl.innerHTML = '<div style="color:#ef4444;font-weight:700;">❌ ' + esc((data && data.erro) || 'Não foi possível concluir a análise.') + '</div>';
        return;
      }
      var subs = Array.isArray(data.substancias) ? data.substancias : [];
      var itensHtml = subs.length
        ? subs.map(function (s) {
            var cor = CORES_CLASSE[s.classe] || { hex: '#c89b3c', bg: 'rgba(200,155,60,0.16)' };
            var placas = Array.isArray(s.plaquinhasCampus) ? s.plaquinhasCampus : [];
            var matchHtml = placas.length
              ? '<div class="atq-sc-match">' +
                  '<span>🏆 <strong>Tem plaquinha na escola!</strong> (' + esc(placas[0].zona) + ')</span>' +
                  '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                    '<a href="/plaquinha/' + encodeURIComponent(placas[0].codigo) + '" class="btn btn-primary" style="padding:4px 9px;font-size:11px;text-decoration:none;">Ficha ' + esc(placas[0].codigo) + ' →</a>' +
                    '<a href="/mapa?guiar=' + encodeURIComponent(placas[0].codigo) + '" class="btn" style="padding:4px 8px;font-size:11px;text-decoration:none;">🧭 GPS</a>' +
                  '</div>' +
                '</div>'
              : '';
            return '<div class="atq-sc-item">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
                '<strong>' + esc(s.nome) + (s.formula ? ' <span style="font-family:\'JetBrains Mono\',monospace;opacity:0.85;">(' + esc(s.formula) + ')</span>' : '') + '</strong>' +
                '<span style="font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:999px;background:' + cor.bg + ';color:' + cor.hex + ';border:1px solid ' + cor.hex + ';">' + esc(s.classe) + '</span>' +
              '</div>' +
              '<div style="font-size:12.5px;opacity:0.88;margin-top:4px;">' + esc(s.funcaoNoProduto) + '</div>' +
              matchHtml +
            '</div>';
          }).join('')
        : '<div style="margin-top:10px;font-size:13px;opacity:0.85;">Nenhuma substância inorgânica detectada nesta entrada.</div>';

      resEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">' +
          '<strong style="font-size:17px;">' + esc(data.produto || 'Resultado da Análise') + '</strong>' +
          '<span style="font-size:10.5px;font-weight:800;padding:3px 9px;border-radius:999px;border:1px solid rgba(200,162,77,0.48);">⚡ ' + esc(data.fonte || 'IA') + '</span>' +
        '</div>' +
        '<p style="margin:0 0 8px;font-size:13px;line-height:1.48;opacity:0.9;">' + esc(data.resumo) + '</p>' +
        itensHtml +
        (data.dicaSeguranca ? '<div style="margin-top:12px;padding:10px 12px;border-radius:10px;border:1px solid rgba(200,162,77,0.34);font-size:12px;line-height:1.45;">💡 ' + esc(data.dicaSeguranca) + '</div>' : '');
    }

    function enviarParaAnalise(payload) {
      if (analisando) return;
      analisando = true;
      prevWrap.classList.add('scanning');
      resEl.innerHTML =
        '<div style="text-align:center;padding:36px 12px;">' +
          '<div style="font-size:30px;margin-bottom:8px;">🔬</div>' +
          '<strong>Analisando rótulo com IA...</strong>' +
          '<div style="font-size:12px;opacity:0.8;margin-top:4px;">Identificando ácidos, bases, sais, óxidos e cruzando com as 38 plaquinhas da escola.</div>' +
        '</div>';

      fetch('/api/scanner-rotulo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (r) { return r.json(); })
        .then(renderResultado)
        .catch(function () {
          resEl.innerHTML = '<div style="color:#ef4444;font-weight:700;">❌ Erro de conexão com o servidor. Tente novamente em alguns segundos.</div>';
        })
        .finally(function () {
          analisando = false;
          prevWrap.classList.remove('scanning');
        });
    }

    function processarArquivo(file) {
      if (!file) return;
      comprimirImagemParaBase64(file)
        .then(function (img) {
          prevImg.src = img.dataUrl;
          prevWrap.style.display = 'block';
          enviarParaAnalise({ imagemBase64: img.base64, mimeType: img.mimeType, textoManual: textEl.value.trim() });
        })
        .catch(function (err) {
          resEl.innerHTML = '<div style="color:#ef4444;font-weight:700;">❌ ' + esc(err.message) + '</div>';
        });
    }

    document.getElementById('atq-sc-btn-cam').onclick = function () { camInput.value = ''; camInput.click(); };
    document.getElementById('atq-sc-btn-gal').onclick = function () { galInput.value = ''; galInput.click(); };
    camInput.onchange = function () { if (camInput.files && camInput.files[0]) processarArquivo(camInput.files[0]); };
    galInput.onchange = function () { if (galInput.files && galInput.files[0]) processarArquivo(galInput.files[0]); };

    Array.from(sec.querySelectorAll('.atq-sc-chip')).forEach(function (b) {
      b.onclick = function () {
        var ex = EXEMPLOS_ROTULO[Number(b.getAttribute('data-ex'))];
        if (!ex) return;
        prevWrap.style.display = 'none';
        textEl.value = ex.texto;
        enviarParaAnalise({ textoManual: ex.texto });
      };
    });

    document.getElementById('atq-sc-run-text').onclick = function () {
      var txt = textEl.value.trim();
      if (!txt) {
        textEl.focus();
        resEl.innerHTML = '<div style="color:#f59e0b;font-weight:700;">Digite os ingredientes ou clique em um dos exemplos acima (ou tire uma foto do rótulo).</div>';
        return;
      }
      enviarParaAnalise({ textoManual: txt });
    };
  }

  function iniciar() {
    if (document.getElementById('atq-teste-chama')) return;
    injetarEstilos();
    var main = document.querySelector('main') || document.body;
    fetch('/api/extras-dados')
      .then(function (r) { return r.ok ? r.json() : []; })
      .catch(function () { return []; })
      .then(function (dados) {
        montarTesteDeChama(main, dados);
        montarScannerRotulos(main);
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();