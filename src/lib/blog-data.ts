export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  language: "en" | "te";
  publishedAt: string;
  readingTime: string;
  category: string;
  sections: Array<{ heading: string; body: string[] }>;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "how-to-create-qr-menu-for-indian-restaurant",
    title: "How to Create a Free QR Code Menu for Your Indian Restaurant",
    excerpt:
      "A step-by-step guide for small restaurants, tiffin centres, and cafes to replace printed menus with a permanent mobile QR menu.",
    language: "en",
    publishedAt: "2026-12-10",
    readingTime: "4 min read",
    category: "Getting Started",
    sections: [
      {
        heading: "Why small restaurants are switching to QR menus",
        body: [
          "Printing laminated menu cards every time vegetable, oil, or milk prices change gets expensive fast. With a digital QR menu, you update the price once from your phone and every table immediately shows the updated rate.",
          "Your customers do not need to download any app. They simply open their phone camera, scan the code placed on the table, and browse categories in English, Telugu, or Hindi.",
        ],
      },
      {
        heading: "Step 1: Add your restaurant details",
        body: [
          "Register a free account on QRMenu India and enter your restaurant name, city, opening hours, phone, and WhatsApp number. Choose a short permanent link slug such as your restaurant name.",
        ],
      },
      {
        heading: "Step 2: Organize categories and INR prices",
        body: [
          "Group items the way your customers read them: Morning Tiffins, Starters, Biryani, Curries, Beverages, and Desserts. Mark each item as Veg, Non-Veg, or Egg and toggle availability when a dish finishes for the day.",
        ],
      },
      {
        heading: "Step 3: Print your permanent QR poster once",
        body: [
          "Download the high-resolution PNG, SVG, or printable A4 PDF table poster from your dashboard. Laminate it once and place it on tables or near the cash counter. Even when you change prices or add festival specials, the same QR code keeps working.",
        ],
      },
    ],
  },
  {
    slug: "telugu-qr-menu-guide-andhra-telangana",
    title: "తెలుగు మరియు ఇంగ్లీష్ QR మెనూ మీ రెస్టారెంట్‌కు ఎందుకు అవసరం?",
    excerpt:
      "ఆంధ్రప్రదేశ్ మరియు తెలంగాణలోని చిన్న హోటళ్లు, టిఫిన్ సెంటర్లు, టీ షాపులు తమ మెనూను సులభంగా డిజిటల్‌గా మార్చుకునే విధానం.",
    language: "te",
    publishedAt: "2026-12-15",
    readingTime: "3 min read",
    category: "Telugu Guide",
    sections: [
      {
        heading: "ప్రింటింగ్ ఖర్చులు తగ్గించుకోండి",
        body: [
          "పప్పులు, నూనె లేదా పాలు ధరలు మారిన ప్రతిసారీ కొత్త మెనూ కార్డులు ప్రింట్ చేయించడం చిన్న హోటళ్లకు ఖర్చుతో కూడుకున్న పని. QRMenu India తో మీ ఫోన్ నుండే ఒక్క నిమిషంలో ధరలను మార్చుకోవచ్చు.",
          "ముఖ్యమైన విషయం ఏమిటంటే — మీరు ధరలు లేదా వంటకాలు మార్చినా, టేబుల్ మీద ఉన్న QR కోడ్ మారదు.",
        ],
      },
      {
        heading: "కస్టమర్లకు నచ్చే భాషలో మెనూ",
        body: [
          "మీ కస్టమర్లు తమ ఫోన్ కెమెరాతో QR కోడ్ స్కాన్ చేసి, యాప్ డౌన్‌లోడ్ చేయకుండానే తెలుగు లేదా ఇంగ్లీష్‌లో మెనూ చూడవచ్చు.",
          "ఏదైనా వంటకం అయిపోతే 'అందుబాటులో లేదు' అని మార్క్ చేయవచ్చు, దానివల్ల కస్టమర్లకు ఇబ్బంది ఉండదు.",
        ],
      },
      {
        heading: "ప్రారంభించడం చాలా సులభం",
        body: [
          "1. QRMenu India లో ఉచితంగా ఖాతా తెరవండి. 2. మీ హోటల్ పేరు, అడ్రస్ మరియు ఫోన్ నంబర్ ఇవ్వండి. 3. కేటగిరీలు మరియు వంటకాలు చేర్చండి. 4. ప్రింటబుల్ QR పోస్టర్ డౌన్‌లోడ్ చేసి టేబుళ్లపై ఉంచండి.",
        ],
      },
    ],
  },
  {
    slug: "qr-menu-tips-for-cafes-bakeries-tea-shops",
    title: "Practical QR Menu Tips for Cafes, Bakeries & Tea Shops in India",
    excerpt:
      "Make your menu faster to read on busy evenings, reduce order confusion, and help walk-in customers find your bestsellers.",
    language: "en",
    publishedAt: "2026-12-18",
    readingTime: "3 min read",
    category: "Growth Tips",
    sections: [
      {
        heading: "Keep category names short and scannable",
        body: [
          "Customers scanning on a phone want to jump straight to what they crave. Use crisp names like 'Chai & Coffee', 'Puffs & Snacks', 'Fresh Cakes', and 'Cold Shakes' instead of long paragraphs.",
        ],
      },
      {
        heading: "Place QR codes at eye level",
        body: [
          "For tea shops and bakeries with counter service, stick a laminated QR poster beside the billing counter as well as on outdoor standing tables so customers can decide before their turn arrives.",
        ],
      },
      {
        heading: "Mark sold-out items immediately",
        body: [
          "Evening puffs, weekend special cakes, and seasonal mango juice often run out early. Toggling an item to unavailable prevents disappointment and saves staff from repeating what is finished.",
        ],
      },
    ],
  },
];
