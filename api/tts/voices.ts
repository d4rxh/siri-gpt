export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const isConfigured = Boolean(process.env.ELEVENLABS_API_KEY);
  const activeVoiceId = process.env.ELEVENLABS_VOICE_ID || 'EXAVITQu4vr4xnSDxMaL';

  return res.status(200).json({
    configured: isConfigured,
    activeVoiceId,
    defaultModel: process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2',
    voices: [
      {
        id: 'EXAVITQu4vr4xnSDxMaL',
        name: 'Aditi / Sarah (Indian & Multilingual)',
        gender: 'Female',
        accent: 'Indian / Natural',
        description: 'Realistic, expressive and warm female voice optimized for Indian English & Hindi',
        recommended: true,
      },
      {
        id: 'pFZP5JQG7iQjIQuC4Bku',
        name: 'Lily (Warm & Gentle)',
        gender: 'Female',
        accent: 'Warm Natural',
        description: 'Calm, gentle conversational assistant tone',
      },
      {
        id: 'Xb7hH8MSUJpSbSDYk0k2',
        name: 'Alice (Confident & Modern)',
        gender: 'Female',
        accent: 'Global',
        description: 'Clear and articulate modern voice',
      },
      {
        id: 'cgSgspJ2msm6clMCkdW9',
        name: 'Jessica (Bright & Friendly)',
        gender: 'Female',
        accent: 'Friendly',
        description: 'Dynamic and expressive everyday assistant',
      },
    ],
  });
}
