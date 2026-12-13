// A tiny generator: OpenAPI schemas in, TypeScript types out.
type Schema = {
  type?: string;
  enum?: string[];
  $ref?: string;
  items?: Schema;
  properties?: Record<string, Schema>;
  required?: string[];
};
export type OpenApiDoc = {
  components: { schemas: Record<string, Schema> };
};

function typeOf(s: Schema): string {
  if (s.$ref) return s.$ref.split('/').pop() as string;
  if (s.enum) return s.enum.map((v) => `'${v}'`).join(' | ');
  if (s.type === 'array') return `${typeOf(s.items ?? {})}[]`;
  if (s.type === 'integer' || s.type === 'number') {
    return 'number';
  }
  return s.type === 'boolean' ? 'boolean' : 'string';
}

export function generateTypes(
  doc: OpenApiDoc,
  names: string[],
): string {
  const out = ["// Generated from Orderly's OpenAPI document."];
  for (const name of names) {
    const schema = doc.components.schemas[name];
    out.push('', `export type ${name} = {`);
    for (const [key, prop] of Object.entries(
      schema.properties ?? {},
    )) {
      const optional = schema.required?.includes(key) ? '' : '?';
      out.push(`  ${key}${optional}: ${typeOf(prop)};`);
    }
    out.push('};');
  }
  return out.join('\n') + '\n';
}
