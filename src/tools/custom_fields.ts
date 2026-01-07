/**
 * Custom Field Tools
 *
 * MCP tools for custom field management in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all custom field-related tools
 */
export function registerCustomFieldTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // List Person Fields
  // ===========================================================================
  server.tool(
    'pipedrive_list_person_fields',
    `List all custom fields for persons/contacts.

Returns:
  Array of person fields.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const fields = await client.listPersonFields();
        return formatResponse(fields, format, 'person_fields');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Person Field
  // ===========================================================================
  server.tool(
    'pipedrive_create_person_field',
    `Create a new custom field for persons.

Args:
  - name: Field name (required)
  - fieldType: Field type (varchar, text, double, monetary, date, set, enum, etc.)
  - options: Options for enum/set fields
  - addVisibleFlag: Show in add form

Returns:
  The created field.`,
    {
      name: z.string().describe('Field name'),
      fieldType: z.string().describe('Field type'),
      options: z.array(z.string()).optional(),
      addVisibleFlag: z.boolean().optional(),
    },
    async (input) => {
      try {
        const field = await client.createPersonField(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Person field created', field }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Person Field
  // ===========================================================================
  server.tool(
    'pipedrive_update_person_field',
    `Update a person field.

Args:
  - id: Field ID to update
  - name: New field name
  - options: New options
  - addVisibleFlag: Update visibility

Returns:
  The updated field.`,
    {
      id: z.number().describe('Field ID'),
      name: z.string().optional(),
      options: z.array(z.string()).optional(),
      addVisibleFlag: z.boolean().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const field = await client.updatePersonField(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Person field updated', field }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Person Field
  // ===========================================================================
  server.tool(
    'pipedrive_delete_person_field',
    `Delete a person field.

Args:
  - id: Field ID to delete

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().describe('Field ID'),
    },
    async ({ id }) => {
      try {
        await client.deletePersonField(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Person field ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Deal Fields
  // ===========================================================================
  server.tool(
    'pipedrive_list_deal_fields',
    `List all custom fields for deals.

Returns:
  Array of deal fields.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const fields = await client.listDealFields();
        return formatResponse(fields, format, 'deal_fields');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Deal Field
  // ===========================================================================
  server.tool(
    'pipedrive_create_deal_field',
    `Create a new custom field for deals.

Args:
  - name: Field name (required)
  - fieldType: Field type
  - options: Options for enum/set fields
  - addVisibleFlag: Show in add form

Returns:
  The created field.`,
    {
      name: z.string().describe('Field name'),
      fieldType: z.string().describe('Field type'),
      options: z.array(z.string()).optional(),
      addVisibleFlag: z.boolean().optional(),
    },
    async (input) => {
      try {
        const field = await client.createDealField(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Deal field created', field }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Organization Fields
  // ===========================================================================
  server.tool(
    'pipedrive_list_org_fields',
    `List all custom fields for organizations.

Returns:
  Array of organization fields.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const fields = await client.listOrgFields();
        return formatResponse(fields, format, 'org_fields');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Product Fields
  // ===========================================================================
  server.tool(
    'pipedrive_list_product_fields',
    `List all custom fields for products.

Returns:
  Array of product fields.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const fields = await client.listProductFields();
        return formatResponse(fields, format, 'product_fields');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
