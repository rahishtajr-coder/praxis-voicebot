// api/chat.js — Minimal Chat Endpoint für deinen Voicebot

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Auth prüfen
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (process.env.AUTH_TOKEN && token !== process.env.AUTH_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const { model, messages, temperature = 0.2, max_tokens = 120 } = body || {};

    const useModel = model || process.env.LLM_MODEL || 'gpt-4o-mini';

    // Anfrage an OpenAI-kompatibles API
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: useModel,
        messages,
        temperature,
        max_tokens
      })
    });

    if (!r.ok) {
      const txt = await r.text();
      return res.status(500).json({ error: 'Upstream error', details: txt });
    }

    const data = await r.json();
    return res.status(200).json({
      choices: [
        { message: { content: data.choices?.[0]?.message?.content || '' } }
      ]
    });
  } catch (e) {
    return res.status(500).json({ error: 'Server error', details: String(e) });
  }
}
