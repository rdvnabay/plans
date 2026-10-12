const CATEGORY_SEPARATOR = "|";

// Keep the existing single-string API and database contract compatible while
// allowing books to carry several preset categories.
export function parseBookCategories(value?: string | null): string[] {
  if (!value?.trim()) return [];
  return [...new Set(value.split(CATEGORY_SEPARATOR).map((category) => category.trim()).filter(Boolean))];
}

export function serializeBookCategories(categories: string[]): string | undefined {
  const normalized = [...new Set(categories.map((category) => category.trim()).filter(Boolean))];
  return normalized.length ? normalized.join(CATEGORY_SEPARATOR) : undefined;
}
