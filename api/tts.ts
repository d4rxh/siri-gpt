export default async function handler(req: any, res: any) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-api-key');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID || 'EXAVITQu4vr4xnSDxMaL';
  const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2';

  if (req.method === 'GET') {
    return res.status(200).json({
      configured: Boolean(apiKey),
      activeVoiceId: voiceId,
      defaultModel: modelId,
      status: 'ready',
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { text, voiceId: requestedVoiceId } = req.body || {};

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: "Missing or invalid 'text' field" });
    }

    if (!apiKey) {
      return res.status(503).json({
        error: 'ElevenLabs API key is not configured in Vercel Environment Variables. Please add ELEVENLABS_API_KEY in Vercel project settings.',
      });
    }

    // Clean markdown, links, code blocks
    const cleanText = text
      .replace(/```[\s\S]*?```/g, ' [code snippet omitted] ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/[#*_~\[\]\(\)>]/g, '')
      .replace(/https?:\/\/\S+/g, 'link')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanText) {
      return res.status(400).json({ error: 'No speakable text found after cleaning' });
    }

    const truncatedText = cleanText.length > 1500 ? cleanText.slice(0, 1500) + '...' : cleanText;
    const targetVoiceId = requestedVoiceId || voiceId;

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${targetVoiceId}`, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        'Accept': 'audio/mpeg',
      },
      body: JSON.stringify({
        text: truncatedText,
        model_id: modelId,
        voice_settings: {
          stability: 0.50,
          similarity_boost: 0.85,
          style: 0.15,
          use_speaker_boost: true,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`ElevenLabs Vercel API Error (${response.status}):`, errText);
      return res.status(response.status).json({
        error: `ElevenLabs API error: ${response.statusText}`,
        details: errText,
      });
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', buffer.length.toString());
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.status(200).send(buffer);
  } catch (err: any) {
    console.error('Vercel TTS handler exception:', err);
    return res.status(500).json({ error: err.message || 'TTS generation failed' });
  }
}
