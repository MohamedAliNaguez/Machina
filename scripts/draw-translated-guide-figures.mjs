/**
 * French and Spanish versions of the guide figures, made from the English SVG files that
 * draw-unloading-figures.py and draw-silo-figures.py write. Run again after changing those. Needs a Chromium browser:
 * set PLAYWRIGHT_CHROMIUM_EXECUTABLE to use an installed one. Name languages (fr, es) to draw only those.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const folder = fileURLToPath(new URL('../public/images/guides/', import.meta.url));
const series = (number) => ({
  [`TECHNICSAN  /  ENGINEERING SERIES  /  FIGURE ${number}`]: `TECHNICSAN  /  DOSSIER TECHNIQUE  /  FIGURE ${number}`,
});
// A label is its translated text, or [text, x, anchor] for lines that English placed by width (anchor: middle by default).
const frenchFigures = [
  {
    english: 'pneumatic-unloading-system',
    file: 'systeme-depotage-pneumatique-ciment',
    labels: {
      ...series('01'),
      'A complete pneumatic unloading system': 'Un système de dépotage pneumatique complet',
      'Four connected systems. One compatible installation.':
        'Quatre éléments raccordés. Une seule installation compatible.',
      'Air supply': 'Air comprimé',
      'Ventilation & protection': 'Ventilation et protections',
      RECEIVING: ['SILO DE', 743.08],
      SILO: ['RÉCEPTION', 743.08],
      'TANKER VESSEL': 'CUVE DE LA CITERNE',
      'Air distribution': 'Distribution d’air',
      'Discharge pipeline': ['Conduite de dépotage', 512],
      Compressor: 'Compresseur',
      'Tanker vessel': 'Cuve de la citerne',
      'Discharge line': 'Conduite',
      'Receiving silo': 'Silo de réception',
      'Conceptual illustration · Not to scale · Not an operating or installation drawing':
        'Schéma de principe · Sans échelle · Ni plan de montage, ni consigne d’exploitation',
      'Equipment ratings, ventilation and protection require project-specific verification.':
        'Les caractéristiques, la ventilation et les protections doivent être vérifiées pour chaque projet.',
    },
  },
  {
    english: 'discharge-rate-turnaround',
    file: 'temps-depotage-citerne-ciment',
    labels: {
      ...series('02'),
      'Discharge rate and vehicle turnaround': 'Débit de dépotage et temps d’immobilisation',
      'Scenario: 25-tonne payload + 15 minutes of additional handling':
        'Scénario : charge utile de 25 tonnes + 15 minutes d’opérations annexes',
      'Assumed average material discharge rate': 'Débit de dépotage moyen supposé',
      'Total turnaround (minutes)': 'Immobilisation totale (minutes)',
      '52.5 min': '52,5 min',
      '33.75 min': '33,75 min',
      'Material transfer': 'Transfert',
      'Additional handling': 'Opérations annexes',
      'Total turnaround = payload ÷ discharge rate × 60 + additional handling':
        'Immobilisation totale = charge utile ÷ débit de dépotage × 60 + opérations annexes',
      'Mathematical scenarios only · Actual discharge performance requires a project-specific assessment.':
        'Scénarios de calcul uniquement · Les performances réelles demandent une étude propre au projet.',
    },
  },
  {
    english: 'annual-fleet-time',
    file: 'temps-libere-flotte-citernes',
    labels: {
      ...series('03'),
      'What 30 minutes can mean across a fleet': 'Ce que représentent 30 minutes pour une flotte',
      'Scenario: 5 vehicles × 300 annual deliveries per vehicle = 1,500 deliveries':
        'Scénario : 5 véhicules × 300 livraisons par an et par véhicule = 1 500 livraisons',
      1000: '1 000',
      1250: '1 250',
      1500: '1 500',
      1750: '1 750',
      2000: '2 000',
      'Annual vehicle-hours occupied by turnaround': 'Heures-véhicule d’immobilisation par an',
      Current: ['Actuel', 150],
      Target: ['Visé', 150],
      '1,875 h': '1 875 h',
      '1,125 h': '1 125 h',
      released: ['libérées', 602.44],
      'VEHICLE-HOURS RELEASED PER YEAR': 'HEURES-VÉHICULE LIBÉRÉES PAR AN',
      'Time released = vehicles × annual deliveries per vehicle × minutes released per delivery ÷ 60':
        'Temps libéré = véhicules × livraisons annuelles par véhicule × minutes libérées par livraison ÷ 60',
      'Illustrative scenario · Released time and economic value do not automatically become cash savings.':
        'Scénario d’exemple · Le temps libéré ne devient pas automatiquement une économie de trésorerie.',
    },
  },
  {
    english: 'silo-usable-inventory',
    file: 'stock-utile-silo-ciment',
    labels: {
      ...series('01'),
      'Nominal volume is not usable inventory': 'Le volume nominal n’est pas le stock utile',
      'Scenario: 80 m³ × 1.20 t/m³ · 90% assumed fill · 4 t unavailable allowance':
        'Scénario : 80 m³ × 1,20 t/m³ · remplissage supposé de 90 % · 4 t indisponibles',
      'Calculated material mass (tonnes)': 'Masse de produit calculée (tonnes)',
      'Full geometric': ['Volume', 234, 'end'],
      'volume basis': ['géométrique total', 234, 'end'],
      'At assumed': ['Au remplissage', 234, 'end'],
      'filling fraction': ['supposé', 234, 'end'],
      'Estimated usable': ['Stock utile', 234, 'end'],
      inventory: ['estimé', 234, 'end'],
      '96 × 0.90 = 86.4 t': '96 × 0,90 = 86,4 t',
      '86.4 − 4 = 82.4 t usable': '86,4 − 4 = 82,4 t utiles',
      'Illustrative volume calculation · 90% is not a universal safe filling recommendation':
        'Exemple de calcul · Le taux de 90 % n’est pas une recommandation générale de sécurité',
      'Approved fill level, permissible stored mass and structural limits require separate verification.':
        'Vérifiez séparément le niveau approuvé, la masse stockée admissible et les limites de structure.',
    },
  },
  {
    english: 'silo-demand-delivery',
    file: 'stock-cible-livraison-silo',
    labels: {
      ...series('02'),
      'Plan for demand and the delivery': 'Prévoir la consommation et la livraison',
      'Conservative scenario: a complete tanker arrives at the reorder point':
        'Scénario prudent : une citerne complète arrive au seuil de commande',
      'Working inventory target (tonnes)': 'Stock cible (tonnes)',
      Reserve: ['Réserve', 138.24],
      'Lead-time demand': ['Besoin avant livraison', 358.56],
      'Full delivery': ['Livraison complète', 633.96],
      'Reorder point': 'Seuil de commande',
      'Working inventory': '',
      target: 'Stock cible, livraison comprise',
      'Nominal volume': '',
      required: 'Volume nominal nécessaire',
      '32 t/day · 1-day lead time · 0.5-day reserve · 28 t delivery':
        '32 t/jour · délai de 1 jour · réserve de 0,5 jour · livraison de 28 t',
      'Nominal volume = (76 t target + 4 t unavailable) ÷ (1.20 t/m³ × 0.90)':
        'Volume nominal = (76 t de stock cible + 4 t indisponibles) ÷ (1,20 t/m³ × 0,90)',
      'Illustrative planning only · Verify actual receiving capacity before every delivery.':
        'Exemple de calcul uniquement · Vérifiez la place réellement disponible avant chaque livraison.',
    },
  },
  {
    english: 'silo-density-sensitivity',
    file: 'densite-ciment-capacite-silo',
    labels: {
      ...series('03'),
      'Bulk density changes the inventory': 'La densité apparente modifie le stock',
      'Scenario: 80 m³ nominal volume · 90% assumed fill · 4 t unavailable allowance':
        'Scénario : volume nominal de 80 m³ · remplissage supposé de 90 % · 4 t indisponibles',
      'Hypothetical bulk density (t/m³)': 'Densité apparente hypothétique (t/m³)',
      'Estimated usable inventory (tonnes)': 'Stock utile estimé (tonnes)',
      'Usable inventory = nominal volume × bulk density × assumed fill fraction − unavailable allowance':
        'Stock utile = volume nominal × densité apparente × remplissage supposé − produit indisponible',
      'Hypothetical densities · Volume needs and structural loading must both be assessed.':
        'Densités hypothétiques · Étudiez à la fois le volume nécessaire et les charges sur la structure.',
    },
  },
];
const spanishSeries = (number) => ({
  [`TECHNICSAN  /  ENGINEERING SERIES  /  FIGURE ${number}`]: `TECHNICSAN  /  SERIE TÉCNICA  /  FIGURA ${number}`,
});
const spanishFigures = [
  {
    english: 'pneumatic-unloading-system',
    file: 'sistema-descarga-neumatica-cemento',
    labels: {
      ...spanishSeries('01'),
      'A complete pneumatic unloading system': 'Un sistema completo de descarga neumática',
      'Four connected systems. One compatible installation.':
        'Cuatro sistemas conectados. Una sola instalación compatible.',
      'Air supply': 'Suministro de aire',
      'Ventilation & protection': 'Ventilación y protección',
      RECEIVING: ['SILO', 743.08],
      SILO: ['RECEPTOR', 743.08],
      'TANKER VESSEL': 'TANQUE DE LA CISTERNA',
      'Air distribution': 'Distribución de aire',
      'Discharge pipeline': ['Tubería de descarga', 512],
      Compressor: 'Compresor',
      'Tanker vessel': 'Tanque de la cisterna',
      'Discharge line': 'Tubería',
      'Receiving silo': 'Silo receptor',
      'Conceptual illustration · Not to scale · Not an operating or installation drawing':
        'Ilustración conceptual · Sin escala · No es un plano de operación ni de instalación',
      'Equipment ratings, ventilation and protection require project-specific verification.':
        'Las características, la ventilación y la protección deben comprobarse en cada proyecto.',
    },
  },
  {
    english: 'discharge-rate-turnaround',
    file: 'tiempo-descarga-cisterna-cemento',
    labels: {
      ...spanishSeries('02'),
      'Discharge rate and vehicle turnaround': 'Velocidad de descarga y tiempo del vehículo',
      'Scenario: 25-tonne payload + 15 minutes of additional handling':
        'Escenario: carga útil de 25 toneladas + 15 minutos de operaciones adicionales',
      'Assumed average material discharge rate': 'Velocidad media de descarga supuesta',
      'Total turnaround (minutes)': 'Tiempo total (minutos)',
      '52.5 min': '52,5 min',
      '33.75 min': '33,75 min',
      'Material transfer': 'Descarga',
      'Additional handling': 'Operaciones adicionales',
      'Total turnaround = payload ÷ discharge rate × 60 + additional handling':
        'Tiempo total = carga útil ÷ velocidad de descarga × 60 + operaciones adicionales',
      'Mathematical scenarios only · Actual discharge performance requires a project-specific assessment.':
        'Solo escenarios de cálculo · El rendimiento real exige una evaluación propia del proyecto.',
    },
  },
  {
    english: 'annual-fleet-time',
    file: 'tiempo-liberado-flota-cisternas',
    labels: {
      ...spanishSeries('03'),
      'What 30 minutes can mean across a fleet': 'Lo que suponen 30 minutos para una flota',
      'Scenario: 5 vehicles × 300 annual deliveries per vehicle = 1,500 deliveries':
        'Escenario: 5 vehículos × 300 entregas al año por vehículo = 1500 entregas',
      1000: '1000',
      1250: '1250',
      1500: '1500',
      1750: '1750',
      2000: '2000',
      'Annual vehicle-hours occupied by turnaround': 'Horas de vehículo ocupadas al año',
      Current: ['Actual', 150],
      Target: ['Objetivo', 150],
      '1,875 h': '1875 h',
      '1,125 h': '1125 h',
      released: ['liberadas', 602.44],
      'VEHICLE-HOURS RELEASED PER YEAR': 'HORAS DE VEHÍCULO LIBERADAS AL AÑO',
      'Time released = vehicles × annual deliveries per vehicle × minutes released per delivery ÷ 60':
        'Tiempo liberado = vehículos × entregas al año por vehículo × minutos liberados por entrega ÷ 60',
      'Illustrative scenario · Released time and economic value do not automatically become cash savings.':
        'Escenario de ejemplo · El tiempo liberado no se convierte automáticamente en ahorro de dinero.',
    },
  },
  {
    english: 'silo-usable-inventory',
    file: 'existencias-utiles-silo-cemento',
    labels: {
      ...spanishSeries('01'),
      'Nominal volume is not usable inventory': 'El volumen nominal no son existencias útiles',
      'Scenario: 80 m³ × 1.20 t/m³ · 90% assumed fill · 4 t unavailable allowance':
        'Escenario: 80 m³ × 1,20 t/m³ · llenado supuesto del 90 % · 4 t no disponibles',
      'Calculated material mass (tonnes)': 'Masa de material calculada (toneladas)',
      'Full geometric': ['Volumen', 234, 'end'],
      'volume basis': ['geométrico total', 234, 'end'],
      'At assumed': ['Con el llenado', 234, 'end'],
      'filling fraction': ['supuesto', 234, 'end'],
      'Estimated usable': ['Existencias', 234, 'end'],
      inventory: ['útiles estimadas', 234, 'end'],
      '96 × 0.90 = 86.4 t': '96 × 0,90 = 86,4 t',
      '86.4 − 4 = 82.4 t usable': '86,4 − 4 = 82,4 t útiles',
      'Illustrative volume calculation · 90% is not a universal safe filling recommendation':
        'Ejemplo de cálculo · El 90 % no es una recomendación general de llenado seguro',
      'Approved fill level, permissible stored mass and structural limits require separate verification.':
        'Compruebe por separado el nivel aprobado, la masa admisible y los límites de la estructura.',
    },
  },
  {
    english: 'silo-demand-delivery',
    file: 'demanda-entrega-silo-cemento',
    labels: {
      ...spanishSeries('02'),
      'Plan for demand and the delivery': 'Prever el consumo y la entrega',
      'Conservative scenario: a complete tanker arrives at the reorder point':
        'Escenario prudente: una cisterna completa llega en el punto de pedido',
      'Working inventory target (tonnes)': 'Objetivo de existencias (toneladas)',
      Reserve: ['Reserva', 138.24],
      'Lead-time demand': ['Consumo hasta la entrega', 358.56],
      'Full delivery': ['Entrega completa', 633.96],
      'Reorder point': 'Punto de pedido',
      'Working inventory': '',
      target: 'Objetivo, con la entrega incluida',
      'Nominal volume': '',
      required: 'Volumen nominal necesario',
      '32 t/day · 1-day lead time · 0.5-day reserve · 28 t delivery':
        '32 t/día · plazo de 1 día · reserva de 0,5 días · entrega de 28 t',
      'Nominal volume = (76 t target + 4 t unavailable) ÷ (1.20 t/m³ × 0.90)':
        'Volumen nominal = (76 t de objetivo + 4 t no disponibles) ÷ (1,20 t/m³ × 0,90)',
      'Illustrative planning only · Verify actual receiving capacity before every delivery.':
        'Solo un ejemplo de cálculo · Compruebe el espacio disponible antes de cada entrega.',
    },
  },
  {
    english: 'silo-density-sensitivity',
    file: 'densidad-cemento-capacidad-silo',
    labels: {
      ...spanishSeries('03'),
      'Bulk density changes the inventory': 'La densidad aparente cambia las existencias',
      'Scenario: 80 m³ nominal volume · 90% assumed fill · 4 t unavailable allowance':
        'Escenario: volumen nominal de 80 m³ · llenado supuesto del 90 % · 4 t no disponibles',
      'Hypothetical bulk density (t/m³)': 'Densidad aparente hipotética (t/m³)',
      'Estimated usable inventory (tonnes)': 'Existencias útiles estimadas (toneladas)',
      'Usable inventory = nominal volume × bulk density × assumed fill fraction − unavailable allowance':
        'Existencias útiles = volumen nominal × densidad aparente × llenado supuesto − material no disponible',
      'Hypothetical densities · Volume needs and structural loading must both be assessed.':
        'Densidades hipotéticas · Evalúe tanto el volumen necesario como las cargas en la estructura.',
    },
  },
];
const languages = { fr: frenchFigures, es: spanishFigures };
const chosen = process.argv.slice(2).filter((code) => languages[code]);

/** Text that reads the same, apart from the decimal comma. */
const unchanged = /^\d+(?:\.\d+)?(?: (?:t\/h|min|h|t|m³))?$/;
const nonBreaking = (text) => text.replace(/(?<=\d) (?=\d{3}|%)| (?=[:÷×])/g, '\u00a0');

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
});
const page = await browser.newPage({
  viewport: { width: 1200, height: 800 },
  deviceScaleFactor: 2,
});
const work = (chosen.length ? chosen : Object.keys(languages)).flatMap((code) =>
  languages[code].map((figure) => ({ ...figure, code })),
);
for (const { english, file, labels, code } of work) {
  await mkdir(`${folder}${code}`, { recursive: true });
  const unused = new Set(Object.keys(labels));
  const source = await readFile(`${folder}${english}.svg`, 'utf8');
  const svg = source
    .replace(/<text ([^>]*)>([^<]*)<\/text>/g, (match, attributes, escaped) => {
      const text = escaped.replaceAll('&amp;', '&').trim();
      const label = labels[text];
      if (label === undefined) {
        if (unchanged.test(text))
          return match.replace(`>${escaped}<`, `>${escaped.replace('.', ',')}<`);
        throw new Error(`${english}: add the ${code} label for "${text}"`);
      }
      unused.delete(text);
      const [value, centre, anchor = 'middle'] = Array.isArray(label) ? label : [label];
      if (centre === undefined) return `<text ${attributes}>${nonBreaking(value)}</text>`;
      const y = attributes.match(/(?:translate\([\d.]+ | y=")([\d.]+)/)[1];
      const style = attributes.match(/style="([^"]*)"/)[1].replace(/; text-anchor: \w+/, '');
      return `<text style="${style}; text-anchor: ${anchor}" x="${centre}" y="${y}">${nonBreaking(value)}</text>`;
    })
    .replaceAll("'DejaVu Sans'", "'DejaVu Sans', Verdana, sans-serif")
    .replace(/[ \t]+$/gm, '');
  if (unused.size) throw new Error(`${english}: labels not found: ${[...unused].join(', ')}`);
  await writeFile(`${folder}${code}/${file}.svg`, svg);
  await page.setContent(
    `<style>body{margin:0}svg{display:block;width:1200px;height:800px}</style>${svg.slice(svg.indexOf('<svg'))}`,
  );
  await sharp(await page.screenshot())
    .webp({ quality: 90 })
    .toFile(`${folder}${code}/${file}.webp`);
}
await browser.close();
console.log(`Wrote ${work.length} figures to ${folder}`);
