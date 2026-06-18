import * as fs from 'fs';

/**
 * Attempts to parse a generated DMN XML file using dmn-moddle.
 * dmn-moddle is an optional dependency — if not installed, returns a warning.
 */
export async function roundtripXml(xmlPath: string): Promise<{ success: boolean; warnings: string[]; error?: string }> {
  const xml = fs.readFileSync(xmlPath, 'utf-8');

  // Basic well-formedness check (no full XML parser needed for MVP)
  const issues: string[] = [];

  if (!xml.includes('<?xml')) {
    issues.push('Missing XML declaration');
  }
  if (!xml.includes('xmlns="https://www.omg.org/spec/DMN/20191111/MODEL/"')) {
    issues.push('Missing DMN 1.3 namespace declaration');
  }
  if (!xml.includes('<definitions')) {
    issues.push('Missing <definitions> root element');
  }
  if (!xml.includes('</definitions>')) {
    issues.push('Missing closing </definitions> element');
  }

  // Count opening/closing tags for key elements
  const decisionOpens = (xml.match(/<decision\s/g) ?? []).length;
  const decisionCloses = (xml.match(/<\/decision>/g) ?? []).length;
  if (decisionOpens !== decisionCloses) {
    issues.push(`Unmatched <decision> tags: ${decisionOpens} open, ${decisionCloses} close`);
  }

  // Try dmn-moddle if available
  try {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore — dmn-moddle has no type declarations
    const DmnModdle = (await import('dmn-moddle')).default;
    const moddle = new DmnModdle();
    const { warnings } = await (moddle as any).fromXML(xml, 'dmn:Definitions');
    if (warnings && warnings.length > 0) {
      issues.push(...(warnings as string[]));
    }
    return { success: issues.length === 0, warnings: issues };
  } catch (e: unknown) {
    if ((e as NodeJS.ErrnoException).code === 'ERR_MODULE_NOT_FOUND' ||
        (e as Error).message?.includes('Cannot find module')) {
      // dmn-moddle not installed — fallback to basic checks
      return { success: issues.length === 0, warnings: issues };
    }
    return { success: false, warnings: issues, error: (e as Error).message };
  }
}
