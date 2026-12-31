import { z } from "zod";

export const bulkImportRowSchema = z.object({
  category: z.string().trim().min(1, "Category is required.").max(80),
  name: z.string().trim().min(1, "Item name is required.").max(120),
  name_te: z.string().trim().max(120).optional().default(""),
  name_hi: z.string().trim().max(120).optional().default(""),
  price_inr: z.coerce
    .number({ invalid_type_error: "Invalid INR price." })
    .min(0, "Price cannot be negative.")
    .max(100000, "Price looks too high."),
  dietary_type: z
    .string()
    .trim()
    .toLowerCase()
    .transform((v) => {
      if (v === "non-veg" || v === "nonveg" || v === "non_veg") return "non_veg";
      if (v === "egg") return "egg";
      if (v === "veg" || v === "vegetarian" || v === "") return "veg";
      return v;
    })
    .pipe(z.enum(["veg", "non_veg", "egg"])),
  description: z.string().trim().max(400).optional().default(""),
  is_available: z
    .union([z.boolean(), z.string()])
    .optional()
    .default(true)
    .transform((v) => {
      if (typeof v === "boolean") return v;
      const lower = v.trim().toLowerCase();
      if (["false", "0", "no", "unavailable", "out"].includes(lower)) return false;
      return true;
    }),
});

export type BulkImportRow = z.output<typeof bulkImportRowSchema>;

export interface ParsedImportResult {
  valid: Array<{ rowNumber: number; data: BulkImportRow }>;
  rejected: Array<{ rowNumber: number; raw: Record<string, unknown>; error: string }>;
}

/**
 * Simple RFC-4180 style CSV line parser handling quoted commas.
 */
function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseCsvOrJsonMenu(rawText: string, format: "csv" | "json"): ParsedImportResult {
  let rawRows: Record<string, unknown>[] = [];

  if (format === "json") {
    const parsed: unknown = JSON.parse(rawText);
    if (!Array.isArray(parsed)) {
      throw new Error("JSON must be an array of menu item objects.");
    }
    rawRows = parsed.map((item) =>
      item && typeof item === "object" ? (item as Record<string, unknown>) : {}
    );
  } else {
    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    if (lines.length < 2) {
      throw new Error("CSV must include a header row and at least one menu item row.");
    }
    const headerLine = lines[0];
    if (!headerLine) {
      throw new Error("CSV must include a header row.");
    }
    const headers = splitCsvLine(headerLine).map((h) => h.trim().toLowerCase());
    rawRows = lines.slice(1).map((line) => {
      const cols = splitCsvLine(line);
      const obj: Record<string, unknown> = {};
      headers.forEach((h, idx) => {
        obj[h] = cols[idx] ?? "";
      });
      return obj;
    });
  }

  const valid: ParsedImportResult["valid"] = [];
  const rejected: ParsedImportResult["rejected"] = [];

  rawRows.forEach((raw, idx) => {
    const rowNumber = format === "csv" ? idx + 2 : idx + 1;
    const res = bulkImportRowSchema.safeParse(raw);
    if (res.success) {
      valid.push({ rowNumber, data: res.data });
    } else {
      const msg = res.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
      rejected.push({ rowNumber, raw, error: msg });
    }
  });

  return { valid, rejected };
}

export const SAMPLE_CSV_TEMPLATE = `category,name,name_te,name_hi,price_inr,dietary_type,description,is_available
Morning Tiffins,Masala Dosa,మసాలా దోస,मसाला डोसा,70,veg,Crispy rice crepe with spiced potato filling,true
Morning Tiffins,Idli Sambar (2 pcs),ఇడ్లీ సాంబార్,इडली सांभर,45,veg,Steamed rice cakes served with chutney & sambar,true
Biryani,Chicken Dum Biryani,చికెన్ దమ్ బిర్యానీ,चिकन दम बिरयानी,220,non_veg,Hyderabadi slow-cooked dum biryani with raita,true
Beverages,Filter Coffee,ఫిల్టర్ కాఫీ,फ़िल्टर कॉफ़ी,30,veg,Fresh South Indian decoction coffee,true`;

export const SAMPLE_JSON_TEMPLATE = JSON.stringify(
  [
    {
      category: "Morning Tiffins",
      name: "Masala Dosa",
      name_te: "మసాలా దోస",
      name_hi: "मसाला डोसा",
      price_inr: 70,
      dietary_type: "veg",
      description: "Crispy rice crepe with spiced potato filling",
      is_available: true,
    },
    {
      category: "Biryani",
      name: "Chicken Dum Biryani",
      name_te: "చికెన్ దమ్ బిర్యానీ",
      name_hi: "चिकन दम बिरयानी",
      price_inr: 220,
      dietary_type: "non_veg",
      description: "Hyderabadi slow-cooked dum biryani with raita",
      is_available: true,
    },
  ],
  null,
  2
);
