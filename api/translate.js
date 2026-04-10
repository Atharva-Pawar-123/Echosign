import { GoogleGenerativeAI } from '@google/generative-ai';

export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { tokens } = req.body;

  if (!tokens || !Array.isArray(tokens) || tokens.length === 0) {
    return res.status(400).json({ error: 'Invalid tokens array' });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    // Fallback if no API key configured
    const fallback = tokens.join(' ').toLowerCase();
    const sentence = fallback.charAt(0).toUpperCase() + fallback.slice(1) + '.';
    return res.status(200).json({ sentence, fallback: true });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `You are an ASL (American Sign Language) interpreter AI. Convert the following sequence of ASL gesture tokens into a natural, fluent English sentence. Infer any missing grammar, articles, and conjunctions to make the sentence sound natural.

Gesture tokens (in order): ${tokens.join(', ')}

Rules:
1. Output ONLY the final English sentence, nothing else.
2. Make it sound natural and conversational.
3. If tokens repeat, interpret as emphasis or continuation.
4. Keep it concise — one or two sentences maximum.`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const sentence = response.text().trim();

    return res.status(200).json({ sentence });
  } catch (error) {
    console.error('Gemini API error:', error);
    
    // Fallback response
    const fallback = tokens.join(' ').toLowerCase();
    const sentence = fallback.charAt(0).toUpperCase() + fallback.slice(1) + '.';
    return res.status(200).json({ sentence, fallback: true, error: error.message });
  }
}
