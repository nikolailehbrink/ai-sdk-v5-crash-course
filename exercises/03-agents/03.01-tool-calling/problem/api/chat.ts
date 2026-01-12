import { openai } from '@ai-sdk/openai';
import {
  convertToModelMessages,
  stepCountIs,
  streamText,
  tool,
  type UIMessage,
} from 'ai';
import z, { success } from 'zod';
import {
  createDirectory,
  deletePath,
  exists,
  listDirectory,
  readFile,
  searchFiles,
  writeFile,
} from './file-system-functionality.ts';

export const POST = async (req: Request): Promise<Response> => {
  const body: { messages: UIMessage[] } = await req.json();
  const { messages } = body;

  const result = streamText({
    model: openai('gpt-4.1-mini'),
    messages: convertToModelMessages(messages),
    system: `
      You are a helpful assistant that can use a sandboxed file system to create, edit and delete files.

      You have access to the following tools:
      - writeFile
      - readFile
      - deletePath
      - listDirectory
      - createDirectory
      - exists
      - searchFiles

      Use these tools to record notes, create todo lists, and edit documents for the user.

      Use markdown files to store information.
    `,
    // TODO: add the tools to the streamText call,
    tools: {
      writeFile: tool({
        name: 'writeFile',
        inputSchema: z.object({
          path: z.string().describe('The path of the file.'),
          content: z
            .string()
            .describe('The content of the file.'),
        }),
        execute: ({ path, content }) => {
          const {
            message,
            path: filePath,
            success,
          } = writeFile(path, content);
          if (!success) {
            console.log('Nicht erfolgreich');
            return 'Not successful!';
          } else {
            console.log(success, message);
            return 'Successful';
          }
        },
        description:
          'Write content to a file at the specified path.',
      }),
      readFile: tool({
        name: 'Read file',
        inputSchema: z.object({
          path: z.string().describe('The path of the file.'),
        }),
        execute: ({ path }) => {
          const file = readFile(path);

          return file.content ?? 'File not found';
        },
        description:
          'Read the content of a file at the specified path.',
      }),
      deletePath: tool({
        name: 'deletePath',
        inputSchema: z.object({
          path: z
            .string()
            .describe('The path to the file to delete.'),
        }),
        execute: ({ path }) => {
          const data = deletePath(path);
          console.log('deletePath', success);
          return data.success
            ? 'Path deleted'
            : 'Could not delete path';
        },
        description:
          'Delete a file or directory at the specified path.',
      }),
      listDirectory: tool({
        name: 'listDirectory',
        inputSchema: z.object({
          dirPath: z
            .string()
            .describe('The path to the directory.'),
        }),
        execute: ({ dirPath }) => {
          const data = listDirectory(dirPath);
          console.log('listDirectory', success);
          return data.items?.join(', ') ?? 'No items found';
        },
        description:
          'List the contents of a directory at the specified path.',
      }),
      createDirectory: tool({
        name: 'createDirectory',
        inputSchema: z.object({
          dirPath: z
            .string()
            .describe('The path to the directory.'),
        }),
        execute: ({ dirPath }) => {
          const data = createDirectory(dirPath);
          console.log('createDirectory', success);
          return data.path;
        },
        description: 'Create a directory at the specified path.',
      }),
      exists: tool({
        name: 'exists',
        inputSchema: z.object({
          path: z
            .string()
            .describe('The path to the file or directory.'),
        }),
        execute: ({ path }) => {
          const data = exists(path);
          console.log('exists', success);
          return data.exists
            ? 'Path exists'
            : 'Path does not exist';
        },
        description:
          'Check if a file or directory exists at the specified path.',
      }),
      searchFiles: tool({
        name: 'searchFiles',
        inputSchema: z.object({
          dirPath: z
            .string()
            .describe('The path to the directory.'),
          query: z.string().describe('The search query.'),
        }),
        execute: ({ dirPath, query }) => {
          const data = searchFiles(dirPath, query);
          console.log('searchFiles', success);
          return data.files?.join(', ') ?? 'No files found';
        },
        description:
          'Search for files in a directory matching a query.',
      }),
    },
    // TODO: add a custom stop condition to the streamText call
    // to force the agent to stop after 10 steps have been taken
    stopWhen: stepCountIs(10),
  });

  return result.toUIMessageStreamResponse();
};
