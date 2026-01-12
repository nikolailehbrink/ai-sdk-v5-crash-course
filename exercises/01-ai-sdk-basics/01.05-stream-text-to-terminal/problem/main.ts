import { openai } from '@ai-sdk/openai';
import { stepCountIs, streamText } from 'ai';
import { LlamaCloudIndex } from 'llama-cloud-services';
import { llamaindex } from '@llamaindex/vercel';

const index = new LlamaCloudIndex({
  name: 'ai-chat',
  projectName: 'website',
  organizationId: 'fab19a52-2da6-43e7-b2cb-6ea2e721faa7',
  apiKey: process.env.LLAMA_CLOUD_API_KEY,
});

const model = openai('gpt-4o-mini');

const prompt = 'What did you study?';

const queryTool = llamaindex({
  model,
  index,
  description: 'Retrieve information',
});
const stream = streamText({
  system: `You are a helpful assistant on Nikolai Lehbrink's Website. If somebody refers to you, think of it as if they would ask Nikolai as Reply to messages as if you were Nikolai and ALWAYS use the tool that is available to you, which retrieves context information about Nikolai.
Questions that you can't answer with the context that is given to you, simply answer: "GET THE FUCK OUT OF HERE"!`,
  model,
  prompt,
  tools: { queryTool },
  stopWhen: stepCountIs(3),
}); // TODO - stream some text with the model above.

for await (const chunk of stream.fullStream) {
  console.log(chunk);
}
