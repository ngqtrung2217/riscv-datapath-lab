/** Parse/format giá trị 32-bit cho các ô nhập liệu. */

export function parseU32(text: string): number | null {
  const t = text.trim();
  if (t.length === 0) return null;
  let value: number;
  if (/^0x[0-9a-f]+$/i.test(t)) {
    value = Number.parseInt(t.slice(2), 16);
  } else if (/^[0-9]+$/.test(t)) {
    value = Number.parseInt(t, 10);
  } else {
    return null;
  }
  if (!Number.isFinite(value) || value < 0 || value > 0xffffffff) return null;
  return value >>> 0;
}

export function formatHexInput(value: number): string {
  return "0x" + (value >>> 0).toString(16).toUpperCase().padStart(8, "0");
}
