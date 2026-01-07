/**
 * Webhook Tools
 *
 * MCP tools for webhook management in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all webhook-related tools
 */
export function registerWebhookTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // List Webhooks
  // ===========================================================================
  server.tool(
    'pipedrive_list_webhooks',
    `List all webhooks.

Returns:
  Array of webhooks.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const webhooks = await client.listWebhooks();
        return formatResponse(webhooks, format, 'webhooks');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Webhook
  // ===========================================================================
  server.tool(
    'pipedrive_create_webhook',
    `Create a new webhook subscription.

Args:
  - subscriptionUrl: URL to receive webhook calls (required)
  - eventAction: Event action to subscribe to (create, change, delete, *) (required)
  - eventObject: Event object type (activity, deal, lead, note, organization, person, pipeline, product, stage, user, *) (required)
  - userId: User ID for user-specific webhooks
  - httpAuthUser: HTTP basic auth username
  - httpAuthPassword: HTTP basic auth password
  - version: Webhook version (1.0 or 2.0)

Returns:
  The created webhook.`,
    {
      subscriptionUrl: z.string().url().describe('Webhook URL'),
      eventAction: z.enum(['create', 'change', 'delete', '*']).describe('Event action'),
      eventObject: z.enum([
        'activity', 'deal', 'lead', 'note', 'organization',
        'person', 'pipeline', 'product', 'stage', 'user', '*'
      ]).describe('Event object type'),
      userId: z.number().optional(),
      httpAuthUser: z.string().optional(),
      httpAuthPassword: z.string().optional(),
      version: z.enum(['1.0', '2.0']).optional(),
    },
    async (input) => {
      try {
        const webhook = await client.createWebhook(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Webhook created', webhook }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Webhook
  // ===========================================================================
  server.tool(
    'pipedrive_delete_webhook',
    `Delete a webhook.

Args:
  - id: Webhook ID to delete

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().describe('Webhook ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteWebhook(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Webhook ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
