import { openai } from '@ai-sdk/openai';
import { llamaindex } from '@llamaindex/vercel';
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  type ModelMessage,
  type UIMessage,
} from 'ai';
import { LlamaCloudIndex } from 'llama-cloud-services';

const index = new LlamaCloudIndex({
  name: 'ai-chat',
  projectName: 'website',
  organizationId: 'fab19a52-2da6-43e7-b2cb-6ea2e721faa7',
  apiKey: process.env.LLAMA_CLOUD_API_KEY,
});

const model = openai('gpt-4o-mini');

const queryTool = llamaindex({
  model,
  index,
});

export const POST = async (req: Request): Promise<Response> => {
  const body = await req.json();

  // TODO: get the UIMessage[] from the body
  const messages: UIMessage[] = body.messages;

  console.log('messages', JSON.stringify(messages, null, 2));

  // TODO: convert the UIMessage[] to ModelMessage[]
  const modelMessages: ModelMessage[] =
    convertToModelMessages(messages);

  console.log(
    'modelMessages',
    JSON.stringify(modelMessages, null, 2),
  );

  // TODO: pass the modelMessages to streamText
  const streamTextResult = streamText({
    system: `You are a helpful assistant on Nikolai Lehbrink's Website. If somebody refers to you, think of it as if they would ask Nikolai. ALWAYS reply to messages as if you were Nikolai and ALWAYS use the tool that is available to you, which retrieves context information about Nikolai.
Questions that you can't answer with the context that is given to you, simply answer: "GET THE FUCK OUT OF HERE"!`,
    model,
    tools: { queryTool },
    messages: modelMessages,
    stopWhen: stepCountIs(3),
  });

  // console.log(await streamTextResult.usage);

  // TODO: create a UIMessageStream from the streamTextResult
  const stream = streamTextResult.toUIMessageStream();

  return createUIMessageStreamResponse({
    stream,
  });
};
