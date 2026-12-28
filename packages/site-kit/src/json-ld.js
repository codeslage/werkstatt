/**
 * Baut die strukturierten Daten für Suchmaschinen und KI-Assistenten; fehlende Angaben fehlen auch dort.
 * @param {import('./schema/business.js').Business} business
 * @param {string | URL} base Adresse der Seite, gegen die Pfade absolut werden
 * @returns {string} JSON, das gefahrlos in ein `<script>`-Element passt
 */
export function businessJsonLd(business, base) {
  const { address } = business;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: business.name,
    description: business.description,
    url: new URL('/', base).href,
    image: business.image && new URL(business.image, base).href,
    telephone: business.telephone,
    email: business.email,
    address: address && {
      '@type': 'PostalAddress',
      streetAddress: address.street,
      postalCode: address.postalCode,
      addressLocality: address.city,
      addressCountry: 'DE',
    },
    areaServed: business.areaServed.map((name) => ({ '@type': 'Place', name })),
    priceRange: business.priceRange,
    sameAs: business.profiles,
  };
  // Ein `<` im Text könnte mit `</script>` das Element beenden; `<` liest JSON.parse wieder als `<`.
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}
