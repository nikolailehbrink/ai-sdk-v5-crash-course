// Requires an OPENAI_API_KEY environment variable in .env
import { openai } from '@ai-sdk/openai';

const model = openai('gpt-4o-mini');

console.dir(model, { depth: null });
