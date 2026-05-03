/**
 * Convert any date-like value (ISO string, number, Date) to a proper Date object.
 * Drizzle timestamp columns require real Date instances, not strings.
 */
export function toDate(val: unknown): Date | null {
  if (val === null || val === undefined || val === "") return null;
  if (val instanceof Date) return isNaN(val.getTime()) ? null : val;
  if (typeof val === "string" || typeof val === "number") {
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
}

/**
 * Strip undefined keys and convert known timestamp fields to Date objects.
 */
export function sanitizeBody(
  body: Record<string, unknown>,
  timestampFields: string[] = []
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(body)) {
    if (val === undefined) continue;
    if (timestampFields.includes(key)) {
      const d = toDate(val);
      if (d !== null) result[key] = d;
      // skip null timestamps so the column default applies
    } else {
      result[key] = val;
    }
  }
  return result;
}
