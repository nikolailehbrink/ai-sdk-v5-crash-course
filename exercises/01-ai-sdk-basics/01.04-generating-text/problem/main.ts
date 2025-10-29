import { openai } from '@ai-sdk/openai';
import { generateText } from 'ai';

// TODO: Choose a model. I recommend using the Google Gemini model:
// gemini-2.0-flash-lite
const model = openai('gpt-4o-mini');

const prompt = 'What is the capital of France?';

const result = await generateText({ prompt, model }); // TODO: Use generateText to get the result

console.log(result.text);
