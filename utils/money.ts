// "Item total: $39.98" -> 39.98
export function parseMoney(text: string): number {
  return Number(text.replace(/[^0-9.]/g, ''));
}