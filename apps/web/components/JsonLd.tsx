/**
 * JsonLd — Injects structured data (JSON-LD) into the page <head>.
 * Use inside Server Components only. Pass a single schema object or
 * an array of schema objects for pages with multiple schemas.
 *
 * Usage:
 *   <JsonLd data={organizationSchema} />
 *   <JsonLd data={[websiteSchema, faqSchema]} />
 */
export default function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
