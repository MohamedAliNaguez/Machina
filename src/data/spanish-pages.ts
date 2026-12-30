import { spanishSpacing } from '../lib/spanish-spacing';

export interface SpanishPage {
  slug: string;
  /** Search result title and description. */
  title: string;
  description: string;
}
const page = (slug: string, title: string, description: string): SpanishPage => ({
  slug,
  title: spanishSpacing(title),
  description: spanishSpacing(description),
});

/**
 * Address and search text of the Spanish pages, by record. The text on the pages is in spanish/.
 * Never change a published address.
 */
export const spanishPages: Record<
  'categories' | 'machines' | 'guides',
  Partial<Record<string, SpanishPage>>
> = {
  categories: {
    'cement-bulker': page(
      'cisternas-de-cemento',
      'Cisternas de cemento a granel tipo V y tipo W',
      'Compare semirremolques cisterna de cemento tipo V y tipo W por volumen, tolvas y conexión al silo. Solicite una cotización para descarga neumática.',
    ),
    compressors: page(
      'compresores-para-cisternas-de-cemento',
      'Compresores para cisternas de cemento a granel',
      'Compare los compresores BNB 72 y BNB 102, eléctricos y diésel, para descargar cisternas de cemento: caudal de aire, presión de trabajo y dimensiones.',
    ),
    silos: page(
      'silos-de-cemento',
      'Silos de cemento de 25 a 3000 toneladas',
      'Compare siete grupos de silos de cemento de 25 a 3000 toneladas. Vea las galerías, calcule el almacenamiento útil y solicite una cotización.',
    ),
    mixers: page(
      'camiones-hormigonera',
      'Camiones hormigonera y semirremolques mezcladores',
      'Compare hormigoneras de vía húmeda, ligeras, estándar, semirremolque, para túneles y a medida: capacidad del tambor, chasis y sistema de descarga.',
    ),
    'lpg-catalog': page(
      'cisternas-y-tanques-glp',
      'Tanques de GLP, cisternas y skids de llenado',
      'Compare tanques de GLP, semirremolques y camiones cisterna, skids con surtidor o con básculas para cilindros y vaporizadores según el uso.',
    ),
    'fuel-tankers-and-storage': page(
      'cisternas-y-tanques-de-combustible',
      'Semirremolques cisterna y tanques de combustible',
      'Compare semirremolques cisterna de combustible y tanques de pared simple o doble pared para transportar combustible a granel y almacenarlo.',
    ),
  },
  machines: {
    'v-type-silobas': page(
      'cisterna-de-cemento-tipo-v',
      'Cisterna de cemento tipo V de 30, 34 o 37 m³',
      'Compare cisternas de cemento tipo V de 30, 34 y 37 m³ para descarga neumática. Indique la carga útil y la conexión del silo al pedir la cotización.',
    ),
    'w-type-silobas': page(
      'cisterna-de-cemento-tipo-w',
      'Cisterna de cemento tipo W de 31 a 60 m³',
      'Compare cisternas de cemento tipo W de 31 a 60 m³, con una a cinco tolvas de descarga. Revise los materiales, las cargas por eje y las salidas.',
    ),
    'bnb-72-d': page(
      'compresor-diesel-bnb-72-d',
      'Compresor diésel BNB 72-D para cisterna de cemento',
      'Compare el compresor diésel BNB 72-D para descargar cemento sin suministro eléctrico. Revise la presión de trabajo, el peso instalado y el bastidor.',
    ),
    'bnb-72-e': page(
      'compresor-electrico-bnb-72-e',
      'Compresor eléctrico BNB 72-E para cemento a granel',
      'Solicite una cotización del compresor eléctrico BNB 72-E para cisternas de cemento. Revise presión, caudal de aire, suministro eléctrico y bastidor.',
    ),
    'bnb-102-diesel': page(
      'compresor-diesel-bnb-102-d',
      'Compresor diésel BNB 102-D para cisterna de cemento',
      'Compare el compresor diésel BNB 102-D para descargar cemento. Revise el caudal de aire publicado, la presión de trabajo y los requisitos de instalación.',
    ),
    'bnb-102-electric': page(
      'compresor-electrico-bnb-102-e',
      'Compresor eléctrico BNB 102-E para cemento a granel',
      'Compare el compresor eléctrico BNB 102-E para la descarga neumática de cemento: motor de 22 kW, caudal de aire publicado y requisitos eléctricos.',
    ),
    'silos-25-30-50': page(
      'silos-de-cemento-25-30-50-toneladas',
      'Silos de cemento de 25, 30 y 50 toneladas',
      'Compare silos de cemento de 25, 30 y 50 toneladas. Revise las existencias útiles, el espacio disponible, el llenado y la altura de descarga.',
    ),
    'silos-75-100-125': page(
      'silos-de-cemento-75-100-125-toneladas',
      'Silos de cemento de 75, 100 y 125 toneladas',
      'Compare silos de cemento de 75, 100 y 125 toneladas por entrega, reserva, capacidad útil, superficie ocupada y altura de descarga.',
    ),
    'silos-150-200-250': page(
      'silos-de-cemento-150-200-250-toneladas',
      'Silos de cemento de 150, 200 y 250 toneladas',
      'Compare silos de cemento de 150, 200 y 250 toneladas. Planifique las existencias por tipo de cemento y revise la distribución y las conexiones.',
    ),
    'silos-300-500': page(
      'silos-de-cemento-300-500-toneladas',
      'Silos de cemento de 300 y 500 toneladas',
      'Compare silos de cemento de 300 y 500 toneladas según el almacenamiento útil, la recepción, el ritmo de descarga y la conexión con la planta.',
    ),
    'silos-500-1000': page(
      'silos-de-cemento-1000-toneladas',
      'Silos de cemento de 1000 toneladas',
      'Conozca el grupo de silos de cemento de 1000 toneladas. Planifique el almacenamiento útil, la entrega, el montaje, los cimientos y las conexiones.',
    ),
    'silos-1000-2000': page(
      'silos-de-cemento-2000-toneladas',
      'Silos de cemento de 2000 toneladas',
      'Compare el grupo de silos de cemento de 2000 toneladas con varios depósitos: separación de existencias, transferencia simultánea e instalación.',
    ),
    'silos-2000-2500-3000': page(
      'silos-de-cemento-2500-3000-toneladas',
      'Silos de cemento de 2500 y 3000 toneladas',
      'Compare silos de cemento de 2500 y 3000 toneladas por existencias por depósito, ritmo de alimentación, secuencia de montaje y fase del proyecto.',
    ),
    'standard-concrete-mixer': page(
      'camion-hormigonera',
      'Camión hormigonera estándar',
      'Defina un camión hormigonera estándar para pedidos de flota. Confirme el tambor, el montaje, el accionamiento hidráulico y la descarga para su chasis.',
    ),
    'wet-system': page(
      'hormigonera-via-humeda',
      'Camión hormigonera de vía húmeda',
      'Conozca los camiones hormigonera de vía húmeda. Compare el llenado nominal con el volumen del tambor y confirme el chasis y la canaleta.',
    ),
    lightweight: page(
      'hormigonera-ligera',
      'Camión hormigonera ligero',
      'Compare una hormigonera ligera con el volumen nominal que necesita. Revise el peso instalado, la tara del camión completo y las cargas por eje.',
    ),
    'semi-trailer-mixer': page(
      'semirremolque-hormigonera',
      'Semirremolque hormigonera para cabeza tractora',
      'Compare semirremolques hormigonera por capacidad nominal del tambor, tara completa, carga sobre el kingpin y conexiones con la cabeza tractora.',
    ),
    'tunnel-mixer': page(
      'hormigonera-para-tuneles',
      'Hormigonera de perfil bajo para túneles',
      'Conozca una hormigonera de perfil bajo para túneles y obras con poco espacio. Revise la altura de circulación, la de carga y el espacio de descarga.',
    ),
    'custom-mixer': page(
      'hormigonera-a-medida',
      'Hormigoneras a medida para proyectos especiales',
      'Defina una hormigonera a medida según el volumen por amasada, el chasis o soporte, el accionamiento, la altura de carga y el alcance de descarga.',
    ),
    'lpg-semi-trailer': page(
      'semirremolque-cisterna-glp',
      'Semirremolque cisterna de GLP de 42 a 60 m³',
      'Compare semirremolques cisterna de GLP de 42–60 m³ para entregas a granel. Defina la cabeza tractora, la carga útil permitida y la transferencia.',
    ),
    'lpg-bobtail': page(
      'camion-cisterna-glp',
      'Camión cisterna de GLP (bobtail) de 7 a 34 m³',
      'Compare cisternas de GLP de 7–34 m³ para camiones rígidos. Revise el chasis, el accionamiento de la bomba, la transferencia y la entrega con medidor.',
    ),
    'lpg-bulk-storage-tank': page(
      'tanque-almacenamiento-glp',
      'Tanques de almacenamiento de GLP de 10 a 200 m³',
      'Compare tanques de GLP a granel de 10–200 m³, aéreos y enterrados. Revise la orientación del tanque, las existencias útiles y las conexiones.',
    ),
    'lpg-domestic-tank': page(
      'tanque-domestico-glp',
      'Tanques domésticos de GLP de 1 a 10 m³',
      'Conozca los tanques domésticos de GLP de 1–10 m³ para viviendas y pequeños comercios. Compare la instalación, el acceso y la demanda de vapor.',
    ),
    'lpg-dispenser-skid-system': page(
      'skid-glp-con-surtidor',
      'Skid de GLP con surtidor y medidor',
      'Conozca el skid de GLP con surtidor para repostar vehículos o llenar cilindros con medidor. Defina el tanque, los puestos, la pistola y el caudal.',
    ),
    'lpg-scale-skid-system': page(
      'skid-glp-con-basculas',
      'Skid con báscula para llenar cilindros de GLP',
      'Skid para llenar cilindros de GLP hasta un peso neto objetivo. Defina los cilindros, las válvulas, el pesaje y los cilindros por hora que necesita.',
    ),
    'lpg-vaporiser': page(
      'vaporizador-glp',
      'Vaporizador vertical de GLP',
      'Defina un vaporizador vertical de GLP según la demanda de vapor en kg/h, la presión de salida y la fuente de calor. Revise aparte el tamaño.',
    ),
    'fuel-tanker-trailer': page(
      'semirremolque-cisterna-combustible',
      'Semirremolque cisterna para combustible a granel',
      'Defina un semirremolque cisterna de combustible para carretera. Compare compartimentos, carga útil, conexiones y compatibilidad con la tractora.',
    ),
    'single-wall-fuel-storage-tank': page(
      'tanque-combustible-pared-simple',
      'Tanque de combustible de acero de pared simple',
      'Compare tanques de acero de pared simple para combustible por volumen útil, distribución, suministro y alcance de la contención separada.',
    ),
    'double-wall-fuel-storage-tank': page(
      'tanque-combustible-doble-pared',
      'Tanque de combustible de acero de doble pared',
      'Compare tanques de acero de doble pared para combustible por volumen útil, distribución y suministro. Defina la vigilancia intermedia y la alarma.',
    ),
  },
  guides: {
    'guide-cement-bulker-unloading': page(
      'descarga-cisterna-de-cemento-compresor',
      'Descarga de cemento: cómo elegir el compresor',
      'Compare compresores en su punto de trabajo para la descarga neumática de cemento y calcule el tiempo de descarga, el tiempo total y los costes de la flota.',
    ),
    'guide-cement-bulker-enquiry': page(
      'comprar-cisterna-de-cemento-cotizacion',
      'Guía para comprar una cisterna de cemento y cotizar',
      'Calcule la carga útil, compare configuraciones y prepare la solicitud de cotización con los datos de la cabeza tractora, la carga y la descarga.',
    ),
    'guide-cement-bulker-types': page(
      'cisterna-de-cemento-tipo-v-o-tipo-w',
      'Cisterna de cemento tipo V o W: cómo elegir',
      'Compare las cisternas de cemento tipo V y tipo W por volumen, tolvas, material y peso en vacío, y vea cuándo un tanque más grande transporta más cemento.',
    ),
    'guide-cement-silo-capacity': page(
      'capacidad-silo-de-cemento-calculo',
      'Capacidad de un silo de cemento en toneladas y m³',
      'Calcule el consumo de cemento, planifique las entregas y compare silos, existencias útiles y requisitos de instalación para su planta de hormigón.',
    ),
  },
};

