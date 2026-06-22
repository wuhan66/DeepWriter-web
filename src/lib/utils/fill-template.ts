export function fillTemplate(
  template: string,
  variables: Record<string, string>
): string {
  let result = template;
  for (const [key, value] of Object.entries(variables)) {
    if (!value && result.includes(`{{${key}}}`)) {
      result = result.replace(
        new RegExp(`^.*\\{\\{${key}\\}\\}.*$`, 'gm'),
        ''
      );
    }
    result = result.replaceAll(`{{${key}}}`, value);
  }
  return result.replace(/\n{3,}/g, '\n\n').trim();
}
