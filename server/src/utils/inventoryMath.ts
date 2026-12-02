export function computeStockStatus(
  metres: number,
  minimumMetres: number,
): "Healthy" | "Low" | "Critical" {
  if (metres <= Math.round(minimumMetres * 0.65)) return "Critical";
  if (metres < minimumMetres) return "Low";
  return "Healthy";
}

export function parseRollLengthMetres(standardLength: string): number {
  const parsed = Number.parseFloat(String(standardLength || ""));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 50;
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function generateUniqueRollId(prefix = "RL"): string {
  const timePart = Date.now().toString().slice(-6);
  const randPart = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${timePart}${randPart}`;
}
