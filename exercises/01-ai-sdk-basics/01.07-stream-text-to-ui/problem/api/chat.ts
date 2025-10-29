import { openai } from '@ai-sdk/openai';
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  type ModelMessage,
  type UIMessage,
} from 'ai';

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
    model: openai('gpt-4o-mini'),
    messages: modelMessages,
  });

  console.log(await streamTextResult.usage);

  // TODO: create a UIMessageStream from the streamTextResult
  const stream = streamTextResult.toUIMessageStream();

  return createUIMessageStreamResponse({
    stream,
  });
};
