function tokenize(s) {
  return (s || "").toLowerCase().split(/[^a-z0-9.]+/).filter(Boolean);
}

function extractNumericPrefs(query) {
  const q = query.toLowerCase();
  const prefs = {};

  const priceMatch = q.match(/(?:under|below|<=?|less than)\s*₹?\s*([0-9,]+)/) ||
                     q.match(/₹\s*([0-9,]+)\s*(?:or less|max)/);
  if (priceMatch) {
    prefs.maxPrice = parseInt(priceMatch[1].replace(/,/g, ""), 10);
  }
  return prefs;
}

export function localRank(query, catalog) {
  const tokens = tokenize(query);
  const prefs = extractNumericPrefs(query);

  const keywordHints = new Set([
    "pain", "relief", "massager", "ecg", "heart", "health",
    "hair", "scalp", "growth", "comb", "dryer", "styler",
    "cooking", "robot", "assistant", "coffee", "machine",
    "vacuum", "cleaner", "air", "purifier", "filter",
    "wheelchair", "hoverboard", "scooter",
    "doorbell", "lock", "camera", "security", "surveillance",
    "travel", "luggage", "backpack", "wallet",
    "headphones", "speaker", "soundbar", "gaming", "entertainment",
    "budget", "cheap", "affordable", "inexpensive"
  ]);

  function scoreProduct(p) {
    let score = 0;
    const matched = [];

    // Combine relevant product info into a single string for tokenization
    const hay = tokenize(
      [p.product_name, p.brand, p.category, p.description].join(" ")
    );

    // Keyword matching
    for (const t of tokens) {
      if (hay.includes(t)) {
        score += keywordHints.has(t) ? 10 : 6;
        matched.push(t);
      }
    }

    // Heuristics for common intents based on product categories
    // This part is simplified since the provided data doesn't have detailed specs like weight, battery, etc.
    if (tokens.includes("budget") || tokens.includes("cheap") || tokens.includes("affordable")) {
      score += (50000 - (p.price || 0)) / 4000; // cheaper is better up to ~50k
      if ((p.price || 0) < 5000) matched.push("budget");
    }

    // Match products with specific categories
    if (tokens.some(t => ["health", "wellness", "pain", "massager", "ecg"].includes(t))) {
      if (p.category === "Healthtech and Wellness") {
        score += 20;
        matched.push("health");
      }
    }
    if (tokens.some(t => ["hair", "stylist", "dryer", "comb"].includes(t))) {
      if (p.category === "Personal Care") {
        score += 20;
        matched.push("personal care");
      }
    }
    if (tokens.some(t => ["robot", "vacuum", "purifier", "cleaner"].includes(t))) {
      if (p.category === "Home Improvement") {
        score += 20;
        matched.push("home improvement");
      }
    }
    if (tokens.some(t => ["travel", "bag", "luggage"].includes(t))) {
      if (p.category === "Travel & Lifestyle") {
        score += 20;
        matched.push("travel");
      }
    }
    if (tokens.some(t => ["security", "camera", "lock", "doorbell"].includes(t))) {
      if (p.category === "Security & Surveillance") {
        score += 20;
        matched.push("security");
      }
    }

    // Numeric preferences
    if (prefs.maxPrice) {
      if (p.price <= prefs.maxPrice) {
        score += 15;
        matched.push(`<=₹${prefs.maxPrice}`);
      } else {
        score -= 25;
      }
    }

    return { score, matched };
  }

  const ranked = catalog.map(p => {
    const { score, matched } = scoreProduct(p);
    return { product: p, score, matched };
  }).sort((a, b) => b.score - a.score).slice(0, 5);

  return ranked.map(r => ({
    product: r.product,
    score: r.score,
    matchedAttributes: Array.from(new Set(r.matched))
  }));
}