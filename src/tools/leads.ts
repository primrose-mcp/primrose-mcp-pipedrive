/**
 * Lead Tools
 *
 * MCP tools for lead management in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all lead-related tools
 */
export function registerLeadTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // List Leads
  // ===========================================================================
  server.tool(
    'pipedrive_list_leads',
    `List leads from Pipedrive with pagination and optional filters.

Args:
  - limit: Number of leads to return (1-100, default: 20)
  - cursor: Pagination cursor from previous response
  - ownerId: Filter by owner user ID
  - personId: Filter by associated person ID
  - organizationId: Filter by associated organization ID
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of leads.`,
    {
      limit: z.number().int().min(1).max(100).default(20),
      cursor: z.string().optional(),
      ownerId: z.number().optional().describe('Filter by owner user ID'),
      personId: z.number().optional().describe('Filter by associated person ID'),
      organizationId: z.number().optional().describe('Filter by associated organization ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ limit, cursor, ownerId, personId, organizationId, format }) => {
      try {
        const result = await client.listLeads({
          limit,
          cursor,
          ownerId,
          personId,
          organizationId,
        });
        return formatResponse(result, format, 'leads');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Archived Leads
  // ===========================================================================
  server.tool(
    'pipedrive_list_archived_leads',
    `List archived leads from Pipedrive.

Args:
  - limit: Number of leads to return (1-100, default: 20)
  - cursor: Pagination cursor

Returns:
  Paginated list of archived leads.`,
    {
      limit: z.number().int().min(1).max(100).default(20),
      cursor: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ limit, cursor, format }) => {
      try {
        const result = await client.listArchivedLeads({ limit, cursor });
        return formatResponse(result, format, 'archived_leads');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Lead
  // ===========================================================================
  server.tool(
    'pipedrive_get_lead',
    `Get a single lead by ID (UUID format).

Args:
  - id: The lead ID (UUID)
  - format: Response format

Returns:
  The lead record.`,
    {
      id: z.string().describe('Lead ID (UUID format)'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const lead = await client.getLead(id);
        return formatResponse(lead, format, 'lead');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Search Leads
  // ===========================================================================
  server.tool(
    'pipedrive_search_leads',
    `Search for leads matching a query.

Args:
  - query: Search query string
  - limit: Maximum results to return

Returns:
  List of matching leads.`,
    {
      query: z.string().describe('Search query'),
      limit: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ query, limit, format }) => {
      try {
        const result = await client.searchLeads({ query, limit });
        return formatResponse(result, format, 'leads');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Lead
  // ===========================================================================
  server.tool(
    'pipedrive_create_lead',
    `Create a new lead in Pipedrive.

Args:
  - title: Lead title (required)
  - ownerId: Owner user ID
  - personId: Associated person ID
  - organizationId: Associated organization ID
  - value: Lead value object { amount, currency }
  - expectedCloseDate: Expected close date (ISO 8601)
  - labelIds: Array of label UUIDs
  - visibleTo: Visibility (1=owner, 3=owner's group, 5=owner's group+sub, 7=entire company)

Returns:
  The created lead record.`,
    {
      title: z.string().describe('Lead title (required)'),
      ownerId: z.number().optional(),
      personId: z.number().optional(),
      organizationId: z.number().optional(),
      value: z.object({ amount: z.number(), currency: z.string() }).optional(),
      expectedCloseDate: z.string().optional(),
      labelIds: z.array(z.string()).optional(),
      visibleTo: z.enum(['1', '3', '5', '7']).optional(),
    },
    async (input) => {
      try {
        const lead = await client.createLead(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Lead created', lead }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Lead
  // ===========================================================================
  server.tool(
    'pipedrive_update_lead',
    `Update an existing lead.

Args:
  - id: Lead ID (UUID) to update
  - title: New lead title
  - ownerId: New owner user ID
  - personId: New associated person ID
  - organizationId: New associated organization ID
  - value: New lead value { amount, currency }
  - expectedCloseDate: New expected close date
  - labelIds: New array of label UUIDs

Returns:
  The updated lead record.`,
    {
      id: z.string().describe('Lead ID (UUID) to update'),
      title: z.string().optional(),
      ownerId: z.number().optional(),
      personId: z.number().optional(),
      organizationId: z.number().optional(),
      value: z.object({ amount: z.number(), currency: z.string() }).optional(),
      expectedCloseDate: z.string().optional(),
      labelIds: z.array(z.string()).optional(),
    },
    async ({ id, ...input }) => {
      try {
        const lead = await client.updateLead(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Lead updated', lead }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Lead
  // ===========================================================================
  server.tool(
    'pipedrive_delete_lead',
    `Delete a lead from Pipedrive.

Args:
  - id: Lead ID (UUID) to delete

Returns:
  Confirmation of deletion.`,
    {
      id: z.string().describe('Lead ID (UUID) to delete'),
    },
    async ({ id }) => {
      try {
        await client.deleteLead(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Lead ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Convert Lead to Deal
  // ===========================================================================
  server.tool(
    'pipedrive_convert_lead_to_deal',
    `Convert a lead to a deal.

Args:
  - id: Lead ID (UUID) to convert
  - stageId: Target pipeline stage ID
  - pipelineId: Target pipeline ID

Returns:
  Conversion ID for tracking the async conversion.`,
    {
      id: z.string().describe('Lead ID (UUID) to convert'),
      stageId: z.number().optional().describe('Target stage ID'),
      pipelineId: z.number().optional().describe('Target pipeline ID'),
    },
    async ({ id, stageId, pipelineId }) => {
      try {
        const result = await client.convertLeadToDeal(id, stageId, pipelineId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: true,
                  message: 'Lead conversion initiated',
                  conversionId: result.conversionId,
                },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}

/**
 * Register lead label tools
 */
export function registerLeadLabelTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // List Lead Labels
  // ===========================================================================
  server.tool(
    'pipedrive_list_lead_labels',
    `List all lead labels.

Returns:
  Array of lead labels.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const labels = await client.listLeadLabels();
        return formatResponse(labels, format, 'lead_labels');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Lead Label
  // ===========================================================================
  server.tool(
    'pipedrive_create_lead_label',
    `Create a new lead label.

Args:
  - name: Label name (required)
  - color: Label color (green, blue, red, yellow, purple, gray)

Returns:
  The created label.`,
    {
      name: z.string().describe('Label name'),
      color: z.enum(['green', 'blue', 'red', 'yellow', 'purple', 'gray']).describe('Label color'),
    },
    async (input) => {
      try {
        const label = await client.createLeadLabel(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Lead label created', label }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Lead Label
  // ===========================================================================
  server.tool(
    'pipedrive_update_lead_label',
    `Update an existing lead label.

Args:
  - id: Label ID (UUID) to update
  - name: New label name
  - color: New label color

Returns:
  The updated label.`,
    {
      id: z.string().describe('Label ID (UUID)'),
      name: z.string().optional(),
      color: z.enum(['green', 'blue', 'red', 'yellow', 'purple', 'gray']).optional(),
    },
    async ({ id, ...input }) => {
      try {
        const label = await client.updateLeadLabel(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Lead label updated', label }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Lead Label
  // ===========================================================================
  server.tool(
    'pipedrive_delete_lead_label',
    `Delete a lead label.

Args:
  - id: Label ID (UUID) to delete

Returns:
  Confirmation of deletion.`,
    {
      id: z.string().describe('Label ID (UUID) to delete'),
    },
    async ({ id }) => {
      try {
        await client.deleteLeadLabel(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Lead label ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
