import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';

async function run() {
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing. Set it in server/.env before running this script.');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify({
      contents: [{
        parts: [{ text: 'Respond with valid JSON: {"status": "ok", "message": "Gemini connection verified"}' }]
      }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1
      }
    }),
    signal: AbortSignal.timeout(15000)
  });

  const responseText = await response.text();
  let responseData;
  try {
    responseData = JSON.parse(responseText);
  } catch {
    responseData = { rawResponse: responseText };
  }

  console.log(`HTTP status: ${response.status} ${response.statusText}`);
  if (!response.ok) {
    console.log('Parsed result:');
    console.log(JSON.stringify(responseData, null, 2));
    process.exitCode = 1;
    return;
  }

  const generatedText = responseData.candidates?.[0]?.content?.parts
    ?.find(part => typeof part.text === 'string')?.text;
  if (!generatedText) {
    throw new Error('Gemini returned no text candidate.');
  }

  console.log('Parsed result:');
  console.log(JSON.stringify(JSON.parse(generatedText), null, 2));
}

run().catch(error => {
  console.error(`Gemini smoke test failed: ${error.name} - ${error.message}`);
  process.exitCode = 1;
});
