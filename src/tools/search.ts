/**
 * Search Tools
 *
 * MCP tools for global search and recents in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all search-related tools
 */
export function registerSearchTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // Global Search
  // ===========================================================================
  server.tool(
    'pipedrive_global_search',
    `Search across all item types in Pipedrive.

Args:
  - term: Search term (required)
  - itemTypes: Item types to search (deal, person, organization, product, lead, file, mail_attachment, project)
  - limit: Maximum results

Returns:
  Array of matching items across all types.`,
    {
      term: z.string().describe('Search term'),
      itemTypes: z.array(z.enum([
        'deal', 'person', 'organization', 'product', 'lead', 'file', 'mail_attachment', 'project'
      ])).optional(),
      limit: z.number().int().min(1).max(500).default(50),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ term, itemTypes, limit, format }) => {
      try {
        const results = await client.globalSearch(term, itemTypes, limit);
        return formatResponse(results, format, 'search_results');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Recents
  // ===========================================================================
  server.tool(
    'pipedrive_list_recents',
    `List recently modified items.

Args:
  - sinceTimestamp: Return items modified since this timestamp (ISO 8601 or Unix timestamp)
  - items: Item types to include (activity, deal, file, filter, note, person, organization, pipeline, product, stage, user)
  - limit: Maximum results

Returns:
  Array of recently modified items.`,
    {
      sinceTimestamp: z.string().describe('Since timestamp (ISO 8601 or Unix)'),
      items: z.array(z.enum([
        'activity', 'deal', 'file', 'filter', 'note', 'person', 'organization', 'pipeline', 'product', 'stage', 'user'
      ])).optional(),
      limit: z.number().int().min(1).max(500).default(50),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ sinceTimestamp, items, limit, format }) => {
      try {
        const results = await client.listRecents(sinceTimestamp, items, limit);
        return formatResponse(results, format, 'recents');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
