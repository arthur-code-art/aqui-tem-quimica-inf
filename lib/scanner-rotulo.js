const fs = require('fs');
const path = require('path');
const https = require('https');

function norm(txt) {
  const sub = { '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9' };
  return String(txt || '')
    .replace(/[₀-₉]/g, (c) => sub[c])
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normFormula(f) {
  const sub = { '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9' };
  return String(f || '').replace(/[₀-₉]/g, (c) => sub[c]).replace(/\s+/g, '');
}

function carregarDados() {
  const p = path.join(process.cwd(), 'data', 'substancias.json');
  if (!fs.existsSync(p)) return [];
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

const DICIONARIO_ROTULOS = [
  { termos: ['acido fosforico', 'ins 338', 'e338', 'h3po4', 'phosphoric acid'], nome: 'Ácido fosfórico', formula: 'H3PO4', classe: 'Ácido', funcaoNoProduto: 'Acidulante que regula o pH e dá o toque ácido característico' },
  { termos: ['acido citrico', 'ins 330', 'e330', 'c6h8o7', 'citric acid'], nome: 'Ácido cítrico', formula: 'C6H8O7', classe: 'Ácido', funcaoNoProduto: 'Acidulante, conservante e antioxidante natural' },
  { termos: ['acido carbonico', 'agua gaseificada', 'dioxido de carbono', 'gas carbonico', 'ins 290', 'co2', 'h2co3'], nome: 'Dióxido de carbono / Ácido carbônico', formula: 'CO2', classe: 'Óxido', funcaoNoProduto: 'Responsável pela gaseificação e efervescência (forma H₂CO₃ em água)' },
  { termos: ['acido acetico', 'vinagre', 'ins 260', 'ch3cooh'], nome: 'Ácido acético', formula: 'CH3COOH', classe: 'Ácido', funcaoNoProduto: 'Conservante e regulador de acidez em molhos e conservas' },
  { termos: ['acido ascorbico', 'vitamina c', 'ins 300', 'e300', 'c6h8o6'], nome: 'Ácido ascórbico', formula: 'C6H8O6', classe: 'Ácido', funcaoNoProduto: 'Antioxidante que evita a oxidação e escurecimento do produto' },
  { termos: ['lauril sulfato de sodio', 'dodecil sulfato de sodio', 'sodium lauryl sulfate', 'sodium laureth sulfate', 'lauril eter sulfato'], nome: 'Dodecil sulfato de sódio (Lauril)', formula: 'C12H25NaO4S', classe: 'Sal', funcaoNoProduto: 'Tensoativo aniônico responsável pela espuma e remoção de gorduras' },
  { termos: ['fluoreto de sodio', 'sodium fluoride', 'monofluorfosfato', 'naf'], nome: 'Fluoreto de sódio', formula: 'NaF', classe: 'Sal', funcaoNoProduto: 'Fortalece o esmalte dentário na prevenção de cáries' },
  { termos: ['carbonato de calcio', 'calcium carbonate', 'ins 170', 'caco3'], nome: 'Carbonato de cálcio', formula: 'CaCO3', classe: 'Sal', funcaoNoProduto: 'Abrasivo suave para limpeza ou fonte mineral de cálcio' },
  { termos: ['bicarbonato de sodio', 'sodium bicarbonate', 'ins 500ii', 'ins 500', 'nahco3'], nome: 'Bicarbonato de sódio', formula: 'NaHCO3', classe: 'Sal', funcaoNoProduto: 'Fermento químico, regulador de acidez ou agente abrasivo suave' },
  { termos: ['carbonato de sodio', 'barrilha', 'sodium carbonate', 'ins 500i', 'na2co3'], nome: 'Carbonato de sódio', formula: 'Na2CO3', classe: 'Sal', funcaoNoProduto: 'Alcalinizante que potencializa detergentes e regula o pH' },
  { termos: ['cloreto de sodio', 'sal refinado', 'sal marinho', 'sodium chloride', 'nacl'], nome: 'Cloreto de sódio', formula: 'NaCl', classe: 'Sal', funcaoNoProduto: 'Realçador de sabor, conservante ou espessante em shampoos' },
  { termos: ['hipoclorito de sodio', 'agua sanitaria', 'cloro ativo', 'naclo'], nome: 'Hipoclorito de sódio', formula: 'NaClO', classe: 'Sal', funcaoNoProduto: 'Agente oxidante desinfetante e alvejante' },
  { termos: ['hidroxido de sodio', 'soda caustica', 'sodium hydroxide', 'naoh', 'ins 524'], nome: 'Hidróxido de sódio', formula: 'NaOH', classe: 'Base', funcaoNoProduto: 'Regulador de pH alcalino e agente saponificante' },
  { termos: ['hidroxido de magnesio', 'leite de magnesia', 'magnesium hydroxide', 'mg(oh)2'], nome: 'Hidróxido de magnésio', formula: 'Mg(OH)2', classe: 'Base', funcaoNoProduto: 'Antiácido estomacal ou neutralizante alcalino suave' },
  { termos: ['hidroxido de aluminio', 'aluminum hydroxide', 'al(oh)3'], nome: 'Hidróxido de alumínio', formula: 'Al(OH)3', classe: 'Base', funcaoNoProduto: 'Antiácido, opacificante ou estabilizante mineral' },
  { termos: ['hidroxido de calcio', 'cal hidratada', 'calcium hydroxide', 'ca(oh)2'], nome: 'Hidróxido de cálcio', formula: 'Ca(OH)2', classe: 'Base', funcaoNoProduto: 'Regulador alcalino e agente de firmeza em alimentos' },
  { termos: ['dioxido de titanio', 'titanium dioxide', 'ci 77891', 'ins 171', 'tio2'], nome: 'Dióxido de titânio', formula: 'TiO2', classe: 'Óxido', funcaoNoProduto: 'Pigmento branco brilhante ou filtro solar físico contra raios UV' },
  { termos: ['dioxido de silicio', 'silica hidratada', 'hydrated silica', 'silica', 'ins 551', 'sio2'], nome: 'Dióxido de silício (Sílica)', formula: 'SiO2', classe: 'Óxido', funcaoNoProduto: 'Antiumectante (evita empedrar) ou abrasivo suave em cremes dentais' },
  { termos: ['oxido de zinco', 'zinc oxide', 'ci 77947', 'zno'], nome: 'Óxido de zinco', formula: 'ZnO', classe: 'Óxido', funcaoNoProduto: 'Protetor solar físico, antisséptico e calmante dermatológico' },
  { termos: ['oxido de ferro', 'iron oxide', 'ci 77491', 'ci 77492', 'fe2o3'], nome: 'Óxido de ferro(III)', formula: 'Fe2O3', classe: 'Óxido', funcaoNoProduto: 'Pigmento mineral estável (tons terrosos, avermelhados ou amarelos)' },
  { termos: ['cloreto de potassio', 'potassium chloride', 'ins 508', 'kcl'], nome: 'Cloreto de potássio', formula: 'KCl', classe: 'Sal', funcaoNoProduto: 'Substituto de sódio ou repositor eletrolítico' },
  { termos: ['sulfato de calcio', 'calcium sulfate', 'ins 516', 'caso4'], nome: 'Sulfato de cálcio', formula: 'CaSO4', classe: 'Sal', funcaoNoProduto: 'Coagulante, regulador de massa e fonte de cálcio' },
  { termos: ['cloreto de calcio', 'calcium chloride', 'ins 509', 'cacl2'], nome: 'Cloreto de cálcio', formula: 'CaCl2', classe: 'Sal', funcaoNoProduto: 'Agente de firmeza em conservas e coagulação de queijos' },
  { termos: ['peroxido de hidrogenio', 'agua oxigenada', 'hydrogen peroxide', 'h2o2'], nome: 'Peróxido de hidrogênio', formula: 'H2O2', classe: 'Óxido', funcaoNoProduto: 'Agente clareador e antisséptico oxidante' },
  { termos: ['agua purificada', 'agua potavel', 'agua deionizada', 'aqua', 'water', 'h2o'], nome: 'Água', formula: 'H2O', classe: 'Óxido', funcaoNoProduto: 'Solvente principal onde os demais ingredientes se dissolvem' }
];

function vincularCampus(substancias, dadosCampus) {
  return (substancias || []).map((item) => {
    const fItem = normFormula(item.formula || '');
    const nItem = norm(item.nome || '');
    let match = null;

    for (const s of dadosCampus) {
      const fSub = normFormula(s.formula);
      const nSub = norm(s.nomeIupac);
      const pops = (s.nomesPopulares || []).map(norm);
      if (fItem && fSub && fItem.toLowerCase() === fSub.toLowerCase()) { match = s; break; }
      if (nItem && (nItem.includes(nSub) || nSub.includes(nItem))) { match = s; break; }
      if (nItem && pops.some((p) => p.length >= 4 && (nItem.includes(p) || p.includes(nItem)))) { match = s; break; }
    }

    return {
      nome: String(item.nome || 'Substância identificada').trim(),
      formula: String(item.formula || (match ? match.formula : '')).trim(),
      classe: String(item.classe || (match ? match.classe : 'Sal')).trim(),
      funcaoNoProduto: String(item.funcaoNoProduto || 'Componente químico presente na formulação.').trim(),
      plaquinhasCampus: match
        ? (match.ocorrencias || []).map((o) => ({ codigo: o.codigo, zona: o.zona, localExato: o.localExato }))
        : []
    };
  });
}

function analisarTextoLocal(texto, dadosCampus) {
  const q = norm(texto);
  const encontradas = [];
  const vistas = new Set();

  for (const reg of DICIONARIO_ROTULOS) {
    const bateu = reg.termos.some((t) => {
      if (t.length <= 4) {
        return new RegExp('(^|[^a-z0-9])' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z0-9])').test(q);
      }
      return q.includes(t);
    });
    if (bateu && !vistas.has(reg.formula)) {
      vistas.add(reg.formula);
      encontradas.push({
        nome: reg.nome,
        formula: reg.formula,
        classe: reg.classe,
        funcaoNoProduto: reg.funcaoNoProduto
      });
    }
  }

  // Tambem busca diretamente na base da escola
  for (const s of dadosCampus) {
    const f = normFormula(s.formula);
    if (vistas.has(f)) continue;
    const nSub = norm(s.nomeIupac);
    if (nSub.length >= 5 && q.includes(nSub)) {
      vistas.add(f);
      encontradas.push({
        nome: s.nomeIupac,
        formula: s.formula,
        classe: s.classe,
        funcaoNoProduto: 'Substância inorgânica identificada diretamente nos ingredientes.'
      });
    }
  }

  const enriquecidas = vincularCampus(encontradas, dadosCampus);
  const comPlaca = enriquecidas.filter((x) => x.plaquinhasCampus.length > 0).length;

  let dica = 'Leia sempre a lista de ingredientes e os códigos INS — muitos aditivos do cotidiano são ácidos, bases, sais e óxidos estudados em Química Inorgânica.';
  if (vistas.has('NaClO')) {
    dica = '⚠️ Atenção: este produto contém hipoclorito de sódio (NaClO). NUNCA misture com vinagre, ácidos ou amônia, pois libera gases tóxicos (Cl₂ ou cloraminas).';
  }

  return {
    ok: true,
    fonte: 'Analisador Químico Local',
    produto: 'Análise da lista de ingredientes',
    resumo: enriquecidas.length
      ? `Identificamos ${enriquecidas.length} substância(s) inorgânica(s) na lista${comPlaca ? ` — e ${comPlaca} delas têm plaquinha física na escola!` : '.'}`
      : 'Não encontramos compostos inorgânicos comuns nesse trecho. Tente digitar os nomes dos ingredientes ou códigos INS (ex.: ácido fosfórico, fluoreto de sódio, INS 330, sílica).',
    substancias: enriquecidas,
    dicaSeguranca: dica
  };
}

function reqHttpsJson(urlStr, bodyObj, timeoutMs) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const payload = JSON.stringify(bodyObj);
    const req = https.request({
      hostname: u.hostname,
      path: u.pathname + u.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
        'User-Agent': 'AquiTemQuimicaScanner/1.0'
      }
    }, (res) => {
      let data = '';
      res.on('data', (c) => { data += c; });
      res.on('end', () => {
        try { resolve({ status: res.statusCode, json: JSON.parse(data) }); }
        catch { resolve({ status: res.statusCode, json: null }); }
      });
    });
    req.on('error', reject);
    req.setTimeout(timeoutMs || 26000, () => { req.destroy(); reject(new Error('timeout')); });
    req.write(payload);
    req.end();
  });
}

