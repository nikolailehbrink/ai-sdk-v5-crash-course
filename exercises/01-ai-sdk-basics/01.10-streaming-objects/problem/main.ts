import { openai } from '@ai-sdk/openai';
import { streamObject, streamText } from 'ai';
import { z } from 'zod';

const model = openai('gpt-4o-mini');

const stream = streamText({
  model,
  prompt:
    'Give me the first paragraph of a story about an imaginary planet.',
});

for await (const chunk of stream.textStream) {
  process.stdout.write(chunk);
}

const finalText = await stream.text;

// TODO: Replace this with a call to streamObject, passing:
// - The model, same as above
// - The prompt, asking for facts about the imaginary planet,
//   passing in the finalText as the story
// - The schema, which should be an object with a facts property
//   that is an array of strings
const factsResult = streamObject({
  model,
  prompt: `Give me facts about the imaginary planet: ${finalText}`,
  schema: z.object({
    facts: z.array(z.string()),
  }),
});

for await (const chunk of factsResult.partialObjectStream) {
  console.log(chunk);
}