/** Search text for the other Spanish pages. */
export const spanishPageSearch: Partial<Record<string, Omit<SpanishPage, 'slug'>>> = {
  home: {
    title: spanishSpacing('Cisternas de cemento, silos, GLP y hormigoneras'),
    description: spanishSpacing(
      'Cisternas de cemento, equipos para GLP, compresores, camiones hormigonera, silos y tanques de combustible. Solicite una cotización a TECHNICSAN, en Ankara, Turquía.',
    ),
  },
  contact: {
    title: spanishSpacing('Contacto y cotización de equipos industriales'),
    description: spanishSpacing(
      'Solicite una cotización a TECHNICSAN: hi@technicsan.com o +90 532 712 24 17. Indique el equipo, la capacidad, el uso previsto y el lugar de entrega.',
    ),
  },
  machines: {
    title: spanishSpacing('Cisternas, silos, hormigoneras y compresores'),
    description: spanishSpacing(
      'Todos los equipos TECHNICSAN: cisternas de cemento, tanques de GLP, compresores, camiones hormigonera, silos de cemento y tanques de combustible.',
    ),
  },
  guides: {
    title: spanishSpacing('Guías para elegir equipos industriales'),
    description: spanishSpacing(
      'Consulte la guía de compra de cisternas de cemento, la guía de descarga neumática y compresores, y la calculadora de silos de cemento.',
    ),
  },
  about: {
    title: spanishSpacing('Historia y catálogo de equipos de TECHNICSAN'),
    description: spanishSpacing(
      'Conozca la historia de TECHNICSAN, desde los compresores y las cisternas de cemento hasta los equipos para GLP, las hormigoneras y los silos.',
    ),
  },
  privacy: {
    title: spanishSpacing('Aviso de privacidad'),
    description: spanishSpacing(
      'Vea qué información recoge TECHNICSAN en las consultas sobre equipos, cómo se usa y con quién contactar por temas de privacidad.',
    ),
  },
};
