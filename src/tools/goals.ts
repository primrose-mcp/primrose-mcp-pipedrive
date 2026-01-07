/**
 * Goal Tools
 *
 * MCP tools for goal management in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all goal-related tools
 */
export function registerGoalTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // List Goals
  // ===========================================================================
  server.tool(
    'pipedrive_list_goals',
    `List all goals.

Returns:
  Array of goals.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const goals = await client.listGoals();
        return formatResponse(goals, format, 'goals');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Goal
  // ===========================================================================
  server.tool(
    'pipedrive_create_goal',
    `Create a new goal.

Args:
  - title: Goal title (required)
  - assignee: Assignee object { id, type: 'person'|'company'|'team' } (required)
  - type: Goal type object { name, params } (required)
  - expectedOutcome: Expected outcome { target, trackingMetric, currencyId? } (required)
  - duration: Duration { start, end } (required)
  - interval: Interval ('weekly', 'monthly', 'quarterly', 'yearly') (required)

Returns:
  The created goal.`,
    {
      title: z.string().describe('Goal title'),
      assignee: z.object({
        id: z.number(),
        type: z.enum(['person', 'company', 'team']),
      }),
      type: z.object({
        name: z.string(),
        params: z.record(z.string(), z.unknown()),
      }),
      expectedOutcome: z.object({
        target: z.number(),
        trackingMetric: z.string(),
        currencyId: z.number().optional(),
      }),
      duration: z.object({
        start: z.string(),
        end: z.string(),
      }),
      interval: z.enum(['weekly', 'monthly', 'quarterly', 'yearly']),
    },
    async (input) => {
      try {
        const goal = await client.createGoal(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Goal created', goal }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Goal
  // ===========================================================================
  server.tool(
    'pipedrive_update_goal',
    `Update an existing goal.

Args:
  - id: Goal ID to update
  - title: New title
  - assignee: New assignee { id, type }
  - type: New type { name, params }
  - expectedOutcome: New expected outcome
  - duration: New duration { start, end }
  - interval: New interval

Returns:
  The updated goal.`,
    {
      id: z.string().describe('Goal ID'),
      title: z.string().optional(),
      assignee: z.object({
        id: z.number(),
        type: z.enum(['person', 'company', 'team']),
      }).optional(),
      type: z.object({
        name: z.string(),
        params: z.record(z.string(), z.unknown()),
      }).optional(),
      expectedOutcome: z.object({
        target: z.number(),
        trackingMetric: z.string(),
        currencyId: z.number().optional(),
      }).optional(),
      duration: z.object({
        start: z.string(),
        end: z.string(),
      }).optional(),
      interval: z.enum(['weekly', 'monthly', 'quarterly', 'yearly']).optional(),
    },
    async ({ id, ...input }) => {
      try {
        const goal = await client.updateGoal(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Goal updated', goal }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Goal
  // ===========================================================================
  server.tool(
    'pipedrive_delete_goal',
    `Delete a goal.

Args:
  - id: Goal ID to delete

Returns:
  Confirmation of deletion.`,
    {
      id: z.string().describe('Goal ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteGoal(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Goal ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Goal Results
  // ===========================================================================
  server.tool(
    'pipedrive_get_goal_results',
    `Get results for a goal.

Args:
  - id: Goal ID

Returns:
  Array of goal results.`,
    {
      id: z.string().describe('Goal ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const results = await client.getGoalResults(id);
        return formatResponse(results, format, 'goal_results');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
