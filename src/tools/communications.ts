/**
 * Communication Tools
 *
 * MCP tools for call logs and mail management in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all communication-related tools
 */
export function registerCommunicationTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // List Call Logs
  // ===========================================================================
  server.tool(
    'pipedrive_list_call_logs',
    `List all call logs.

Returns:
  Array of call logs.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const callLogs = await client.listCallLogs();
        return formatResponse(callLogs, format, 'call_logs');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Call Log
  // ===========================================================================
  server.tool(
    'pipedrive_get_call_log',
    `Get a single call log by ID.

Args:
  - id: Call log ID (UUID)

Returns:
  The call log record.`,
    {
      id: z.string().describe('Call log ID (UUID)'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const callLog = await client.getCallLog(id);
        return formatResponse(callLog, format, 'call_log');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Call Log
  // ===========================================================================
  server.tool(
    'pipedrive_create_call_log',
    `Create a new call log entry.

Args:
  - toPhoneNumber: Called phone number (required)
  - startTime: Call start time ISO 8601 (required)
  - endTime: Call end time ISO 8601 (required)
  - fromPhoneNumber: Caller phone number
  - duration: Call duration in seconds
  - outcome: Call outcome (connected, no_answer, left_message, left_voicemail, wrong_number, busy)
  - personId: Associated person ID
  - orgId: Associated organization ID
  - dealId: Associated deal ID
  - note: Call notes

Returns:
  The created call log.`,
    {
      toPhoneNumber: z.string().describe('Called phone number'),
      startTime: z.string().describe('Start time (ISO 8601)'),
      endTime: z.string().describe('End time (ISO 8601)'),
      fromPhoneNumber: z.string().optional(),
      duration: z.number().optional(),
      outcome: z.enum(['connected', 'no_answer', 'left_message', 'left_voicemail', 'wrong_number', 'busy']).optional(),
      personId: z.number().optional(),
      orgId: z.number().optional(),
      dealId: z.number().optional(),
      note: z.string().optional(),
    },
    async (input) => {
      try {
        const callLog = await client.createCallLog(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Call log created', callLog }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Call Log
  // ===========================================================================
  server.tool(
    'pipedrive_delete_call_log',
    `Delete a call log.

Args:
  - id: Call log ID (UUID) to delete

Returns:
  Confirmation of deletion.`,
    {
      id: z.string().describe('Call log ID (UUID)'),
    },
    async ({ id }) => {
      try {
        await client.deleteCallLog(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Call log deleted' }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Mail Threads
  // ===========================================================================
  server.tool(
    'pipedrive_list_mail_threads',
    `List mail threads from the mailbox.

Args:
  - limit: Number of threads to return
  - cursor: Pagination cursor

Returns:
  Paginated list of mail threads.`,
    {
      limit: z.number().int().min(1).max(100).default(20),
      cursor: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ limit, cursor, format }) => {
      try {
        const result = await client.listMailThreads({ limit, cursor });
        return formatResponse(result, format, 'mail_threads');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Mail Thread
  // ===========================================================================
  server.tool(
    'pipedrive_get_mail_thread',
    `Get a single mail thread by ID.

Args:
  - id: Mail thread ID

Returns:
  The mail thread with messages.`,
    {
      id: z.number().describe('Mail thread ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const thread = await client.getMailThread(id);
        return formatResponse(thread, format, 'mail_thread');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Mail Message
  // ===========================================================================
  server.tool(
    'pipedrive_get_mail_message',
    `Get a single mail message by ID.

Args:
  - id: Mail message ID

Returns:
  The mail message.`,
    {
      id: z.number().describe('Mail message ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const message = await client.getMailMessage(id);
        return formatResponse(message, format, 'mail_message');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
