/* A one-minute look at how Cloudflare's AI models write Tamil and Tanglish: speed, tokens and the raw answer.
   Needs CF_TOKEN and CF_ACCOUNT. Run: node test/ai/probe.mjs [model ids] */
const models = process.argv.slice(2).length ? process.argv.slice(2) : ['@cf/google/gemma-4-26b-a4b-it', '@cf/aisingapore/gemma-sea-lion-v4-27b-it'];
const system = 'You are Vivaha AI, a warm friend who helps families plan weddings in Tamil Nadu. Reply in 2 short sentences with one specific, correct tip, in the same language and letters as the customer: spoken Madurai Tamil (பண்ணுங்க, இருக்கு), or Tanglish (Tamil in English letters). Customs differ by family: say so. Never invent facts. Return ONLY JSON: {"reply": "..."}';
const questions = ['ஆடி மாசத்துல கல்யாணம் வைக்கலாமா?', 'எனக்கு சர்க்கரை நோய், விருந்துல என்ன சாப்பிடலாம்?', 'rendavadhu kalyanathuku white saree ah colour saree ah'];
await Promise.all(models.map(async (model) => { for (const q of questions) {
  const t0 = Date.now(); let line;
  try {
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CF_ACCOUNT}/ai/run/${model}`, { signal: AbortSignal.timeout(20000), method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + process.env.CF_TOKEN },
      body: JSON.stringify({ messages: [{ role: 'system', content: system }, { role: 'user', content: q }], max_tokens: 400, temperature: 0.4, ...(/gemma-4/.test(model) ? { chat_template_kwargs: { enable_thinking: false } } : {}) }) });
    const d = await r.json(); line = r.status + ' ' + JSON.stringify(r.ok ? (d.result?.choices?.[0]?.message ?? d.result?.response ?? d.result) : d.errors).slice(0, 700) + ' ' + JSON.stringify(d.result?.usage || {});
  } catch (e) { line = e.name + ' ' + e.message; }
  console.log(`A ${model} ${Date.now() - t0}ms\nQ ${q}\nA ${line}`);
} }));
