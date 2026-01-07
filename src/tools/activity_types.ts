/**
 * Activity Type Tools
 *
 * MCP tools for activity type management in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all activity type-related tools
 */
export function registerActivityTypeTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // List Activity Types
  // ===========================================================================
  server.tool(
    'pipedrive_list_activity_types',
    `List all activity types.

Returns:
  Array of activity types.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const types = await client.listActivityTypes();
        return formatResponse(types, format, 'activity_types');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Activity Type
  // ===========================================================================
  server.tool(
    'pipedrive_create_activity_type',
    `Create a new activity type.

Args:
  - name: Activity type name (required)
  - iconKey: Icon key (required)
  - color: Color hex code

Returns:
  The created activity type.`,
    {
      name: z.string().describe('Activity type name'),
      iconKey: z.string().describe('Icon key'),
      color: z.string().optional(),
    },
    async (input) => {
      try {
        const activityType = await client.createActivityType(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Activity type created', activityType }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Activity Type
  // ===========================================================================
  server.tool(
    'pipedrive_update_activity_type',
    `Update an existing activity type.

Args:
  - id: Activity type ID to update
  - name: New name
  - iconKey: New icon key
  - color: New color
  - orderNr: New order number

Returns:
  The updated activity type.`,
    {
      id: z.number().describe('Activity type ID'),
      name: z.string().optional(),
      iconKey: z.string().optional(),
      color: z.string().optional(),
      orderNr: z.number().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const activityType = await client.updateActivityType(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Activity type updated', activityType }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Activity Type
  // ===========================================================================
  server.tool(
    'pipedrive_delete_activity_type',
    `Delete an activity type.

Args:
  - id: Activity type ID to delete

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().describe('Activity type ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteActivityType(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Activity type ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
