/* Is GEMINI_API_KEY working? Lists the Flash models Google offers it and makes one tiny call. Never prints the key. */
const key = process.env.GEMINI_API_KEY || '', base = 'https://generativelanguage.googleapis.com/v1beta/', head = { 'content-type': 'application/json', 'x-goog-api-key': key };
const safe = (s) => (key ? String(s).split(key).join('[key]') : String(s)).slice(0, 400);
if (!key) { console.log('A GEMINI_API_KEY is empty or not set'); process.exit(1); }
const l = await fetch(base + 'models?pageSize=1000', { headers: head }), list = await l.json().catch(() => ({}));
if (!l.ok) { console.log('A model list failed', l.status, safe(JSON.stringify(list.error?.message || list))); process.exit(1); }
const ids = (list.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', ''));
console.log('A models:', ids.filter(i => /flash/i.test(i)).join(' '));
for (const m of ['gemini-3.8-flash', 'gemini-3.5-flash-lite']) {
  const t0 = Date.now(), r = await fetch(`${base}models/${m}:generateContent`, { method: 'POST', headers: head, signal: AbortSignal.timeout(20000), body: JSON.stringify({ contents: [{ parts: [{ text: 'Reply with one word: vanakkam' }] }], generationConfig: { maxOutputTokens: 200 } }) }).catch(e => ({ ok: false, status: e.name, json: async () => ({}) }));
  const d = await r.json().catch(() => ({})); console.log('A', m, r.status, Date.now() - t0 + 'ms', safe(r.ok ? JSON.stringify(d.candidates?.[0]?.content?.parts?.map(p => p.text).join('')) + ' ' + JSON.stringify(d.usageMetadata) : d.error?.message));
}
