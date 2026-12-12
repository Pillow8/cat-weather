export function finiteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
}

export function nonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' ? value.trim() || undefined : undefined;
}

export function validCoordinates(latitude: number, longitude: number): boolean {
  return Number.isFinite(latitude) && Math.abs(latitude) <= 90
    && Number.isFinite(longitude) && Math.abs(longitude) <= 180;
}

export function normalizeCityName(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}|[\s'’\-]/gu, '');
  if (cleaned.length > 2) {
    return cleaned.replace(/(?:自治州|特别行政区|新区|地区|市|县|区|省)$/, '');
  }
  return cleaned.replace(/市$/, '');
}

export function uvLevel(uv: number): string {
  return uv < 3 ? '较弱' : uv < 6 ? '中等' : uv < 8 ? '偏强' : '很强';
}
