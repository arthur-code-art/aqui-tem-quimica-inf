const fs = require('fs');
const path = require('path');

const CAMPUS_CENTER = [-20.172405334255647, -44.90999115582297];

function distMetros(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const r = (v) => (v * Math.PI) / 180;
  const dLat = r(lat2 - lat1);
  const dLng = r(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const subsPath = path.join(process.cwd(), 'data', 'substancias.json');
const dados = JSON.parse(fs.readFileSync(subsPath, 'utf8'));

let corrigidos = 0;
const porZona = {};

for (const s of dados) {
  for (const o of (s.ocorrencias || [])) {
    let lat = Number(o.lat);
    let lng = Number(o.lng);
    const invalido = !Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0);
    const foraCampus = !invalido && distMetros(lat, lng, CAMPUS_CENTER[0], CAMPUS_CENTER[1]) > 350;

    if (invalido || foraCampus) {
      lat = CAMPUS_CENTER[0];
      lng = CAMPUS_CENTER[1];
      o.lat = Number(lat.toFixed(6));
      o.lng = Number(lng.toFixed(6));
      corrigidos++;
    } else {
      o.lat = Number(lat.toFixed(6));
      o.lng = Number(lng.toFixed(6));
    }

    if (!porZona[o.zona]) porZona[o.zona] = [];
    porZona[o.zona].push({ codigo: o.codigo, lat: o.lat, lng: o.lng, local: o.localExato });
  }
}

fs.writeFileSync(subsPath, JSON.stringify(dados, null, 2), 'utf8');

console.log('\n================ AUDITORIA DE COORDENADAS DO SATELITE ================');
for (const zona of Object.keys(porZona).sort()) {
  const itens = porZona[zona];
  const mediaLat = itens.reduce((a, b) => a + b.lat, 0) / itens.length;
  const mediaLng = itens.reduce((a, b) => a + b.lng, 0) / itens.length;
  const dCentro = Math.round(distMetros(mediaLat, mediaLng, CAMPUS_CENTER[0], CAMPUS_CENTER[1]));
  const unicos = new Set(itens.map((x) => `${x.lat.toFixed(5)},${x.lng.toFixed(5)}`)).size;
  console.log(
    `  ${zona.padEnd(28)} | ${String(itens.length).padStart(2)} placa(s) | ` +
    `${mediaLat.toFixed(6)}, ${mediaLng.toFixed(6)} | ${String(dCentro).padStart(3)}m do centro | ${unicos} ponto(s)`
  );
}
console.log('----------------------------------------------------------------------');
console.log(`  Pontos invalidos/fora do campus reparados: ${corrigidos}`);
console.log('======================================================================\n');