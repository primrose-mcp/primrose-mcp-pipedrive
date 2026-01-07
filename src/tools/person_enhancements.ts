/**
 * Enhanced Person Tools
 *
 * MCP tools for advanced person/contact operations in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register enhanced person-related tools
 */
export function registerEnhancedPersonTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // Person Followers
  // ===========================================================================
  server.tool(
    'pipedrive_list_person_followers',
    `List followers of a person.

Args:
  - personId: Person ID

Returns:
  Array of person followers.`,
    {
      personId: z.number().describe('Person ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ personId, format }) => {
      try {
        const followers = await client.listPersonFollowers(personId);
        return formatResponse(followers, format, 'person_followers');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'pipedrive_add_person_follower',
    `Add a follower to a person.

Args:
  - personId: Person ID
  - userId: User ID to add as follower

Returns:
  The created follower record.`,
    {
      personId: z.number().describe('Person ID'),
      userId: z.number().describe('User ID'),
    },
    async ({ personId, userId }) => {
      try {
        const follower = await client.addPersonFollower(personId, userId);
        return {
          content: [
            { type: 'text', text: JSON.stringify({ success: true, message: 'Follower added', follower }, null, 2) },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Person Related Data
  // ===========================================================================
  server.tool(
    'pipedrive_list_person_deals',
    `List deals associated with a person.

Args:
  - personId: Person ID

Returns:
  Array of deals.`,
    {
      personId: z.number().describe('Person ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ personId, format }) => {
      try {
        const deals = await client.listPersonDeals(personId);
        return formatResponse(deals, format, 'person_deals');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'pipedrive_list_person_activities',
    `List activities associated with a person.

Args:
  - personId: Person ID

Returns:
  Array of activities.`,
    {
      personId: z.number().describe('Person ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ personId, format }) => {
      try {
        const activities = await client.listPersonActivities(personId);
        return formatResponse(activities, format, 'person_activities');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'pipedrive_list_person_files',
    `List files attached to a person.

Args:
  - personId: Person ID

Returns:
  Array of files.`,
    {
      personId: z.number().describe('Person ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ personId, format }) => {
      try {
        const files = await client.listPersonFiles(personId);
        return formatResponse(files, format, 'person_files');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Person Operations
  // ===========================================================================
  server.tool(
    'pipedrive_merge_persons',
    `Merge two persons into one.

Args:
  - personId: Primary person ID (will be kept)
  - mergeWithId: Person ID to merge into primary

Returns:
  The merged person.`,
    {
      personId: z.number().describe('Primary person ID'),
      mergeWithId: z.number().describe('Person ID to merge'),
    },
    async ({ personId, mergeWithId }) => {
      try {
        const person = await client.mergePersons(personId, mergeWithId);
        return {
          content: [
            { type: 'text', text: JSON.stringify({ success: true, message: 'Persons merged', person }, null, 2) },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