async function chamarGeminiScanner(apiKey, imagemBase64, mimeType, textoManual, dadosCampus) {
  const listaCampus = dadosCampus.map((s) => `${s.nomeIupac} (${s.formula})`).join(', ');
  const prompt = `Você é o Scanner Químico IA do projeto "AQUI TEM QUÍMICA!" (1º Ano de Informática · UFCIMG — Escola de Aplicação, Divinópolis-MG).
Analise ${imagemBase64 ? 'a imagem do rótulo/embalagem enviada' : 'a lista de ingredientes enviada'} e identifique as substâncias INORGÂNICAS (Ácidos, Bases, Sais e Óxidos) presentes — incluindo tradução de códigos INS/E (ex.: INS 338 = ácido fosfórico, INS 330 = ácido cítrico, CI 77891 = dióxido de titânio, INS 551 = dióxido de silício, INS 500 = bicarbonato/carbonato de sódio).
Substâncias que existem nas plaquinhas da escola para referência: ${listaCampus}.

Responda EXCLUSIVAMENTE com um JSON válido (sem markdown, sem comentários) exatamente neste formato:
{
  "produto": "Nome curto do produto identificado",
  "resumo": "Resumo didático de 1 a 2 frases em português do Brasil",
  "substancias": [
    {
      "nome": "Nome em português",
      "formula": "Fórmula química padrão (ex: H3PO4, NaF, CaCO3, TiO2, NaClO, H2O)",
      "classe": "Ácido | Base | Sal | Óxido",
      "funcaoNoProduto": "Para que serve neste produto (1 frase curta)"
    }
  ],
  "dicaSeguranca": "1 frase curta de curiosidade ou alerta de segurança química"
}
Se a imagem estiver ilegível ou não for um rótulo/produto, explique no campo "resumo" e deixe "substancias": [].`;

  const parts = [{ text: prompt }];
  if (textoManual) {
    parts.push({ text: 'Ingredientes informados pelo usuário:\n' + textoManual.slice(0, 2000) });
  }
  if (imagemBase64) {
    parts.push({
      inlineData: {
        mimeType: mimeType || 'image/jpeg',
        data: imagemBase64
      }
    });
  }

  const modelos = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.0-flash-lite'];
  for (const modelo of modelos) {
    const genConfig = { temperature: 0.25, maxOutputTokens: 1200 };
    if (modelo.startsWith('gemini-2.5')) {
      genConfig.thinkingConfig = { thinkingBudget: 0 };
    }
    const body = { contents: [{ role: 'user', parts }], generationConfig: genConfig };
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent?key=${encodeURIComponent(apiKey)}`;
      let r = await reqHttpsJson(url, body, 26000);
      if (r.status === 400 && body.generationConfig.thinkingConfig) {
        delete body.generationConfig.thinkingConfig;
        r = await reqHttpsJson(url, body, 26000);
      }
      const cand = r.json && r.json.candidates && r.json.candidates[0];
      const txt = cand && cand.content && cand.content.parts &&
        cand.content.parts.map((p) => p.text || '').join('').trim();

      if (r.status === 200 && txt) {
        const mJson = txt.match(/\{[\s\S]*\}/);
        if (mJson) {
          const parsed = JSON.parse(mJson[0]);
          const subs = vincularCampus(Array.isArray(parsed.substancias) ? parsed.substancias : [], dadosCampus);
          return {
            ok: true,
            fonte: imagemBase64 ? 'IA Gemini Vision' : 'IA Gemini',
            produto: String(parsed.produto || 'Produto analisado').trim(),
            resumo: String(parsed.resumo || 'Análise concluída com sucesso.').trim(),
            substancias: subs,
            dicaSeguranca: String(parsed.dicaSeguranca || 'Projeto educativo e observacional: nunca misture produtos químicos domésticos.').trim()
          };
        }
      }
    } catch {}
  }
  return null;
}

module.exports = function registrarScannerRotulo(app) {
  app.post('/api/scanner-rotulo', async (req, res) => {
    try {
      const body = req.body || {};
      let img = String(body.imagemBase64 || '').trim();
      let mime = String(body.mimeType || 'image/jpeg').trim();
      const textoManual = String(body.textoManual || '').trim();

      if (img.startsWith('data:')) {
        const m = img.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
        if (m) { mime = m[1]; img = m[2]; }
      }

      if (!img && !textoManual) {
        return res.status(400).json({ ok: false, erro: 'Envie uma foto do rótulo ou digite os ingredientes.' });
      }
      if (img && img.length > 4_500_000) {
        return res.status(413).json({ ok: false, erro: 'Imagem muito grande. Tente aproximar do rótulo e enviar novamente.' });
      }

      const dadosCampus = carregarDados();
      const apiKey = (process.env.GEMINI_API_KEY || '').trim();

      if (apiKey) {
        const ia = await chamarGeminiScanner(apiKey, img || null, mime, textoManual, dadosCampus);
        if (ia) return res.json(ia);
      }

      if (textoManual) {
        return res.json(analisarTextoLocal(textoManual, dadosCampus));
      }

      return res.json({
        ok: true,
        fonte: 'Modo Local',
        produto: 'Leitura de imagem indisponível no momento',
        resumo: apiKey
          ? 'A IA de visão ficou temporariamente indisponível ou atingiu a cota. Digite/cole os ingredientes abaixo ou teste um dos exemplos reais para análise instantânea!'
          : 'Para ler fotos automaticamente, configure a chave GEMINI_API_KEY no Render. Enquanto isso, digite os ingredientes abaixo ou clique em um dos exemplos reais!',
        substancias: [],
        dicaSeguranca: 'Você pode usar o modo texto ou os botões de exemplos reais sem depender da câmera.'
      });
    } catch {
      return res.status(500).json({ ok: false, erro: 'Erro momentâneo ao analisar o rótulo. Tente novamente.' });
    }
  });
};

if (require.main === module) {
  const dados = carregarDados();
  console.log('\n=== TESTE AUTOMATICO DO SCANNER DE ROTULOS ===');
  const casos = [
    ['Refrigerante Cola', 'Água gaseificada, açúcar, corante caramelo, acidulante INS 338, cafeína'],
    ['Creme Dental', 'Carbonato de cálcio, água, sílica hidratada, lauril sulfato de sódio, fluoreto de sódio, dióxido de titânio'],
    ['Água Sanitária', 'Hipoclorito de sódio 2,5%, hidróxido de sódio, água']
  ];
  for (const [nome, ing] of casos) {
    const r = analisarTextoLocal(ing, dados);
    const placas = r.substancias.reduce((acc, s) => acc + s.plaquinhasCampus.length, 0);
    console.log(`  [OK] ${nome.padEnd(18)} -> ${r.substancias.length} substancias | ${placas} plaquinha(s) vinculadas na escola`);
  }
  console.log('==============================================\n');
}