/**
 * Filter Tools
 *
 * MCP tools for filter management in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all filter-related tools
 */
export function registerFilterTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // List Filters
  // ===========================================================================
  server.tool(
    'pipedrive_list_filters',
    `List all filters, optionally filtered by type.

Args:
  - type: Filter type (deals, leads, org, people, products, activity)

Returns:
  Array of filters.`,
    {
      type: z.enum(['deals', 'leads', 'org', 'people', 'products', 'activity']).optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ type, format }) => {
      try {
        const filters = await client.listFilters(type);
        return formatResponse(filters, format, 'filters');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Filter
  // ===========================================================================
  server.tool(
    'pipedrive_get_filter',
    `Get a single filter by ID.

Args:
  - id: Filter ID

Returns:
  The filter record with conditions.`,
    {
      id: z.number().describe('Filter ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const filter = await client.getFilter(id);
        return formatResponse(filter, format, 'filter');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Filter
  // ===========================================================================
  server.tool(
    'pipedrive_create_filter',
    `Create a new filter.

Args:
  - name: Filter name (required)
  - type: Filter type (required)
  - conditions: Filter conditions object (required)
    - glue: 'and' or 'or'
    - conditions: Array of condition objects

Returns:
  The created filter.`,
    {
      name: z.string().describe('Filter name'),
      type: z.enum(['deals', 'leads', 'org', 'people', 'products', 'activity']).describe('Filter type'),
      conditions: z.object({
        glue: z.enum(['and', 'or']),
        conditions: z.array(z.object({
          object: z.string(),
          field_id: z.string(),
          operator: z.string(),
          value: z.union([z.string(), z.number()]),
          extra_value: z.union([z.string(), z.number()]).optional(),
        })),
      }),
    },
    async (input) => {
      try {
        const filter = await client.createFilter(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Filter created', filter }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Filter
  // ===========================================================================
  server.tool(
    'pipedrive_update_filter',
    `Update an existing filter.

Args:
  - id: Filter ID to update
  - name: New filter name
  - conditions: New filter conditions

Returns:
  The updated filter.`,
    {
      id: z.number().describe('Filter ID'),
      name: z.string().optional(),
      conditions: z.object({
        glue: z.enum(['and', 'or']),
        conditions: z.array(z.object({
          object: z.string(),
          field_id: z.string(),
          operator: z.string(),
          value: z.union([z.string(), z.number()]),
          extra_value: z.union([z.string(), z.number()]).optional(),
        })),
      }).optional(),
    },
    async ({ id, ...input }) => {
      try {
        const filter = await client.updateFilter(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Filter updated', filter }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Filter
  // ===========================================================================
  server.tool(
    'pipedrive_delete_filter',
    `Delete a filter.

Args:
  - id: Filter ID to delete

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().describe('Filter ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteFilter(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Filter ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
