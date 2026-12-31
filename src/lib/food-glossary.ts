/**
 * Zero-API, offline Common Indian Food Glossary (AP, Telangana & Pan-India).
 * Used strictly as owner-reviewed translation suggestions in the dashboard.
 */
export interface GlossaryEntry {
  en: string;
  te: string;
  hi: string;
}

export const INDIAN_FOOD_GLOSSARY: GlossaryEntry[] = [
  // Categories
  { en: "Morning Tiffins", te: "ఉదయం టిఫిన్లు", hi: "सुबह का नाश्ता" },
  { en: "Tiffins", te: "టిఫిన్లు", hi: "टिफ़िन" },
  { en: "Breakfast", te: "అల్పాహారం", hi: "नाश्ता" },
  { en: "Starters", te: "స్టార్టర్లు", hi: "स्टार्टर्स" },
  { en: "Veg Starters", te: "వెజ్ స్టార్టర్లు", hi: "वेज स्टार्टर्स" },
  { en: "Non-Veg Starters", te: "నాన్-వెజ్ స్టార్టర్లు", hi: "नॉन-वेज स्टार्टर्स" },
  { en: "Main Course", te: "ప్రధాన వంటకాలు", hi: "मेन कोर्स" },
  { en: "Meals", te: "భోజనం", hi: "भोजन" },
  { en: "South Indian Meals", te: "దక్షిణ భారత భోజనం", hi: "साउथ इंडियन थाली" },
  { en: "Andhra Meals", te: "ఆంధ్ర భోజనం", hi: "आंध्रा भोजन" },
  { en: "Biryani", te: "బిర్యానీ", hi: "बिरयानी" },
  { en: "Biryanis", te: "బిర్యానీలు", hi: "बिरयानी" },
  { en: "Fried Rice", te: "ఫ్రైడ్ రైస్", hi: "फ्राइड राइस" },
  { en: "Noodles", te: "నూడుల్స్", hi: "नूडल्स" },
  { en: "Curries", te: "కూరలు", hi: "करी" },
  { en: "Veg Curries", te: "వెజ్ కూరలు", hi: "वेज करी" },
  { en: "Non-Veg Curries", te: "నాన్-వెజ్ కూరలు", hi: "नॉन-वेज करी" },
  { en: "Breads", te: "రొట్టెలు", hi: "रोटी व नान" },
  { en: "Rotis & Naans", te: "రోటీలు & నాన్లు", hi: "रोटी और नान" },
  { en: "Snacks", te: "స్నాక్స్", hi: "स्नैक्स" },
  { en: "Evening Snacks", te: "సాయంత్రం స్నాక్స్", hi: "शाम के स्नैक्स" },
  { en: "Chaat", te: "చాట్", hi: "चाट" },
  { en: "Beverages", te: "పానీయాలు", hi: "पेय पदार्थ" },
  { en: "Hot Drinks", te: "వేడి పానీయాలు", hi: "गर्म पेय" },
  { en: "Cool Drinks", te: "కూల్ డ్రింక్స్", hi: "ठंडे पेय" },
  { en: "Fresh Juices", te: "తాజా జ్యూస్లు", hi: "ताज़ा जूस" },
  { en: "Juices", te: "జ్యూస్లు", hi: "जूस" },
  { en: "Milkshakes", te: "మిల్క్‌షేక్స్", hi: "मिल्कशेक" },
  { en: "Thick Shakes", te: "థిక్ షేక్స్", hi: "थिक शेक" },
  { en: "Tea & Coffee", te: "టీ & కాఫీ", hi: "चाय और कॉफ़ी" },
  { en: "Desserts", te: "స్వీట్లు & డెజర్ట్‌లు", hi: "मिठाइयाँ" },
  { en: "Sweets", te: "స్వీట్లు", hi: "मिठाइयाँ" },
  { en: "Ice Creams", te: "ఐస్ క్రీమ్లు", hi: "आइसक्रीम" },
  { en: "Bakery", te: "బేకరీ", hi: "बेकरी" },
  { en: "Cakes", te: "కేకులు", hi: "केक" },
  { en: "Pastries", te: "పేస్ట్రీలు", hi: "पेस्ट्री" },
  { en: "Puffs", te: "పఫ్స్", hi: "पफ़्स" },
  { en: "Combos", te: "కాంబోలు", hi: "कॉम्बो" },
  { en: "Specials", te: "స్పెషల్స్", hi: "स्पेशल" },
  { en: "Soups", te: "సూప్‌లు", hi: "सूप" },
  { en: "Salads", te: "సలాడ్‌లు", hi: "सलाद" },
  { en: "Sides", te: "సైడ్స్", hi: "साइड्स" },

  // Tiffins & Breakfast
  { en: "Idli", te: "ఇడ్లీ", hi: "इडली" },
  { en: "Ghee Idli", te: "నెయ్యి ఇడ్లీ", hi: "घी इडली" },
  { en: "Sambar Idli", te: "సాంబార్ ఇడ్లీ", hi: "सांभर इडली" },
  { en: "Guntur Idli", te: "గుంటూరు ఇడ్లీ", hi: "गुंटूर इडली" },
  { en: "Plain Dosa", te: "సాదా దోస", hi: "प्लेन डोसा" },
  { en: "Masala Dosa", te: "మసాలా దోస", hi: "मसाला डोसा" },
  { en: "Ghee Roast Dosa", te: "నెయ్యి రోస్ట్ దోస", hi: "घी रोस्ट डोसा" },
  { en: "Onion Dosa", te: "ఉల్లిపాయ దోస", hi: "प्याज़ डोसा" },
  { en: "Karam Dosa", te: "కారం దోస", hi: "कारम डोसा" },
  { en: "Rava Dosa", te: "రవ్వ దోస", hi: "रवा डोसा" },
  { en: "Set Dosa", te: "సెట్ దోస", hi: "सेट डोसा" },
  { en: "Egg Dosa", te: "ఎగ్ దోస", hi: "एग डोसा" },
  { en: "Pesarattu", te: "పెసరట్టు", hi: "पेसरट्टू" },
  { en: "Upma Pesarattu", te: "ఉప్మా పెసరట్టు", hi: "उपमा पेसरट्टू" },
  { en: "Vada", te: "వడ", hi: "वड़ा" },
  { en: "Medu Vada", te: "మినప వడ", hi: "मेदू वड़ा" },
  { en: "Sambar Vada", te: "సాంబార్ వడ", hi: "सांभर वड़ा" },
  { en: "Pongal", te: "పొంగల్", hi: "पोंगल" },
  { en: "Ghee Pongal", te: "నెయ్యి పొంగల్", hi: "घी पोंगल" },
  { en: "Upma", te: "ఉప్మా", hi: "उपमा" },
  { en: "Puri", te: "పూరీ", hi: "पूरी" },
  { en: "Mysore Bonda", te: "మైసూర్ బోండా", hi: "मैसूर बोंडा" },
  { en: "Punugulu", te: "పునుగులు", hi: "पुनुगुलु" },
  { en: "Mirchi Bajji", te: "మిర్చి బజ్జీ", hi: "मिर्ची बज्जी" },
  { en: "Aloo Bajji", te: "ఆలూ బజ్జీ", hi: "आलू बज्जी" },
  { en: "Uttapam", te: "ఉత్తప్పం", hi: "उत्तपम" },
  { en: "Onion Uttapam", te: "ఉల్లిపాయ ఉత్తప్పం", hi: "प्याज़ उत्तपम" },
  { en: "Parotta", te: "పరోటా", hi: "परोटा" },
  { en: "Chapati", te: "చపాతీ", hi: "चपाती" },
  { en: "Phulka", te: "పుల్కా", hi: "फुल्का" },

  // Biryani, Rice & Meals
  { en: "Chicken Dum Biryani", te: "చికెన్ దమ్ బిర్యానీ", hi: "चिकन दम बिरयानी" },
  { en: "Mutton Dum Biryani", te: "మటన్ దమ్ బిర్యానీ", hi: "मटन दम बिरयानी" },
  { en: "Veg Biryani", te: "వెజ్ బిర్యానీ", hi: "वेज बिरयानी" },
  { en: "Paneer Biryani", te: "పనీర్ బిర్యానీ", hi: "पनीर बिरयानी" },
  { en: "Egg Biryani", te: "ఎగ్ బిర్యానీ", hi: "एग बिरयानी" },
  { en: "Prawns Biryani", te: "రొయ్యల బిర్యానీ", hi: "प्रॉन्स बिरयानी" },
  { en: "Chicken Fry Piece Biryani", te: "చికెన్ ఫ్రై పీస్ బిర్యానీ", hi: "चिकन फ्राई पीस बिरयानी" },
  { en: "Veg Meals", te: "వెజ్ భోజనం", hi: "वेज थाली" },
  { en: "Mini Meals", te: "మినీ భోజనం", hi: "मिनी भोजन" },
  { en: "Full Meals", te: "ఫుల్ భోజనం", hi: "फुल भोजन" },
  { en: "Curd Rice", te: "పెరుగన్నం", hi: "दही चावल" },
  { en: "Lemon Rice", te: "పులిహోర", hi: "लेमन राइस" },
  { en: "Tomato Rice", te: "టమోటా అన్నం", hi: "टमाटर राइस" },
  { en: "Jeera Rice", te: "జీరా రైస్", hi: "जीरा राइस" },
  { en: "Veg Fried Rice", te: "వెజ్ ఫ్రైడ్ రైస్", hi: "वेज फ्राइड राइस" },
  { en: "Egg Fried Rice", te: "ఎగ్ ఫ్రైడ్ రైస్", hi: "एग फ्राइड राइस" },
  { en: "Chicken Fried Rice", te: "చికెన్ ఫ్రైడ్ రైస్", hi: "चिकन फ्राइड राइस" },
  { en: "Veg Noodles", te: "వెజ్ నూడుల్స్", hi: "वेज नूडल्स" },
  { en: "Chicken Noodles", te: "చికెన్ నూడుల్స్", hi: "चिकन नूडल्स" },

  // Curries & Starters
  { en: "Paneer Butter Masala", te: "పనీర్ బటర్ మసాలా", hi: "पनीर बटर मसाला" },
  { en: "Butter Chicken", te: "బటర్ చికెన్", hi: "बटर चिकन" },
  { en: "Chicken 65", te: "చికెన్ 65", hi: "चिकन 65" },
  { en: "Chilli Chicken", te: "చిల్లీ చికెన్", hi: "चिली चिकन" },
  { en: "Gobi Manchurian", te: "గోబీ మంచూరియన్", hi: "गोबी मंचूरियन" },
  { en: "Veg Manchurian", te: "వెజ్ మంచూరియన్", hi: "वेज मंचूरियन" },
  { en: "Paneer Tikka", te: "పనీర్ టిక్కా", hi: "पनीर टिक्का" },
  { en: "Chicken Tikka", te: "చికెన్ టిక్కా", hi: "चिकन टिक्का" },
  { en: "Tandoori Chicken", te: "తందూరి చికెన్", hi: "तंदूरी चिकन" },
  { en: "Dal Tadka", te: "పప్పు తడ్కా", hi: "दाल तड़का" },
  { en: "Dal Fry", te: "పప్పు ఫ్రై", hi: "दाल फ्राई" },
  { en: "Gongura Chicken", te: "గోంగూర చికెన్", hi: "गोंगूरा चिकन" },
  { en: "Gongura Mutton", te: "గోంగూర మటన్", hi: "गोंगूरा मटन" },
  { en: "Andhra Chicken Curry", te: "ఆంధ్ర చికెన్ కూర", hi: "आंध्रा चिकन करी" },
  { en: "Egg Curry", te: "కోడిగుడ్డు కూర", hi: "एग करी" },
  { en: "Butter Naan", te: "బటర్ నాన్", hi: "बटर नान" },
  { en: "Garlic Naan", te: "గార్లిక్ నాన్", hi: "गार्लिक नान" },
  { en: "Tandoori Roti", te: "తందూరి రోటీ", hi: "तंदूरी रोटी" },
  { en: "Raita", te: "రైతా", hi: "रायता" },

  // Beverages, Juices & Bakery
  { en: "Tea", te: "టీ", hi: "चाय" },
  { en: "Irani Chai", te: "ఇరానీ చాయ్", hi: "ईरानी चाय" },
  { en: "Dum Tea", te: "దమ్ టీ", hi: "दम चाय" },
  { en: "Ginger Tea", te: "అల్లం టీ", hi: "अदरक चाय" },
  { en: "Masala Chai", te: "మసాలా చాయ్", hi: "मसाला चाय" },
  { en: "Green Tea", te: "గ్రీన్ టీ", hi: "ग्रीन टी" },
  { en: "Filter Coffee", te: "ఫిల్టర్ కాఫీ", hi: "फ़िल्टर कॉफ़ी" },
  { en: "Cold Coffee", te: "కోల్డ్ కాఫీ", hi: "कोल्ड कॉफ़ी" },
  { en: "Badam Milk", te: "బాదం పాలు", hi: "बादाम मिल्क" },
  { en: "Lassi", te: "లస్సీ", hi: "लस्सी" },
  { en: "Sweet Lassi", te: "స్వీట్ లస్సీ", hi: "मीठी लस्सी" },
  { en: "Mango Shake", te: "మామిడి షేక్", hi: "मैंगो शेक" },
  { en: "Banana Shake", te: "అరటిపండు షేక్", hi: "बनाना शेक" },
  { en: "Chocolate Shake", te: "చాక్లెట్ షేక్", hi: "चॉकलेट शेक" },
  { en: "Watermelon Juice", te: "పుచ్చకాయ జ్యూస్", hi: "तरबूज़ जूस" },
  { en: "Orange Juice", te: "నారింజ జ్యూస్", hi: "संतरे का जूस" },
  { en: "Pineapple Juice", te: "అనాసపండు జ్యూస్", hi: "अनानास जूस" },
  { en: "Mosambi Juice", te: "బత్తాయి జ్యూస్", hi: "मौसंबी जूस" },
  { en: "Fresh Lime Soda", te: "నిమ్మకాయ సోడా", hi: "फ्रेश लाइम सोडा" },
  { en: "Buttermilk", te: "మజ్జిగ", hi: "छाछ" },
  { en: "Water Bottle", te: "వాటర్ బాటిల్", hi: "पानी की बोतल" },
  { en: "Samosa", te: "సమోసా", hi: "समोसा" },
  { en: "Veg Puff", te: "వెజ్ పఫ్", hi: "वेज पफ़" },
  { en: "Egg Puff", te: "ఎగ్ పఫ్", hi: "एग पफ़" },
  { en: "Chicken Puff", te: "చికెన్ పఫ్", hi: "चिकन पफ़" },
  { en: "Bun Maska", te: "బన్ మస్కా", hi: "बन मस्का" },
  { en: "Osmania Biscuit", te: "ఉస్మానియా బిస్కెట్", hi: "उस्मानिया बिस्किट" },
  { en: "Gulab Jamun", te: "గులాబ్ జామూన్", hi: "गुलाब जामुन" },
  { en: "Double Ka Meetha", te: "డబుల్ కా మీఠా", hi: "डबल का मीठा" },
];

const GLOSSARY_MAP = new Map<string, GlossaryEntry>(
  INDIAN_FOOD_GLOSSARY.map((entry) => [entry.en.trim().toLowerCase(), entry])
);

/**
 * Looks up an exact (case-insensitive) suggestion from the offline Indian food glossary.
 */
export function lookupGlossaryTerm(englishName: string): GlossaryEntry | null {
  const key = englishName.trim().toLowerCase();
  if (!key) return null;
  return GLOSSARY_MAP.get(key) || null;
}
