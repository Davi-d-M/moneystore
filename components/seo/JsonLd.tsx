const baseUrl = 'https://apexmarkets.co.ke';
const storeName = 'Apex Markets';
const contactPhone = '+254769345599';

function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export default function JsonLd() {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${baseUrl}/#org`,
    "name": storeName,
    "description": "Apex Markets is an electronics store for phones, laptops, TVs, audio and accessories across Kenya.",
    "url": baseUrl,
    "logo": `${baseUrl}/favicon.svg`,
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": contactPhone,
      "contactType": "customer service",
      "url": `${baseUrl}/contact`,
      "description": "Apex Markets support can help with electronics orders, payments, delivery, returns, and product details.",
      "areaServed": "KE",
      "availableLanguage": "English",
      "hoursAvailable": {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
          .map(day => `https://schema.org/${day}`),
        "opens": "00:00",
        "closes": "23:59"
      }
    }
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationSchema) }}
    />
  );
}
