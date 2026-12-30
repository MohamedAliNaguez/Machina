/** Keeps figures with their units, and the groups of a long number together. */
export const spanishSpacing = (text: string) =>
  text
    .replace(/(?<=\d) (?=\d{3}(?!\d))/g, '\u202f')
    .replace(
      /(?<=\d) (?=(?:%|€|°C|(?:t|m³|m²|mm|cm|m|kW|kWh|kg|km|L|toneladas|min|minutos|h|horas|meses|bar|MPa|kPa|psi|hp|rpm|días|años|ejes|tolvas)(?![\p{L}\d])))/gu,
      '\u00a0',
    );
