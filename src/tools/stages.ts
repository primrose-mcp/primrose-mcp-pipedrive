/**
 * Stage Tools
 *
 * MCP tools for pipeline stage management in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all stage-related tools
 */
export function registerStageTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // List Stages
  // ===========================================================================
  server.tool(
    'pipedrive_list_stages',
    `List pipeline stages, optionally filtered by pipeline.

Args:
  - pipelineId: Filter by pipeline ID

Returns:
  Array of stages.`,
    {
      pipelineId: z.number().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ pipelineId, format }) => {
      try {
        const stages = await client.listStages(pipelineId);
        return formatResponse(stages, format, 'stages');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Stage
  // ===========================================================================
  server.tool(
    'pipedrive_get_stage',
    `Get a single stage by ID.

Args:
  - id: Stage ID

Returns:
  The stage record.`,
    {
      id: z.number().describe('Stage ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const stage = await client.getStage(id);
        return formatResponse(stage, format, 'stage');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Stage
  // ===========================================================================
  server.tool(
    'pipedrive_create_stage',
    `Create a new pipeline stage.

Args:
  - name: Stage name (required)
  - pipelineId: Pipeline ID (required)
  - dealProbability: Deal probability percentage (0-100)
  - rottenFlag: Enable deal rotting
  - rottenDays: Days until deal is considered rotten

Returns:
  The created stage.`,
    {
      name: z.string().describe('Stage name'),
      pipelineId: z.number().describe('Pipeline ID'),
      dealProbability: z.number().min(0).max(100).optional(),
      rottenFlag: z.boolean().optional(),
      rottenDays: z.number().optional(),
    },
    async (input) => {
      try {
        const stage = await client.createStage(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Stage created', stage }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Stage
  // ===========================================================================
  server.tool(
    'pipedrive_update_stage',
    `Update an existing stage.

Args:
  - id: Stage ID to update
  - name: New stage name
  - orderNr: New order number
  - dealProbability: New deal probability
  - rottenFlag: Update rotting flag
  - rottenDays: Update rotten days

Returns:
  The updated stage.`,
    {
      id: z.number().describe('Stage ID'),
      name: z.string().optional(),
      orderNr: z.number().optional(),
      dealProbability: z.number().min(0).max(100).optional(),
      rottenFlag: z.boolean().optional(),
      rottenDays: z.number().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const stage = await client.updateStage(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Stage updated', stage }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Stage
  // ===========================================================================
  server.tool(
    'pipedrive_delete_stage',
    `Delete a stage.

Args:
  - id: Stage ID to delete

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().describe('Stage ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteStage(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Stage ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Stage Deals
  // ===========================================================================
  server.tool(
    'pipedrive_list_stage_deals',
    `List deals in a specific stage.

Args:
  - stageId: Stage ID
  - limit: Number of deals to return
  - cursor: Pagination cursor

Returns:
  Paginated list of deals in this stage.`,
    {
      stageId: z.number().describe('Stage ID'),
      limit: z.number().int().min(1).max(100).default(20),
      cursor: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ stageId, limit, cursor, format }) => {
      try {
        const result = await client.listStageDeals(stageId, { limit, cursor });
        return formatResponse(result, format, 'deals');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
