import { describe, expect, it } from "vitest";
import { parseCsvOrJsonMenu, SAMPLE_CSV_TEMPLATE, SAMPLE_JSON_TEMPLATE } from "@/lib/bulk-import";

describe("bulk menu import parser & validator", () => {
  it("parses the sample CSV template cleanly with Telugu & Hindi names", () => {
    const res = parseCsvOrJsonMenu(SAMPLE_CSV_TEMPLATE, "csv");
    expect(res.rejected).toHaveLength(0);
    expect(res.valid.length).toBeGreaterThanOrEqual(4);
    expect(res.valid[0]?.data.name).toBe("Masala Dosa");
    expect(res.valid[0]?.data.name_te).toBe("మసాలా దోస");
    expect(res.valid[0]?.data.price_inr).toBe(70);
    expect(res.valid[2]?.data.dietary_type).toBe("non_veg");
  });

  it("parses the sample JSON template cleanly", () => {
    const res = parseCsvOrJsonMenu(SAMPLE_JSON_TEMPLATE, "json");
    expect(res.rejected).toHaveLength(0);
    expect(res.valid).toHaveLength(2);
  });

  it("rejects invalid rows while keeping valid rows", () => {
    const csv = `category,name,price_inr,dietary_type,description,is_available
Tiffins,Plain Dosa,60,veg,"Crispy, golden dosa",true
Tiffins,Bad Price Dish,-10,veg,Invalid negative price,true
Tiffins,Bad Diet Dish,80,keto,Unknown dietary label,true`;

    const res = parseCsvOrJsonMenu(csv, "csv");
    expect(res.valid).toHaveLength(1);
    expect(res.valid[0]?.data.description).toBe("Crispy, golden dosa");
    expect(res.rejected).toHaveLength(2);
    expect(res.rejected[0]?.rowNumber).toBe(3);
    expect(res.rejected[1]?.rowNumber).toBe(4);
  });
});
