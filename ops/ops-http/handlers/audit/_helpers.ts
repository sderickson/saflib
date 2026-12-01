
export const str = (v: unknown) => (typeof v === "string" && v.length > 0 ? v : undefined);
