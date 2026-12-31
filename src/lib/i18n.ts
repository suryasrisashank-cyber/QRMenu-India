import type { SupportedLocale } from "./types";
import { formatINR, sanitizePhone } from "./utils";

export interface UIStrings {
  searchPlaceholder: string;
  allCategories: string;
  vegOnly: string;
  nonVegOnly: string;
  eggOnly: string;
  availableOnly: string;
  available: string;
  unavailable: string;
  soldOut: string;
  callNow: string;
  whatsapp: string;
  openHours: string;
  openNow: string;
  noItemsFound: string;
  poweredBy: string;
  demoBanner: string;
  vegLabel: string;
  nonVegLabel: string;
  eggLabel: string;
  featured: string;
  add: string;
  viewInquiry: string;
  sendOnWhatsapp: string;
  table: string;
  takeaway: string;
  estimatedTotal: string;
  inquiryDisclaimer: string;
  clearTray: string;
  itemsSelected: string;
}

export const LOCALE_LABELS: Record<SupportedLocale, string> = {
  en: "EN",
  te: "తెలుగు",
  hi: "हिंदी",
};

export const UI_STRINGS: Record<SupportedLocale, UIStrings> = {
  en: {
    searchPlaceholder: "Search dishes, drinks, or snacks...",
    allCategories: "All",
    vegOnly: "Veg",
    nonVegOnly: "Non-Veg",
    eggOnly: "Egg",
    availableOnly: "Available Only",
    available: "Available",
    unavailable: "Currently unavailable",
    soldOut: "Sold Out",
    callNow: "Call",
    whatsapp: "WhatsApp",
    openHours: "Hours",
    openNow: "Open",
    noItemsFound: "No dishes matched your search.",
    poweredBy: "Powered by QRMenu India",
    demoBanner: "Sample demonstration menu — prices and items are for preview only.",
    vegLabel: "Veg",
    nonVegLabel: "Non-Veg",
    eggLabel: "Egg",
    featured: "Popular",
    add: "Add",
    viewInquiry: "View Inquiry",
    sendOnWhatsapp: "Send on WhatsApp",
    table: "Table",
    takeaway: "Takeaway",
    estimatedTotal: "Est. Subtotal",
    inquiryDisclaimer: "Please confirm availability & final bill at the counter.",
    clearTray: "Clear",
    itemsSelected: "item(s)",
  },
  te: {
    searchPlaceholder: "వంటకాలు, పానీయాలు లేదా స్నాక్స్ వెతకండి...",
    allCategories: "అన్నీ",
    vegOnly: "వెజ్",
    nonVegOnly: "నాన్-వెజ్",
    eggOnly: "ఎగ్",
    availableOnly: "అందుబాటులో ఉన్నవి",
    available: "అందుబాటులో ఉంది",
    unavailable: "ప్రస్తుతం అందుబాటులో లేదు",
    soldOut: "అయిపోయింది",
    callNow: "కాల్ చేయండి",
    whatsapp: "వాట్సాప్",
    openHours: "సమయాలు",
    openNow: "తెరిచి ఉంది",
    noItemsFound: "మీ వెతుకులాటకు సరిపోయే వంటకాలు లేవు.",
    poweredBy: "QRMenu India ద్వారా",
    demoBanner: "నమూనా డెమో మెనూ — ధరలు మరియు వంటకాలు ప్రివ్యూ కోసం మాత్రమే.",
    vegLabel: "వెజ్",
    nonVegLabel: "నాన్-వెజ్",
    eggLabel: "ఎగ్",
    featured: "పాపులర్",
    add: "జోడించు",
    viewInquiry: "జాబితా చూడండి",
    sendOnWhatsapp: "వాట్సాప్‌లో పంపండి",
    table: "టేబుల్",
    takeaway: "టేక్‌అవే",
    estimatedTotal: "అంచనా మొత్తం",
    inquiryDisclaimer: "దయచేసి అందుబాటులో ఉన్నాయో లేదో మరియు తుది బిల్లును కౌంటర్‌లో నిర్ధారించండి.",
    clearTray: "క్లియర్",
    itemsSelected: "వంటకం(లు)",
  },
  hi: {
    searchPlaceholder: "डिश, पेय या स्नैक्स खोजें...",
    allCategories: "सभी",
    vegOnly: "वेज",
    nonVegOnly: "नॉन-वेज",
    eggOnly: "एग",
    availableOnly: "उपलब्ध",
    available: "उपलब्ध",
    unavailable: "अभी उपलब्ध नहीं",
    soldOut: "समाप्त",
    callNow: "कॉल करें",
    whatsapp: "व्हाट्सऐप",
    openHours: "समय",
    openNow: "खुला है",
    noItemsFound: "आपकी खोज से मेल खाने वाली कोई डिश नहीं मिली।",
    poweredBy: "QRMenu India द्वारा",
    demoBanner: "नमूना डेमो मेनू — कीमतें और आइटम केवल पूर्वावलोकन के लिए हैं।",
    vegLabel: "वेज",
    nonVegLabel: "नॉन-वेज",
    eggLabel: "एग",
    featured: "लोकप्रिय",
    add: "जोड़ें",
    viewInquiry: "सूची देखें",
    sendOnWhatsapp: "व्हाट्सऐप पर भेजें",
    table: "टेबल",
    takeaway: "टेकअवे",
    estimatedTotal: "अनुमानित योग",
    inquiryDisclaimer: "कृपया उपलब्धता और अंतिम बिल काउंटर पर सुनिश्चित करें।",
    clearTray: "साफ़ करें",
    itemsSelected: "आइटम",
  },
};

/**
 * Sanitizes `?table=` query param: alphanumeric, hyphens, spaces only, max 10 chars.
 */
export function sanitizeTableNumber(raw: string | null | undefined): string {
  if (!raw || typeof raw !== "string") return "";
  return raw
    .replace(/[^a-zA-Z0-9 -]/g, "")
    .trim()
    .slice(0, 10);
}

/**
 * Builds a clean, encoded `https://wa.me/...` inquiry URL for optional WhatsApp table inquiry.
 */
export function buildWhatsAppInquiryHref(options: {
  phone: string | null | undefined;
  restaurantName: string;
  locale: SupportedLocale;
  tableNumber?: string;
  isTakeaway?: boolean;
  items: Array<{ name: string; qty: number; priceInr: number }>;
}): string | null {
  const digits = sanitizePhone(options.phone).replace(/\+/g, "");
  if (!digits || digits.length < 10 || options.items.length === 0) return null;
  const fullNumber = digits.length === 10 ? `91${digits}` : digits;

  const t = UI_STRINGS[options.locale];
  const cleanTable = sanitizeTableNumber(options.tableNumber);
  const total = options.items.reduce((sum, i) => sum + i.qty * i.priceInr, 0);

  const headerLine = options.isTakeaway
    ? `${options.restaurantName} (${t.takeaway})`
    : cleanTable
      ? `${options.restaurantName} (${t.table}: ${cleanTable})`
      : options.restaurantName;

  const lines = [
    headerLine,
    "---",
    ...options.items.map((i) => `• ${i.name} x ${i.qty} = ${formatINR(i.qty * i.priceInr)}`),
    "---",
    `${t.estimatedTotal}: ${formatINR(total)}`,
    t.inquiryDisclaimer,
  ];

  return `https://wa.me/${fullNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}
