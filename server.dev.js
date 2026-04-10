/**
 * Local development API server
 * Runs alongside Vite dev server to handle /api routes
 * 
 * Usage: node server.dev.js
 */

import http from 'http';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from 'dotenv';

// Load .env file
config();

const PORT = 3001;

const server = http.createServer(async (req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.url === '/api/translate' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const { tokens } = JSON.parse(body);

        if (!tokens || !Array.isArray(tokens) || tokens.length === 0) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid tokens array' }));
          return;
        }

        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey || apiKey === 'your_gemini_api_key_here') {
          console.log('⚠️  No Gemini API key — using fallback');
          const fallback = tokens.join(' ').toLowerCase();
          const sentence = fallback.charAt(0).toUpperCase() + fallback.slice(1) + '.';
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ sentence, fallback: true }));
          return;
        }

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

        console.log(`✅ Translated: [${tokens.join(', ')}] → "${sentence}"`);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ sentence }));
      } catch (error) {
        console.error('❌ Translation error:', error.message);
        const { tokens } = JSON.parse(body);
        const fallback = tokens.join(' ').toLowerCase();
        const sentence = fallback.charAt(0).toUpperCase() + fallback.slice(1) + '.';
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ sentence, fallback: true, error: error.message }));
      }
    });
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  }
});

server.listen(PORT, () => {
  console.log(`\n🤟 EchoSign API server running at http://localhost:${PORT}`);
  console.log(`   POST /api/translate — Gesture tokens → English sentence\n`);
  
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    console.log('⚠️  No GEMINI_API_KEY found in .env — Running in fallback mode');
    console.log('   Create a .env file with: GEMINI_API_KEY=your_key_here\n');
  } else {
    console.log('✅ Gemini API key loaded successfully\n');
  }
});
