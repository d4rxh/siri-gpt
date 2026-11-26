export default async function handler(req: any, res: any) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-api-key');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message, model = 'mercury-2', apiKey: reqApiKey, systemPrompt } = req.body || {};
  const userApiKey = reqApiKey || req.headers['x-api-key'] || process.env.INCEPTION_API_KEY;

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
  });

  const assistantMsgId = 'msg-' + Date.now();
  res.write(`data: ${JSON.stringify({ type: 'start', assistantMessageId: assistantMsgId, conversationId: req.body?.conversationId || ('conv-' + Date.now()) })}\n\n`);

  try {
    if (userApiKey && typeof userApiKey === 'string' && userApiKey.trim()) {
      const isAtria = model === 'Atria-Dawn';
      const baseUrl = isAtria
        ? (process.env.ATRIA_BASE_URL || 'https://api.atria-asi.ai/v1')
        : (process.env.INCEPTION_BASE_URL || 'https://api.inceptionlabs.ai/v1');

      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userApiKey.trim()}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
            { role: 'user', content: message || 'Hello' }
          ],
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error(`Upstream model error: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      let buffer = '';

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data: ')) continue;
          const dataStr = trimmed.slice(6);
          if (dataStr === '[DONE]') continue;
          try {
            const parsed = JSON.parse(dataStr);
            const delta = parsed?.choices?.[0]?.delta?.content;
            if (delta) {
              fullText += delta;
              res.write(`data: ${JSON.stringify({ type: 'chunk', chunk: delta })}\n\n`);
            }
          } catch {}
        }
      }

      res.write(`data: ${JSON.stringify({ type: 'done', fullText })}\n\n`);
      return res.end();
    } else {
      // Free conversational fallback via Pollinations AI (no key needed)
      const prompt = encodeURIComponent(message || 'Hello');
      const sys = encodeURIComponent(systemPrompt || 'You are Siri GPT, a friendly and articulate voice assistant.');
      const response = await fetch(`https://text.pollinations.ai/${prompt}?system=${sys}&model=openai`);
      const fullText = await response.text();

      res.write(`data: ${JSON.stringify({ type: 'chunk', chunk: fullText })}\n\n`);
      res.write(`data: ${JSON.stringify({ type: 'done', fullText })}\n\n`);
      return res.end();
    }
  } catch (err: any) {
    try {
      const prompt = encodeURIComponent(message || 'Hello');
      const response = await fetch(`https://text.pollinations.ai/${prompt}?model=openai`);
      const fullText = await response.text();
      res.write(`data: ${JSON.stringify({ type: 'chunk', chunk: fullText })}\n\n`);
      res.write(`data: ${JSON.stringify({ type: 'done', fullText })}\n\n`);
      return res.end();
    } catch {
      res.write(`data: ${JSON.stringify({ type: 'error', error: err.message })}\n\n`);
      return res.end();
    }
  }
}
