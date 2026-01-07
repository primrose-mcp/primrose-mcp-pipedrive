/**
 * Organization Relationship Tools
 *
 * MCP tools for organization relationship management in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all organization relationship tools
 */
export function registerOrgRelationshipTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // List Organization Relationships
  // ===========================================================================
  server.tool(
    'pipedrive_list_org_relationships',
    `List relationships for an organization.

Args:
  - orgId: Organization ID

Returns:
  Array of organization relationships.`,
    {
      orgId: z.number().describe('Organization ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ orgId, format }) => {
      try {
        const relationships = await client.listOrgRelationships(orgId);
        return formatResponse(relationships, format, 'org_relationships');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Organization Relationship
  // ===========================================================================
  server.tool(
    'pipedrive_create_org_relationship',
    `Create a relationship between organizations.

Args:
  - orgId: The organization ID the relationship is linked to
  - type: Relationship type ('parent' or 'related')
  - relOwnerOrgId: The owner organization ID
  - relLinkedOrgId: The linked organization ID

Returns:
  The created relationship.`,
    {
      orgId: z.number().describe('Organization ID'),
      type: z.enum(['parent', 'related']).describe('Relationship type'),
      relOwnerOrgId: z.number().describe('Owner organization ID'),
      relLinkedOrgId: z.number().describe('Linked organization ID'),
    },
    async (input) => {
      try {
        const relationship = await client.createOrgRelationship(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Organization relationship created', relationship }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Organization Relationship
  // ===========================================================================
  server.tool(
    'pipedrive_delete_org_relationship',
    `Delete an organization relationship.

Args:
  - id: Relationship ID to delete

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().describe('Relationship ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteOrgRelationship(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Organization relationship ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Currencies
  // ===========================================================================
  server.tool(
    'pipedrive_list_currencies',
    `List all supported currencies.

Returns:
  Array of currencies.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const currencies = await client.listCurrencies();
        return formatResponse(currencies, format, 'currencies');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
