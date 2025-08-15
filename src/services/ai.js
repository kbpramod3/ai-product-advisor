import fs from "fs";

const SYSTEM_DIRECTIVE = `You are an AI Product Advisor. Compare the user's needs to a product catalog.
Return a strict JSON array named "recommendations" of up to 5 items, each:
{ "product_name": string, "rank": number, "score": number (0-100), "matchedAttributes": string[] }
Only include products that are suitable. Higher score = better match.
Keep rank concise and specific; mention key trade-offs when relevant.
`;

function buildPrompt(userQuery, catalog) {
  const catalogSlim = catalog.map((p) => ({
    product_name: p.product_name,
    brand: p.brand,
    category: p.category,
    price: p.price,
    description: p.description,
  }));

  return [
    { role: 'system', content: SYSTEM_DIRECTIVE },
    {
      role: 'user',
      content: `User need: ${userQuery}

Catalog (JSON):
${JSON.stringify(catalogSlim, null, 2)}

Return ONLY:
{"recommendations":[{"product_name":"...","rank": 1-10, "score": 0-100, "matchedAttributes":["..."]}]}`,
    },
  ];
}

export async function aiRankProducts(userQuery, catalog, apiKey) {
  const messages = buildPrompt(userQuery, catalog);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  const request = {
    contents: messages.map((m) => ({
      role: m.role === 'system' ? 'user' : m.role,
      parts: [{ text: m.content }],
    })),
  };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${txt}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  let parsed;
  try {
    const match = text.match(/\{[\s\S]*\}/);
    parsed = JSON.parse(match ? match[0] : text);
  } catch (e) {
    throw new Error('Failed to parse AI response as JSON.');
  }

  let logData = "";

  function addLog(prompt, response, clientKey) {
    logData += `\n## ${new Date().toISOString()}\n`;
    logData += `**API Key:** ${clientKey || "unknown"}\n`;
    logData += `**Prompt:** ${prompt}\n`;
    logData += `**Response:** ${response}\n`;
    logData += `---\n`;
    localStorage.setItem("logData", logData);
  }

  function downloadLog() {
    const blob = new Blob([logData], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "log.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  addLog(userQuery, text, "demoKey123");
  downloadLog();

  const mapByName = new Map(catalog.map((p) => [p.product_name, p]));
  const recommendations = (parsed.recommendations || [])
    .filter((x) => mapByName.has(x.product_name))
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    .slice(0, 5)
    .map((x) => ({
      product: mapByName.get(x.product_name),
      rationale: x.rationale || 'Good match for your needs.',
      score: x.score || 0,
      matchedAttributes: Array.isArray(x.matchedAttributes)
        ? x.matchedAttributes
        : [],
    }));

  return recommendations;
}
