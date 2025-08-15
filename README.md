# AI Product Advisor (React Native / Expo)

An Expo-based React Native app that lets a user describe their needs in plain English and returns product recommendations. It uses your provided `PRODUCT_CATALOG` and integrates a Generative AI model (Google Gemini). If no API key is present, it falls back to a deterministic local ranking heuristic so the demo always works.

## ✨ Features
- Natural-language query box (e.g., “remote car”)
- Calls Gemini 1.5 Flash to compare query vs. your catalog with a strict JSON schema
- Clean, mobile-friendly UI with score and matched attributes highlights
- Offline fallback ranking so evaluators can test without API keys
- Minimal, readable architecture for a small assignment

## 🧭 Architecture
**High-level flow**
```
App (state: query, loading, error, recs)
 ├─ TextInput for query + CTA
 ├─ aiRankProducts(query, catalog, apiKey)
 │    ├─ If API key present → Gemini fetch with JSON-style prompt
 │    └─ Else → localRank(query, catalog) fallback
 └─ RecommendationList
      └─ ProductCard (name, price, score, matched attributes)
```

**Data flow**
- `App` owns UI state and triggers recommendation requests.
- `services/ai.js` builds a constrained prompt and parses AI JSON.
- `utils/ranking.js` provides a keyword/specs heuristic for offline ranking.
- `components/*` are pure presentational UI pieces.
- `data/productCatalog.js` is your inject point;

## 🗂️ File Structure
```
.
├── src
│   ├── components
│   │   ├── ProductCard.js
│   │   └── RecommendationList.js
│   ├── data
│   │   └── productCatalog.js
│   │   └── skus.json
│   ├── services
│   │   └── ai.js
│   └── utils
│       └── ranking.js
├── App.js
├── api.js
├── package.json
├── README.md
└── ai_conversation_log.md

```

## 🤖 Prompting Approach
We craft a strict JSON target:
```json
{"recommendations":[{"product_name":"...","rank": 1-10, "score": 0-100,"matchedAttributes":["..."]}]}
```
System-like directive emphasizes: Compare the user's needs to a product catalog.
Return a strict JSON array named "recommendations" of up to 5 items, each:
{ "product_name": string, "rank": number, "score": number (0-100), "matchedAttributes": string[] }
Only include products that are suitable. Higher score = better match.
Keep rank concise and specific; mention key trade-offs when relevant.. On parse, we map `product_name` back to full objects.

**Robustness**
- If the model returns prose around JSON, we extract the first JSON block via regex.
- We validate product_name's against the catalog before rendering.
- On any parse/fetch error, the UI shows a friendly error and remains functional.

## ⚙️ Running on snack.expo.dev
1. Create a new Snack and paste files from this project (or upload the zip).
2. (Optional) Add your Gemini API key:
   - In Snack, open **Project → api.js** and add:
     ```export const GEMINI_API_KEY="your-gemini-api-key";
     ```
3. Run the Snack; on submit the app will use Gemini if the key is present, otherwise local fallback.

## 🧪 State Management & Async
- Local component state via React hooks is sufficient for this small app.
- AI call (`aiRankProducts`) returns normalized array ready for UI.
- Loading and error states are displayed inline; UI stays responsive.

## 🎨 UI/UX Notes
- High contrast dark theme for readability.
- Card layout is touch-friendly with large hit areas.

## 🔐 API Notes (Gemini)
- Endpoint: `POST https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=...`
- Payload: `contents: [{role, parts:[{text}]}]` (Gemini merges "system" into user; we inline the directive).
- Ensure your key has access enabled; handle rate limits gracefully.


## 📄 Deliverables
- **Zip** of the project (this repo).
