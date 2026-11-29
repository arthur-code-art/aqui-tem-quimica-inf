const fs = require('fs');
const path = require('path');
const https = require('https');

const DATA_ACESSO = '29 nov. 2026';
const INST_COMPLETA = '1º Ano de Informática · UFCIMG — Escola de Aplicação, Divinópolis (MG)';
const INST_CURTA = 'UFCIMG — Escola de Aplicação';

function normFormula(f) {
  const mapa = { '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9' };
  return String(f || '').replace(/[₀-₉]/g, (c) => mapa[c]).replace(/\s+/g, '');
}

function normTxt(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

const BANCO_QUIMICO = {
  'H2O': {
    cid: 962,
    fisicas: { estado: 'Líquido (a 25 °C e 1 atm)', cor: 'Incolor em pequenas camadas (levemente azulada em grandes volumes)', solubilidade: 'É o solvente universal para compostos polares e iônicos' },
    quimicas: { comportamentoAgua: 'Sofre autoionização discreta (2 H₂O ⇌ H₃O⁺ + OH⁻)', carater: 'Neutro / Anfótero (atua como ácido ou base dependendo do reagente)', condutividade: 'Água pura é má condutora; com íons dissolvidos conduz eletricidade', reacoes: 'Reage com óxidos ácidos formando ácidos e com óxidos básicos formando bases; participa de reações de hidrólise' },
    usoPrincipal: 'Abastecimento humano, agricultura, geração de energia hidrelétrica e solvente industrial universal',
    usos: ['Refrigeração de reatores, caldeiras e sistemas térmicos industriais', 'Produção de hidrogênio verde por eletrólise em projetos de energia limpa', 'Preparo de soluções farmacêuticas injetáveis (água ultrapura)']
  },
  'H2O2': {
    cid: 784,
    fisicas: { estado: 'Líquido (comercializado em solução aquosa)', cor: 'Incolor', solubilidade: 'Totalmente miscível em água em qualquer proporção' },
    quimicas: { comportamentoAgua: 'Permanece majoritariamente molecular com ionização ácida muito fraca', carater: 'Fracamente ácido (pH ≈ 4,5–6,0 em solução)', condutividade: 'Baixa condutividade elétrica em solução aquosa', reacoes: 'Decompõe-se em água e gás oxigênio (2 H₂O₂ → 2 H₂O + O₂), acelerada pela enzima catalase; atua como forte agente oxidante' },
    usoPrincipal: 'Branqueamento de celulose, papel e tecidos e desinfecção hospitalar/antisséptica',
    usos: ['Tratamento de efluentes industriais para oxidar poluentes orgânicos', 'Propulsão de foguetes e satélites (em concentrações elevadas acima de 85%)', 'Desinfecção de embalagens assépticas na indústria de alimentos']
  },
  'CO2': {
    cid: 280,
    fisicas: { estado: 'Gasoso (a 25 °C e 1 atm); sólido como gelo-seco abaixo de -78,5 °C', cor: 'Incolor', solubilidade: 'Moderadamente solúvel em água (~1,45 g/L a 25 °C; aumenta sob pressão)' },
    quimicas: { comportamentoAgua: 'Reage parcialmente com a água formando ácido carbônico (CO₂ + H₂O ⇌ H₂CO₃)', carater: 'Óxido ácido (anidrido carbônico)', condutividade: 'Não conduz como gás; a solução aquosa conduz fracamente pelos íons H⁺ e HCO₃⁻', reacoes: 'Neutraliza bases formando carbonatos (CO₂ + Ca(OH)₂ → CaCO₃ + H₂O); é consumido na fotossíntese vegetal' },
    usoPrincipal: 'Gaseificação de bebidas, refrigeração criogênica (gelo-seco) e combate a incêndios',
    usos: ['Gás de proteção em soldagem industrial (processos MIG/MAG)', 'Extração supercrítica de cafeína na produção de café descafeinado', 'Controle de pH e fertilização atmosférica em estufas agrícolas']
  },
  'H2SO4': {
    cid: 1118,
    fisicas: { estado: 'Líquido oleoso e denso (a 25 °C)', cor: 'Incolor (quando puro) a levemente amarelado (grau industrial)', solubilidade: 'Totalmente miscível em água com intensa liberação de calor (reação fortemente exotérmica)' },
    quimicas: { comportamentoAgua: 'Ioniza-se fortemente em duas etapas liberando íons H⁺ e SO₄²⁻', carater: 'Ácido forte (diprótico)', condutividade: 'Excelente condutor de eletricidade em solução aquosa (eletrólito forte)', reacoes: 'Reage vigorosamente com bases (neutralização), carbonatos e metais; atua como poderoso agente desidratante e oxidante' },
    usoPrincipal: 'Fabricação de fertilizantes fosfatados (superfosfato e sulfato de amônio) e indústria química de base',
    usos: ['Refino de petróleo para remoção de impurezas em combustíveis', 'Decapagem ácida de chapas de aço antes da galvanização na siderurgia', 'Produção de corantes, detergentes sulfonados e pigmento de dióxido de titânio']
  },
  'H3PO4': {
    cid: 1004,
    fisicas: { estado: 'Sólido cristalino quando puro (p.f. 42 °C); comercializado como líquido viscoso em solução 85%', cor: 'Incolor / branco translúcido', solubilidade: 'Altamente solúvel em água' },
    quimicas: { comportamentoAgua: 'Ioniza-se parcialmente em três etapas (H₃PO₄ ⇌ H⁺ + H₂PO₄⁻)', carater: 'Ácido moderado (triprótico)', condutividade: 'Conduz eletricidade moderadamente em solução aquosa', reacoes: 'Reage com bases formando fosfatos (Na₃PO₄, Ca₃(PO₄)₂) e com óxidos de ferro convertendo ferrugem em fosfato protetor' },
    usoPrincipal: 'Produção de fertilizantes agrícolas (MAP e DAP) e acidulante na indústria alimentícia',
    usos: ['Fosfatização anticorrosiva de peças metálicas na indústria automotiva', 'Condicionamento ácido do esmalte dentário em restaurações odontológicas', 'Síntese de sais tamponantes usados em suplementos minerais e ração animal']
  },
  'H2CO3': {
    cid: 767,
    fisicas: { estado: 'Existente em solução aquosa (instável na forma isolada à temperatura ambiente)', cor: 'Incolor em solução', solubilidade: 'Formado e mantido dissolvido em água sob equilíbrio com CO₂' },
    quimicas: { comportamentoAgua: 'Ioniza-se fracamente liberando H⁺ e íons bicarbonato (HCO₃⁻)', carater: 'Ácido fraco e instável (diprótico)', condutividade: 'Conduz eletricidade fracamente em solução aquosa', reacoes: 'Decompõe-se espontaneamente em água e gás carbônico (H₂CO₃ ⇌ H₂O + CO₂); participa do sistema-tampão sanguíneo' },
    usoPrincipal: 'Bebidas gaseificadas (refrigerantes e águas com gás) e regulação natural do pH de rios e oceanos',
    usos: ['Manutenção do equilíbrio ácido-base do sangue humano (sistema tampão bicarbonato)', 'Intemperismo químico de rochas calcárias, responsável pela formação de cavernas e estalactites', 'Ajuste suave de pH em sistemas de tratamento de água potável']
  },
  'CH3COOH': {
    cid: 176,
    fisicas: { estado: 'Líquido (a 25 °C; solidifica abaixo de 16,6 °C como ácido acético glacial)', cor: 'Incolor', solubilidade: 'Totalmente miscível em água' },
    quimicas: { comportamentoAgua: 'Ioniza-se parcialmente em água (CH₃COOH ⇌ CH₃COO⁻ + H⁺)', carater: 'Ácido fraco (monoprótico)', condutividade: 'Conduz eletricidade fracamente (eletrólito fraco)', reacoes: 'Neutraliza bases formando acetatos; reage com bicarbonato liberando CO₂ e com álcoois formando ésteres (esterificação)' },
    usoPrincipal: 'Produção industrial de acetato de vinila (colas e tintas), solventes e vinagre alimentício',
    usos: ['Síntese de fibras têxteis (acetato de celulose) e filmes fotográficos', 'Produção de ácido tereftálico purificado, precursor de garrafas PET', 'Conservante natural e regulador de acidez em conservas e molhos industriais']
  },
  'C2H4O2': {
    cid: 176,
    fisicas: { estado: 'Líquido (a 25 °C)', cor: 'Incolor', solubilidade: 'Totalmente miscível em água' },
    quimicas: { comportamentoAgua: 'Ioniza-se parcialmente em água liberando H⁺ e íon acetato (CH₃COO⁻)', carater: 'Ácido fraco', condutividade: 'Conduz eletricidade fracamente em solução aquosa', reacoes: 'Neutraliza bases e reage com carbonatos/bicarbonatos com efervescência de CO₂' },
    usoPrincipal: 'Indústria química (colas PVA, plásticos, tintas) e indústria alimentícia (vinagre)',
    usos: ['Fabricação de garrafas PET (solvente na produção de ácido tereftálico)', 'Produção de ésteres aromatizantes usados em perfumaria e alimentos', 'Banho interruptor ácido no processamento fotográfico analógico']
  },
  'C6H8O7': {
    cid: 311,
    fisicas: { estado: 'Sólido cristalino granular (a 25 °C)', cor: 'Branco / incolor translúcido', solubilidade: 'Muito solúvel em água (~590 g/L a 20 °C)' },
    quimicas: { comportamentoAgua: 'Ioniza-se parcialmente em até três etapas liberando íons H⁺', carater: 'Ácido fraco (triprótico)', condutividade: 'Conduz eletricidade fracamente em solução aquosa', reacoes: 'Neutraliza bases formando citratos; atua como agente quelante de íons metálicos (Ca²⁺, Mg²⁺) e efervesce com NaHCO₃' },
    usoPrincipal: 'Acidulante, antioxidante e conservante na indústria de alimentos, bebidas e fármacos',
    usos: ['Fabricação de comprimidos efervescentes em combinação com bicarbonato de sódio', 'Agente quelante em detergentes ecológicos para amaciar água dura', 'Anticoagulante (citrato) em bolsas de coleta e armazenamento de sangue']
  },
  'HCl': {
    cid: 313,
    fisicas: { estado: 'Gás puro (cloreto de hidrogênio); comercializado como líquido em solução aquosa', cor: 'Incolor (ou levemente amarelado quando comercial/muriático)', solubilidade: 'Extremamente solúvel em água (~720 g/L a 20 °C)' },
    quimicas: { comportamentoAgua: 'Ioniza-se praticamente 100% em água (HCl → H⁺ + Cl⁻)', carater: 'Ácido forte (monoprótico)', condutividade: 'Excelente condutor de eletricidade em solução aquosa (eletrólito forte)', reacoes: 'Reage vigorosamente com bases (neutralização), carbonatos (libera CO₂) e metais ativos como zinco e ferro (libera H₂)' },
    usoPrincipal: 'Decapagem de aço na siderurgia, produção de PVC e regeneração de resinas de troca iônica',
    usos: ['Produção de cloreto de vinila, matéria-prima de tubulações de PVC', 'Acidificação de poços de petróleo para dissolver rochas calcárias e elevar a extração', 'Regulação do pH de água em indústrias farmacêuticas e alimentícias (hidrólise de amido)']
  },
  'C6H8O6': {
    cid: 54670067,
    fisicas: { estado: 'Sólido cristalino em pó (a 25 °C)', cor: 'Branco a levemente amarelado', solubilidade: 'Altamente solúvel em água (~330 g/L a 20 °C)' },
    quimicas: { comportamentoAgua: 'Ioniza-se fracamente em solução aquosa liberando íons H⁺', carater: 'Ácido fraco (pH ≈ 2,5–3,0 em solução)', condutividade: 'Baixa condutividade elétrica em solução aquosa', reacoes: 'Forte agente redutor/antioxidante; oxida-se facilmente pelo O₂ do ar e descora soluções de iodo' },
    usoPrincipal: 'Suplementação nutricional (Vitamina C) e antioxidante natural na indústria de alimentos',
    usos: ['Prevenção do escurecimento enzimático em frutas processadas e sucos engarrafados', 'Neutralização de cloro residual em água de aquários e estações de tratamento', 'Ativo dermatológico em séruns cosméticos para estimular a síntese de colágeno']
  },
  'NaOH': {
    cid: 14798,
    fisicas: { estado: 'Sólido cristalino em escamas ou pérolas (altamente higroscópico)', cor: 'Branco', solubilidade: 'Muito solúvel em água (~1110 g/L a 20 °C) com forte liberação de calor' },
    quimicas: { comportamentoAgua: 'Dissocia-se totalmente em íons Na⁺ e OH⁻', carater: 'Base forte (alcalino)', condutividade: 'Excelente condutor de eletricidade em solução aquosa e no estado fundido', reacoes: 'Neutraliza ácidos formando sais de sódio; realiza saponificação de gorduras e óleos; absorve CO₂ do ar formando Na₂CO₃' },
    usoPrincipal: 'Indústria de papel e celulose, fabricação de sabões/detergentes e refino de bauxita para alumínio',
    usos: ['Processo Bayer de purificação da bauxita para obtenção de alumínio metálico', 'Branqueamento e mercerização de fibras de algodão na indústria têxtil', 'Produção de biodiesel como catalisador da reação de transesterificação']
  },
  'Ca(OH)2': {
    cid: 6093208,
    fisicas: { estado: 'Sólido em pó fino (cal hidratada/extinta)', cor: 'Branco', solubilidade: 'Pouco solúvel em água (~1,7 g/L a 20 °C; a suspensão é chamada leite de cal)' },
    quimicas: { comportamentoAgua: 'A fração dissolvida dissocia-se totalmente em Ca²⁺ e 2 OH⁻', carater: 'Base forte (embora pouco solúvel)', condutividade: 'A solução saturada (água de cal) conduz eletricidade moderadamente', reacoes: 'Reage com CO₂ atmosférico formando carbonato de cálcio insolúvel (endurecimento de argamassas) e neutraliza solos e águas ácidas' },
    usoPrincipal: 'Construção civil (argamassas, rebocos e estabilização de solos) e tratamento de água',
    usos: ['Floculação e ajuste de pH em Estações de Tratamento de Água (ETAs)', 'Purificação do caldo de cana-de-açúcar na indústria sucroalcooleira', 'Medicação intracanal com ação antimicrobiana em tratamentos de canal (endodontia)']
  },
  'Mg(OH)2': {
    cid: 73981,
    fisicas: { estado: 'Sólido em pó fino (ou suspensão aquosa chamada leite de magnésia)', cor: 'Branco', solubilidade: 'Praticamente insolúvel em água (~0,012 g/L a 25 °C)' },
    quimicas: { comportamentoAgua: 'Dissociação iônica muito limitada pela baixa solubilidade (Mg(OH)₂ ⇌ Mg²⁺ + 2 OH⁻)', carater: 'Base fraca em solução (pH ≈ 10,3 em suspensão saturada)', condutividade: 'Baixa condutividade elétrica em água devido à baixa concentração de íons', reacoes: 'Neutraliza o ácido clorídrico estomacal (Mg(OH)₂ + 2 HCl → MgCl₂ + 2 H₂O); decompõe-se em MgO e água sob aquecimento' },
    usoPrincipal: 'Indústria farmacêutica (antiácidos e laxantes) e retardante de chamas ecológico',
    usos: ['Aditivo retardante de chamas em cabos elétricos e revestimentos poliméricos (libera vapor de água ao aquecer)', 'Neutralização segura de efluentes industriais ácidos sem elevar excessivamente o pH', 'Desulfurização de gases de combustão em usinas termelétricas']
  },
  'Fe(OH)3': {
    cid: 73964,
    fisicas: { estado: 'Sólido amorfo ou precipitado gelatinoso', cor: 'Castanho-avermelhado / alaranjado (cor de ferrugem)', solubilidade: 'Praticamente insolúvel em água' },
    quimicas: { comportamentoAgua: 'Não se dissocia significativamente em água pura; forma suspensões coloidais', carater: 'Base fraca (levemente anfótera em meios muito alcalinos)', condutividade: 'Não conduz eletricidade no estado sólido nem em suspensão neutra', reacoes: 'Dissolve-se em ácidos fortes formando sais de ferro(III); ao aquecer ou desidratar converte-se em óxido de ferro(III) (Fe₂O₃)' },
    usoPrincipal: 'Tratamento de água (remoção de arsênio e fosfatos) e pigmentação mineral (ocre)',
    usos: ['Meio filtrante adsorvente para remoção de arsênio e metais pesados em água potável', 'Fabricação de pigmentos minerais amarelos e ocres para tintas e cosméticos', 'Purificação de biogás através da captura de gás sulfídrico (H₂S)']
  },
  'Al(OH)3': {
    cid: 10176082,
    fisicas: { estado: 'Sólido em pó fino ou gel branco', cor: 'Branco', solubilidade: 'Insolúvel em água pura' },
    quimicas: { comportamentoAgua: 'Praticamente não se dissocia em água pura', carater: 'Base fraca / Hidróxido anfótero (reage com ácidos e com bases fortes)', condutividade: 'Não conduz eletricidade no estado sólido', reacoes: 'Neutraliza excesso de HCl gástrico (Al(OH)₃ + 3 HCl → AlCl₃ + 3 H₂O) e forma flocos gelatinosos que arrastam sujeira na clarificação da água' },
    usoPrincipal: 'Matéria-prima da produção de alumínio (alumina), retardante de chamas e antiácidos farmacêuticos',
    usos: ['Adjuvante imunológico em vacinas para potencializar a resposta do organismo', 'Carga antichama em carpetes, borrachas e resinas industriais', 'Clarificação de água em ETAs (formado in situ a partir do sulfato de alumínio)']
  },
  'NH4OH': {
    cid: 14923,
    fisicas: { estado: 'Líquido (solução aquosa de gás amônia, NH₃)', cor: 'Incolor', solubilidade: 'Completamente solúvel/miscível em água' },
    quimicas: { comportamentoAgua: 'Equilíbrio parcial entre amônia dissolvida e íons (NH₃ + H₂O ⇌ NH₄⁺ + OH⁻)', carater: 'Base fraca e volátil', condutividade: 'Conduz eletricidade fracamente (eletrólito fraco)', reacoes: 'Neutraliza ácidos formando sais de amônio; libera gás amônia de odor pungente e forma gases tóxicos (cloraminas) se misturado com hipoclorito' },
    usoPrincipal: 'Produção de fertilizantes nitrogenados, produtos de limpeza desengordurantes e indústria têxtil',
    usos: ['Regulador de pH e agente de abertura das cutículas em tinturas capilares', 'Processamento da borracha natural (látex) para impedir coagulação prematura', 'Fabricação de explosivos civis e sais de amônio usados na agricultura']
  },
  'NaCl': {
    cid: 5234,
    fisicas: { estado: 'Sólido cristalino cúbico (a 25 °C)', cor: 'Branco / incolor translúcido', solubilidade: 'Muito solúvel em água (~360 g/L a 25 °C)' },
    quimicas: { comportamentoAgua: 'Dissocia-se totalmente em íons Na⁺ e Cl⁻ sem sofrer hidrólise', carater: 'Sal neutro (pH = 7,0 em água pura)', condutividade: 'Não conduz quando sólido; excelente condutor em solução aquosa e quando fundido', reacoes: 'Por eletrólise aquosa (processo cloro-álcali) produz NaOH, Cl₂ e H₂; precipita AgCl branco ao reagir com AgNO₃' },
    usoPrincipal: 'Indústria química (produção de soda cáustica e cloro), alimentação humana e conservação de alimentos',
    usos: ['Preparo de soro fisiológico (solução isotônica 0,9%) em hospitais e clínicas', 'Degelo de estradas em países de inverno rigoroso (abaixa o ponto de congelamento da água)', 'Curtimento de couros e regeneração de abrandadores de água industriais']
  },
  'NaClO': {
    cid: 23665760,
    fisicas: { estado: 'Comercializado como líquido em solução aquosa (água sanitária 2% a 2,5% ou industrial 12%)', cor: 'Amarelo-esverdeado pálido', solubilidade: 'Altamente solúvel em água' },
    quimicas: { comportamentoAgua: 'Dissocia-se em Na⁺ e ClO⁻; o íon hipoclorito sofre hidrólise gerando OH⁻', carater: 'Sal básico (pH ≈ 11,5–12,5)', condutividade: 'Boa condutividade elétrica em solução aquosa', reacoes: 'Forte agente oxidante e alvejante; reage perigosamente com ácidos liberando gás cloro tóxico (Cl₂) e com amônia formando cloraminas' },
    usoPrincipal: 'Desinfecção de água potável, saneamento, branqueamento têxtil e higiene doméstica',
    usos: ['Cloração e desinfecção de águas de abastecimento público em ETAs', 'Irrigação desinfetante de canais radiculares na odontologia (endodontia)', 'Alvejamento de fibras de algodão e polpa de celulose na indústria têxtil']
  },
  'CaCO3': {
    cid: 10112,
    fisicas: { estado: 'Sólido cristalino (calcita/aragonita) ou em pó mineral', cor: 'Branco (ou acinzentado/creme com impurezas)', solubilidade: 'Praticamente insolúvel em água pura (~0,013 g/L); dissolve-se em água ácida' },
    quimicas: { comportamentoAgua: 'Dissolução mínima em água pura com leve hidrólise básica do íon CO₃²⁻', carater: 'Sal básico (neutraliza ácidos)', condutividade: 'Isolante no estado sólido; condutividade muito baixa em água pura', reacoes: 'Efervesce vigorosamente com ácidos liberando CO₂ (CaCO₃ + 2 HCl → CaCl₂ + H₂O + CO₂); decompõe-se termicamente em cal viva (CaO) e CO₂' },
    usoPrincipal: 'Fabricação de cimento Portland, correção da acidez de solos agrícolas (calagem) e indústria de papel/plásticos',
    usos: ['Suplemento alimentar de cálcio e antiácido na indústria farmacêutica', 'Carga mineral clareadora em papel, tintas látex, borrachas e PVC', 'Correção do pH de solos ácidos (calagem) para aumentar a produtividade agrícola']
  },
  'NaHCO3': {
    cid: 516892,
    fisicas: { estado: 'Sólido cristalino em pó fino', cor: 'Branco', solubilidade: 'Solúvel em água (~96 g/L a 20 °C)' },
    quimicas: { comportamentoAgua: 'Dissocia-se em Na⁺ e HCO₃⁻, sofrendo leve hidrólise básica', carater: 'Sal básico / anfótero (pH ≈ 8,3 em solução)', condutividade: 'Conduz eletricidade em solução aquosa (eletrólito forte)', reacoes: 'Reage com ácidos liberando CO₂ com efervescência; decompõe-se acima de 80 °C em Na₂CO₃, H₂O e CO₂' },
    usoPrincipal: 'Fermento químico na panificação, antiácido estomacal e extintores de incêndio classe B/C',
    usos: ['Agente extintor em pó químico seco para abafar incêndios em líquidos inflamáveis e equipamentos elétricos', 'Jateamento suave (soda blasting) para limpeza de motores e restauração de monumentos', 'Controle do pH ruminal na nutrição de gado leiteiro na agropecuária']
  },
  'Na2CO3': {
    cid: 10340,
    fisicas: { estado: 'Sólido cristalino em pó (barrilha)', cor: 'Branco', solubilidade: 'Muito solúvel em água (~215 g/L a 20 °C)' },
    quimicas: { comportamentoAgua: 'Dissocia-se em 2 Na⁺ e CO₃²⁻; sofre hidrólise alcalina intensa', carater: 'Sal básico (pH ≈ 11,5 em solução)', condutividade: 'Excelente condutor de eletricidade em solução aquosa', reacoes: 'Reage com ácidos liberando CO₂; precipita íons Ca²⁺ e Mg²⁺ da água dura na forma de carbonatos insolúveis' },
    usoPrincipal: 'Fabricação de vidros (reduz o ponto de fusão da sílica), sabões e detergentes',
    usos: ['Produção industrial de vidros planos, garrafas e fibra de vidro', 'Abrandamento de água dura em lavanderias industriais e caldeiras', 'Elevador de pH e alcalinidade na manutenção de piscinas']
  },
  'BaSO4': {
    cid: 24414,
    fisicas: { estado: 'Sólido cristalino de alta densidade (4,5 g/cm³)', cor: 'Branco', solubilidade: 'Praticamente insolúvel em água (0,0024 g/L) e em ácidos diluídos' },
    quimicas: { comportamentoAgua: 'Não se dissolve nem se dissocia significativamente (o que evita a toxicidade do íon Ba²⁺)', carater: 'Sal neutro e quimicamente inerte', condutividade: 'Isolante elétrico no estado sólido e praticamente sem condução em água', reacoes: 'Alta estabilidade química; absorve fortemente raios X devido ao alto número atômico do bário' },
    usoPrincipal: 'Lama de perfuração de poços de petróleo (baritina), exames de contraste radiológico e tintas',
    usos: ['Meio de contraste radiológico oral/retal para visualizar esôfago, estômago e intestino em raios X', 'Aditivo de alta densidade em fluidos de perfuração de poços de petróleo para conter pressão', 'Carga mineral nobre em papéis fotográficos e plásticos automotivos de alto brilho']
  },
  'CaSO4': {
    cid: 24497,
    fisicas: { estado: 'Sólido cristalino (gesso/gipsita)', cor: 'Branco', solubilidade: 'Pouco solúvel em água (~2,1 g/L a 20 °C)' },
    quimicas: { comportamentoAgua: 'O hemi-hidratado (gesso) hidrata-se rapidamente endurecendo em massa sólida', carater: 'Sal neutro (pH ≈ 7,0)', condutividade: 'Baixa condutividade elétrica em solução saturada', reacoes: 'Reage reversivelmente com água entre as formas anidra, hemi-hidratada (gesso) e di-hidratada (gipsita)' },
    usoPrincipal: 'Construção civil (gesso, placas drywall e regulador de pega do cimento) e medicina ortopédica',
    usos: ['Imobilização de fraturas ósseas (ataduras gessadas) e moldes odontológicos', 'Coagulante mineral tradicional na produção de tofu (queijo de soja)', 'Condicionador agrícola (gessagem) para aprofundar raízes em solos do Cerrado']
  },
  'CuSO4': {
    cid: 24462,
    fisicas: { estado: 'Sólido cristalino (pó branco quando anidro; cristais azuis quando penta-hidratado)', cor: 'Azul-celeste brilhante (CuSO₄·5H₂O)', solubilidade: 'Muito solúvel em água (~203 g/L a 20 °C)' },
    quimicas: { comportamentoAgua: 'Dissocia-se em Cu²⁺ e SO₄²⁻; o íon Cu²⁺ sofre hidrólise ácida', carater: 'Sal ácido (pH ≈ 4,0 em solução)', condutividade: 'Boa condutividade elétrica em solução aquosa', reacoes: 'Reage com ferro metálico por deslocamento depositando cobre avermelhado (CuSO₄ + Fe → FeSO₄ + Cu); forma complexo azul-intenso com amônia' },
    usoPrincipal: 'Fungicida agrícola (calda bordalesa), algicida e banhos de galvanoplastia',
    usos: ['Preparo da calda bordalesa para proteger videiras e lavouras contra fungos', 'Eletrólito em banhos de cobreação de placas de circuito impresso (eletrônica)', 'Reagente de Benedict e Biureto em análises bioquímicas de açúcares e proteínas']
  },
  'KCl': {
    cid: 4873,
    fisicas: { estado: 'Sólido cristalino cúbico', cor: 'Branco / incolor', solubilidade: 'Muito solúvel em água (~344 g/L a 20 °C)' },
    quimicas: { comportamentoAgua: 'Dissocia-se totalmente em K⁺ e Cl⁻ sem hidrólise', carater: 'Sal neutro (pH = 7,0)', condutividade: 'Excelente condutor em solução aquosa e quando fundido', reacoes: 'Produz chama violeta característica no teste de chama; precipita AgCl com nitrato de prata' },
    usoPrincipal: 'Fertilizante agrícola (principal fonte mundial de potássio — NPK)',
    usos: ['Reposição de potássio em medicamentos e soros hospitalares', 'Substituto parcial do cloreto de sódio em sais dietéticos (sal light) para hipertensos', 'Preenchimento eletrolítico interno de eletrodos de medição de pH (pHmetros)']
  },
  'NaF': {
    cid: 5235,
    fisicas: { estado: 'Sólido cristalino em pó', cor: 'Branco', solubilidade: 'Moderadamente solúvel em água (~41 g/L a 20 °C)' },
    quimicas: { comportamentoAgua: 'Dissocia-se em Na⁺ e F⁻; o íon fluoreto sofre leve hidrólise básica', carater: 'Sal básico (pH ≈ 7,4–8,0)', condutividade: 'Conduz eletricidade em solução aquosa', reacoes: 'Reage com a hidroxiapatita do esmalte dental formando fluorapatita mais resistente a ácidos; reage com ácidos fortes liberando HF' },
    usoPrincipal: 'Prevenção de cáries (fluoretação da água e cremes dentais) e metalurgia',
    usos: ['Fluoretação controlada de águas de abastecimento público em ETAs', 'Fundente na metalurgia do alumínio e na fabricação de vidros foscos', 'Conservante de amostras de sangue em tubos laboratoriais para dosagem de glicose']
  },
  'CaCl2': {
    cid: 5284359,
    fisicas: { estado: 'Sólido em flocos ou grânulos (altamente higroscópico/deliquescente)', cor: 'Branco', solubilidade: 'Extremamente solúvel em água (~745 g/L a 20 °C) liberando calor' },
    quimicas: { comportamentoAgua: 'Dissocia-se totalmente em Ca²⁺ e 2 Cl⁻', carater: 'Sal neutro (pH ≈ 7,0)', condutividade: 'Excelente condutor elétrico em solução aquosa', reacoes: 'Absorve grande quantidade de umidade do ar; precipita carbonato de cálcio ao reagir com carbonato de sódio' },
    usoPrincipal: 'Desumidificadores de ambientes, controle de poeira em estradas e indústria de queijos',
    usos: ['Aditivo na fabricação de queijos para melhorar a coagulação do leite pasteurizado', 'Acelerador de pega em concretos aplicados em climas frios na construção civil', 'Salmoura refrigerante em sistemas industriais de resfriamento abaixo de 0 °C']
  },
  'C12H25NaO4S': {
    cid: 3423265,
    fisicas: { estado: 'Sólido em pó fino, flocos ou agulhas', cor: 'Branco a creme claro', solubilidade: 'Muito solúvel em água (~130 g/L), formando espuma abundante' },
    quimicas: { comportamentoAgua: 'Dissocia-se em Na⁺ e no ânion anfifílico C₁₂H₂₅OSO₃⁻, formando micelas que emulsificam gorduras', carater: 'Sal aniônico neutro a levemente alcalino (pH ≈ 7,5–9,0)', condutividade: 'Conduz eletricidade em solução aquosa por ser um tensoativo iônico', reacoes: 'Reduz drasticamente a tensão superficial da água e desnatura proteínas/membranas lipídicas' },
    usoPrincipal: 'Tensoativo espumante e detergente em produtos de higiene pessoal e limpeza industrial',
    usos: ['Eletroforese em gel (SDS-PAGE) em laboratórios de biologia molecular para separar proteínas', 'Desengraxante pesado para remoção de óleos em pisos e peças mecânicas', 'Emulsificante na polimerização de borrachas sintéticas e látex industriais']
  },
  'BaTiO3': {
    cid: 6101006,
    fisicas: { estado: 'Sólido cristalino cerâmico (estrutura perovskita)', cor: 'Branco a cinza-claro', solubilidade: 'Insolúvel em água' },
    quimicas: { comportamentoAgua: 'Quimicamente inerte em água', carater: 'Óxido misto / sal cerâmico neutro e estável', condutividade: 'Isolante elétrico de altíssima constante dielétrica (armazena carga elétrica)', reacoes: 'Apresenta propriedades ferroelétricas e piezoelétricas (gera tensão elétrica sob pressão mecânica); atacado apenas por ácidos fortes concentrados' },
    usoPrincipal: 'Indústria eletrônica de capacitores cerâmicos multicamadas (MLCC) e sensores piezoelétricos',
    usos: ['Transdutores de ultrassom médico e sonares subaquáticos (efeito piezoelétrico)', 'Termistores PTC usados como proteção contra superaquecimento em motores e aquecedores', 'Microfones cerâmicos e sensores de vibração de alta precisão']
  },
  'SiO2': {
    cid: 24261,
    fisicas: { estado: 'Sólido cristalino (quartzo/areia) ou amorfo de alta dureza', cor: 'Incolor / branco (varia com impurezas)', solubilidade: 'Insolúvel em água' },
    quimicas: { comportamentoAgua: 'Não reage com água à temperatura ambiente', carater: 'Óxido ácido (reage com bases fortes fundidas formando silicatos)', condutividade: 'Isolante elétrico (dielétrico amplamente usado em microchips)', reacoes: 'Altamente inerte frente à maioria dos ácidos; reage com ácido fluorídrico (HF) formando SiF₄ e com Na₂CO₃ a altas temperaturas para produzir vidro' },
    usoPrincipal: 'Fabricação de vidros, concreto/argamassa, fibras ópticas e semicondutores de silício',
    usos: ['Produção de fibras ópticas de altíssima pureza para internet de alta velocidade', 'Camada isolante nanométrica no interior de processadores e chips de computador', 'Sílica gel em sachês dessecantes para proteger medicamentos e eletrônicos contra umidade']
  },
  'TiO2': {
    cid: 26042,
    fisicas: { estado: 'Sólido cristalino em pó finíssimo (rutilo ou anatase)', cor: 'Branco brilhante (altíssimo índice de refração)', solubilidade: 'Insolúvel em água' },
    quimicas: { comportamentoAgua: 'Inerte em água; sob luz UV pode atuar como fotocatalisador decompondo matéria orgânica', carater: 'Óxido anfótero / quimicamente inerte', condutividade: 'Semicondutor de banda larga (isolante em condições comuns)', reacoes: 'Extremamente resistente ao ataque ácido e básico comum; absorve e reflete fortemente radiação ultravioleta (UV-A e UV-B)' },
    usoPrincipal: 'Pigmento branco universal (tintas, plásticos, papéis) e filtro solar físico em cosméticos',
    usos: ['Protetores solares físicos para bloquear raios UV sem penetrar na pele', 'Revestimentos autolimpantes e pisos fotocatalíticos que degradam poluentes sob luz solar', 'Corante alimentício branco em coberturas, confeitos e revestimento de comprimidos']
  },
  'Fe2O3': {
    cid: 518696,
    fisicas: { estado: 'Sólido mineral ou em pó (hematita)', cor: 'Vermelho-tijolo a castanho-alaranjado', solubilidade: 'Insolúvel em água' },
    quimicas: { comportamentoAgua: 'Não reage com água pura', carater: 'Óxido básico (fracamente anfótero)', condutividade: 'Semicondutor / fraco condutor elétrico no estado sólido', reacoes: 'Reduzido por monóxido de carbono em altos-fornos para produzir ferro-gusa e aço (Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂); dissolve-se em ácidos fortes' },
    usoPrincipal: 'Principal minério da siderurgia brasileira (hematita) para produção de ferro e aço',
    usos: ['Pigmento vermelho mineral em tintas anticorrosivas, pisos cerâmicos e maquiagens', 'Pó abrasivo fino (rouge de joalheiro) para polimento de lentes ópticas e metais', 'Reação aluminotérmica (termita) para soldagem de trilhos ferroviários']
  },
  'Al2O3': {
    cid: 9989226,
    fisicas: { estado: 'Sólido cristalino de altíssima dureza (9 na escala Mohs — coríndon)', cor: 'Branco (ou colorido em gemas como rubi e safira)', solubilidade: 'Insolúvel em água' },
    quimicas: { comportamentoAgua: 'Não reage com água; forma camada passivadora que protege o alumínio da corrosão', carater: 'Óxido anfótero (reage tanto com ácidos fortes quanto com bases fortes)', condutividade: 'Excelente isolante elétrico e bom condutor térmico', reacoes: 'Sofre eletrólise ígnea (processo Hall-Héroult) para obtenção de alumínio metálico' },
    usoPrincipal: 'Obtenção industrial de alumínio metálico, abrasivos (lixas/rebolos) e cerâmicas técnicas',
    usos: ['Fabricação de velas de ignição automotivas e isoladores elétricos de alta tensão', 'Próteses ortopédicas (cabeças de fêmur cerâmicas) pela biocompatibilidade e resistência ao desgaste', 'Cristais sintéticos de safira usados em lentes resistentes a riscos de relógios e câmeras']
  },
  'Cr2O3': {
    cid: 517277,
    fisicas: { estado: 'Sólido cristalino em pó muito duro', cor: 'Verde-oliva / verde-esmeralda opaco', solubilidade: 'Insolúvel em água' },
    quimicas: { comportamentoAgua: 'Quimicamente inerte em água; forma película invisível que impede a ferrugem do aço inox', carater: 'Óxido anfótero muito estável', condutividade: 'Isolante / semicondutor de baixa condutividade', reacoes: 'Resiste à maioria dos ácidos e bases à temperatura ambiente; atua como catalisador industrial em alta temperatura' },
    usoPrincipal: 'Passivação anticorrosiva do aço inoxidável, pigmento verde permanente e polimento de precisão',
    usos: ['Pasta abrasiva verde usada para afiar lâminas cirúrgicas, navalhas e ferramentas de corte', 'Pigmento verde de alta estabilidade térmica em cerâmicas, vidros e tintas industriais', 'Revestimento protetor resistente ao desgaste em peças de turbinas e motores']
  },
  'CaO': {
    cid: 14778,
    fisicas: { estado: 'Sólido cristalino em pó ou grânulos (cal viva/virgem)', cor: 'Branco', solubilidade: 'Reage vigorosamente com água formando Ca(OH)₂' },
    quimicas: { comportamentoAgua: 'Reage de forma fortemente exotérmica com água (CaO + H₂O → Ca(OH)₂ + calor)', carater: 'Óxido básico', condutividade: 'Isolante sólido; a solução resultante (hidróxido) conduz eletricidade', reacoes: 'Neutraliza ácidos formando sais de cálcio e absorve CO₂ do ar gerando carbonato de cálcio' },
    usoPrincipal: 'Siderurgia (remoção de impurezas do aço), fabricação de cimento e tratamento de água/solo',
    usos: ['Dessulfurização de gases em chaminés industriais para reduzir a chuva ácida', 'Refino do aço em conversores siderúrgicos para remover fósforo e silício (escória)', 'Fabricação de papel kraft (caustificação no ciclo de recuperação química)']
  },
  'ZnO': {
    cid: 14806,
    fisicas: { estado: 'Sólido em pó fino', cor: 'Branco (fica temporariamente amarelado ao aquecer)', solubilidade: 'Insolúvel em água' },
    quimicas: { comportamentoAgua: 'Não reage com água pura', carater: 'Óxido anfótero (reage com ácidos e bases fortes)', condutividade: 'Semicondutor utilizado em varistores e sensores eletrônicos', reacoes: 'Bloqueia amplamente radiação UV; acelera a reticulação química na vulcanização da borracha' },
    usoPrincipal: 'Vulcanização de pneus/borracha, pomadas dermatológicas e protetores solares físicos',
    usos: ['Pomadas cicatrizantes, antissépticas e contra assaduras na indústria farmacêutica', 'Varistores de óxido metálico que protegem redes elétricas e filtros de linha contra surtos/raios', 'Vulcanização da borracha para dar elasticidade e durabilidade a pneus automotivos']
  },
  'CuO': {
    cid: 14829,
    fisicas: { estado: 'Sólido cristalino em pó', cor: 'Preto', solubilidade: 'Insolúvel em água' },
    quimicas: { comportamentoAgua: 'Não reage com água', carater: 'Óxido básico', condutividade: 'Semicondutor do tipo p', reacoes: 'Reage com ácidos formando sais de cobre(II) azuis ou verdes; é reduzido a cobre metálico por hidrogênio ou carbono a quente' },
    usoPrincipal: 'Pigmentação cerâmica/vítrea, suplementos minerais e síntese de sais de cobre',
    usos: ['Coloração azul, verde ou vermelha de esmaltes cerâmicos e vitrais', 'Preservativo antifúngico em madeiras estruturais e tintas anti-incrustantes para cascos de navios', 'Precursor na fabricação de supercondutores cerâmicos de alta temperatura (YBCO)']
  },
  'In2O3': {
    cid: 159384,
    fisicas: { estado: 'Sólido cristalino em pó (ou filme fino transparente quando dopado com estanho — ITO)', cor: 'Amarelo-claro em pó; incolor e transparente em filmes nanométricos', solubilidade: 'Insolúvel em água' },
    quimicas: { comportamentoAgua: 'Inerte em água', carater: 'Óxido anfótero', condutividade: 'Semicondutor tipo n; combinado ao SnO₂ (ITO) torna-se excelente condutor elétrico transparente', reacoes: 'Dissolve-se em ácidos minerais fortes; altera sua condutividade na presença de gases oxidantes (usado em sensores)' },
    usoPrincipal: 'Eletrodos condutores transparentes (ITO) em telas touchscreen, OLED, LCD e painéis solares',
    usos: ['Revestimento antiembaçante e antiestático em para-brisas de aeronaves e vidros arquitetônicos', 'Sensores eletrônicos de alta sensibilidade para detectar vazamentos de gases tóxicos (NO₂ e ozônio)', 'Camada condutora frontal em células solares fotovoltaicas de alta eficiência']
  },
  'SnO2': {
    cid: 29011,
    fisicas: { estado: 'Sólido cristalino (cassiterita) em pó fino', cor: 'Branco a acinzentado', solubilidade: 'Insolúvel em água' },
    quimicas: { comportamentoAgua: 'Inerte em água', carater: 'Óxido anfótero', condutividade: 'Semicondutor transparente muito usado em sensores e vidros condutores', reacoes: 'Alta resistência a ácidos e bases à temperatura ambiente; muda a resistência elétrica ao adsorver gases combustíveis' },
    usoPrincipal: 'Sensores eletrônicos de gás, vidros condutores (ITO/FTO) e opacificante cerâmico',
    usos: ['Sensores domésticos e industriais de vazamento de gás de cozinha (GLP) e monóxido de carbono', 'Pó polidor de altíssimo brilho para acabamento de mármore, granito e vidro', 'Opacificante branco em esmaltes de louças sanitárias e azulejos cerâmicos']
  },
  'MgO': {
    cid: 14792,
    fisicas: { estado: 'Sólido cristalino em pó (magnésia)', cor: 'Branco', solubilidade: 'Pouco solúvel em água (hidrata-se lentamente formando Mg(OH)₂)' },
    quimicas: { comportamentoAgua: 'Reage lentamente com água formando hidróxido de magnésio', carater: 'Óxido básico', condutividade: 'Excelente isolante elétrico e ótimo condutor térmico (p.f. 2.852 °C)', reacoes: 'Neutraliza ácidos formando sais de magnésio; resiste a temperaturas extremas sem fundir' },
    usoPrincipal: 'Tijolos refratários para fornos siderúrgicos, isolamento de resistências elétricas e suplementos',
    usos: ['Revestimento interno refratário de fornos industriais de aço, vidro e cimento', 'Isolante térmico e elétrico no interior de resistências blindadas de chuveiros e fornos', 'Suplemento nutricional de magnésio e antiácido na indústria farmacêutica']
  }
};

function buscarCidPubChem(formulaLimpa) {
  return new Promise((resolve) => {
    const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/fastformula/${encodeURIComponent(formulaLimpa)}/cids/JSON`;
    const req = https.get(url, { headers: { 'User-Agent': 'AquiTemQuimicaABNT/1.0' } }, (res) => {
      let body = '';
      res.on('data', (c) => { body += c; });
      res.on('end', () => {
        try {
          const j = JSON.parse(body);
          const cid = j && j.IdentifierList && j.IdentifierList.CID && j.IdentifierList.CID[0];
          resolve(cid || null);
        } catch { resolve(null); }
      });
    });
    req.on('error', () => resolve(null));
    req.setTimeout(5000, () => { req.destroy(); resolve(null); });
  });
}

function fallbackPorClasse(sub) {
  const c = sub.classe || 'Óxido';
  if (c === 'Ácido') {
    return {
      fisicas: { estado: 'Líquido ou sólido solúvel em solução aquosa', cor: 'Incolor ou branco', solubilidade: 'Solúvel em água' },
      quimicas: { comportamentoAgua: 'Sofre ionização liberando cátions H⁺ (H₃O⁺)', carater: 'Ácido (pH < 7)', condutividade: 'Conduz eletricidade em solução aquosa', reacoes: 'Reage com bases em neutralização formando sal e água; reage com carbonatos liberando CO₂' },
      usoPrincipal: 'Processos químicos industriais, controle de pH e formulações cotidianas',
      usos: ['Ajuste e controle de pH em processos laboratoriais e industriais', 'Síntese de sais inorgânicos e compostos químicos derivados']
    };
  }
  if (c === 'Base') {
    return {
      fisicas: { estado: 'Sólido cristalino ou suspensão/solução aquosa', cor: 'Branco ou incolor em solução', solubilidade: 'Variável conforme o cátion metálico' },
      quimicas: { comportamentoAgua: 'Sofre dissociação iônica liberando ânions hidroxila (OH⁻)', carater: 'Básico / alcalino (pH > 7)', condutividade: 'Conduz eletricidade quando dissolvida em água', reacoes: 'Neutraliza ácidos formando sal e água; altera indicadores ácido-base como a fenolftaleína (rosa)' },
      usoPrincipal: 'Neutralização de meios ácidos, saneamento e indústria química de base',
      usos: ['Controle de acidez em efluentes e tratamento de águas industriais', 'Fabricação de materiais de limpeza, sabões ou revestimentos minerais']
    };
  }
  if (c === 'Sal') {
    return {
      fisicas: { estado: 'Sólido cristalino iônico (a 25 °C)', cor: 'Branco ou colorido conforme o cátion', solubilidade: 'Variável em água conforme as regras de solubilidade' },
      quimicas: { comportamentoAgua: 'A fração solúvel dissocia-se em cátions e ânions livres', carater: 'Neutro, ácido ou básico conforme hidrólise dos íons', condutividade: 'Conduz eletricidade quando dissolvido em água ou fundido', reacoes: 'Participa de reações de dupla troca e precipitação em meio aquoso' },
      usoPrincipal: 'Indústria química, materiais, saneamento e aplicações cotidianas',
      usos: ['Matéria-prima para obtenção de compostos químicos industriais', 'Aplicação em processos de tratamento, conservação ou manufatura de materiais']
    };
  }
  return {
    fisicas: { estado: 'Sólido mineral ou gás (conforme o tipo de ligação)', cor: 'Branco, colorido ou incolor', solubilidade: 'Geralmente insolúvel ou reativo em água' },
    quimicas: { comportamentoAgua: 'Pode permanecer inerte ou reagir formando ácidos/bases conforme o caráter', carater: 'Óxido básico, ácido, anfótero ou neutro', condutividade: 'Isolante ou semicondutor no estado sólido', reacoes: 'Reage com ácidos ou bases fortes formando sal e água; participa de processos industriais de redução ou pigmentação' },
    usoPrincipal: 'Fabricação de materiais, pigmentos, cerâmicas, vidros e componentes tecnológicos',
    usos: ['Produção de revestimentos cerâmicos, pigmentos minerais e materiais estruturais', 'Aplicação em processos metalúrgicos, ópticos ou eletrônicos industriais']
  };
}

function escolherDoisUsosDistintos(listaUsos, textoLocal) {
  const locNorm = normTxt(textoLocal);
  const pontuados = listaUsos.map((u) => {
    const palavras = normTxt(u).split(/[^a-z0-9]+/).filter((w) => w.length >= 5);
    const sobreposicoes = palavras.filter((w) => locNorm.includes(w)).length;
    return { u, sobreposicoes };
  });
  pontuados.sort((a, b) => a.sobreposicoes - b.sobreposicoes);
  return pontuados.slice(0, 2).map((x) => x.u);
}

function limparInstituicaoEPh(texto, ehJs) {
  let s = String(texto);
  // Padronizar todas as variacoes de CEFET para o nome unico oficial (preservando cefet2026 e nomes de funcoes/constantes)
  s = s.replace(/1º\s*(?:Ano de Informática|INF)\s*[•·\-–—]\s*CEFET-MG(?:[^<"'\n\r]{0,36})?/gi, INST_COMPLETA);
  s = s.replace(/1º\s*Ano de Informática\s*\(INF\)\s*UFCIMG[^<"'\n\r]*/gi, INST_COMPLETA);
  s = s.replace(/UFCIMG\s*[•·\-–—]\s*Escola de Aplicação\s*[•·\-–—]\s*Divinópolis(?:\s*\(MG\))?/gi, INST_COMPLETA);
  s = s.replace(/CEFET-MG\s*Campus\s*V\s*\(Divin[oó]polis\)/gi, INST_COMPLETA);
  s = s.replace(/CEFET-MG\s*Campus\s*V/gi, INST_CURTA);
  s = s.replace(/CEFET-MG\s*Divin[oó]polis/gi, INST_CURTA + ', Divinópolis (MG)');
  s = s.replace(/CEFET-MG/gi, INST_CURTA);
  s = s.replace(/\bno\s+CEFET\b/gi, 'na ' + INST_CURTA);
  s = s.replace(/\bdo\s+CEFET\b/gi, 'da ' + INST_CURTA);
  s = s.replace(/\bCEFET\b(?![_\w])/g, INST_CURTA);

  // Corrigir PH -> pH em textos (sem mexer em URLs ou identificadores)
  s = s.replace(/(?<![A-Za-z0-9_\/-])PH(?![A-Za-z0-9_-])/g, 'pH');
  s = s.replace(/(?<![A-Za-z0-9_\/-])Ph(?![A-Za-z0-9_.-])/g, 'pH');
  return s;
}

(async () => {
  console.log('\n====================================================================');
  console.log('   ATUALIZACAO DO EDITAL — DADOS, ABNT, INSTITUICAO E pH');
  console.log('====================================================================\n');

  // 1. Enriquecer data/substancias.json
  const subsPath = path.join(process.cwd(), 'data', 'substancias.json');
  const dados = JSON.parse(fs.readFileSync(subsPath, 'utf8'));
  let genericos = 0;

  for (const s of dados) {
    const fLimpa = normFormula(s.formula);
    const info = BANCO_QUIMICO[fLimpa] || fallbackPorClasse(s);
    if (!BANCO_QUIMICO[fLimpa]) genericos++;

    const textoLocal = (s.porQueEstaAqui || '') + ' ' + (s.ocorrencias || []).map((o) => o.zona + ' ' + o.localExato).join(' ');
    const doisUsos = escolherDoisUsosDistintos(info.usos, textoLocal);

    let cid = info.cid || null;
    if (!cid) {
      cid = await buscarCidPubChem(fLimpa);
    }

    const urlPubChem = cid
      ? `https://pubchem.ncbi.nlm.nih.gov/compound/${cid}`
      : `https://pubchem.ncbi.nlm.nih.gov/#query=${encodeURIComponent(fLimpa)}`;
    const urlNist = `https://webbook.nist.gov/cgi/cbook.cgi?Formula=${encodeURIComponent(fLimpa)}&NoIon=on&Units=SI`;

    s.caracteristicasFisicas = {
      estadoFisico: info.fisicas.estado,
      cor: info.fisicas.cor,
      solubilidadeAgua: info.fisicas.solubilidade
    };
    s.caracteristicasQuimicas = {
      comportamentoAgua: info.quimicas.comportamentoAgua,
      caraterAcidoBasico: info.quimicas.carater,
      condutividadeEletrica: info.quimicas.condutividade,
      reacoesCaracteristicas: info.quimicas.reacoes
    };
    s.usoPrincipal = info.usoPrincipal;
    s.usosEspecificos = doisUsos;
    s.fontesAbnt = [
      {
        texto: `NATIONAL CENTER FOR BIOTECHNOLOGY INFORMATION (NCBI). PubChem Compound Summary${cid ? ' for CID ' + cid : ''}: ${s.nomeIupac} (${s.formula}). Disponível em: ${urlPubChem}. Acesso em: ${DATA_ACESSO}.`,
        url: urlPubChem
      },
      {
        texto: `NATIONAL INSTITUTE OF STANDARDS AND TECHNOLOGY (NIST). NIST Chemistry WebBook — ${s.nomeIupac} (${s.formula}). Disponível em: ${urlNist}. Acesso em: ${DATA_ACESSO}.`,
        url: urlNist
      },
      {
        texto: 'ATKINS, Peter; JONES, Loretta. Princípios de Química: questionando a vida moderna e o meio ambiente. 5. ed. Porto Alegre: Bookman, 2012.',
        url: ''
      }
    ];

    // Limpar textos de instituicao e PH nas propriedades da substancia e ocorrencias
    for (const k of ['porQueEstaAqui', 'justificativa', 'curiosidade']) {
      if (typeof s[k] === 'string') s[k] = limparInstituicaoEPh(s[k]);
    }
    for (const o of (s.ocorrencias || [])) {
      if (typeof o.localExato === 'string') o.localExato = limparInstituicaoEPh(o.localExato);
      if (!o.fotoPlaquinha) {
        o.fotoPlaquinha = `/assets/img/plaquinhas/${o.codigo}.jpg`;
      }
    }

    const origem = BANCO_QUIMICO[fLimpa] ? 'Curado' : 'Fallback';
    console.log(`  [OK] ${fLimpa.padEnd(13)} | ${s.nomeIupac.slice(0, 28).padEnd(28)} | ${origem.padEnd(8)} | CID: ${String(cid || 'busca').padEnd(8)} | ${(s.ocorrencias || []).length} placa(s)`);
  }

  fs.writeFileSync(subsPath, JSON.stringify(dados, null, 2), 'utf8');
  console.log(`\n[OK] data/substancias.json enriquecido (${dados.length} substancias; ${genericos} via fallback).\n`);

  // 2. Padronizar instituicao e PH -> pH em todos os HTMLs e JS de public/ e lib/
  const alvos = [];
  const pubDir = path.join(process.cwd(), 'public');
  for (const f of fs.readdirSync(pubDir).filter((x) => x.endsWith('.html'))) alvos.push(path.join(pubDir, f));
  for (const f of fs.readdirSync(path.join(pubDir, 'js')).filter((x) => x.endsWith('.js'))) alvos.push(path.join(pubDir, 'js', f));
  for (const f of fs.readdirSync(path.join(process.cwd(), 'lib')).filter((x) => x.endsWith('.js'))) alvos.push(path.join(process.cwd(), 'lib', f));

  for (const abs of alvos) {
    let txt = fs.readFileSync(abs, 'utf8');
    const orig = txt;
    const base = path.basename(abs);

    // Letreiro 3D da portaria em mapa-pro.js
    if (base === 'mapa-pro.js') {
      txt = txt.replace("ctx.fillText('CEFET-MG', 135, 134);", "ctx.fillText('UFCIMG', 145, 134);");
      txt = txt.replace("ctx.fillText('CAMPUS V', 610, 112);", "ctx.fillText('ESCOLA DE APLICAÇÃO', 515, 112);");
      txt = txt.replace("ctx.fillText('DIVINÓPOLIS', 610, 156);", "ctx.fillText('DIVINÓPOLIS (MG)', 515, 156);");
    }

    // Atualizar o texto visivel na barra superior (navbar-global.js)
    if (base === 'navbar-global.js') {
      txt = txt.replace(/<small>[^<]*<\/small>/, `<small>${INST_COMPLETA}</small>`);
    }

    txt = limparInstituicaoEPh(txt, abs.endsWith('.js'));

    // Garantir que nenhuma string antiga com CEFET restou no aviso do escudo inline
    txt = txt.replace(/\(CEFET-MG Divin\\u00f3polis\)/g, `(${INST_COMPLETA})`);
    txt = txt.replace(/\(CEFET-MG Divinopolis\)/g, `(${INST_COMPLETA})`);

    if (txt !== orig) {
      fs.writeFileSync(abs, txt, 'utf8');
      console.log(`  [ATUALIZADO] ${path.relative(process.cwd(), abs)}`);
    }
  }

  console.log('\n[OK] Instituicao padronizada e ocorrencias de PH corrigidas para pH!');
  console.log('====================================================================\n');
})();