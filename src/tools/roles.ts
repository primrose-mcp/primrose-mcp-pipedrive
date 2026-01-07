/**
 * Role Tools
 *
 * MCP tools for role and permission management in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all role-related tools
 */
export function registerRoleTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // List Roles
  // ===========================================================================
  server.tool(
    'pipedrive_list_roles',
    `List all roles.

Returns:
  Array of roles.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const roles = await client.listRoles();
        return formatResponse(roles, format, 'roles');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Role
  // ===========================================================================
  server.tool(
    'pipedrive_get_role',
    `Get a single role by ID.

Args:
  - id: Role ID

Returns:
  The role record.`,
    {
      id: z.number().describe('Role ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const role = await client.getRole(id);
        return formatResponse(role, format, 'role');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Role
  // ===========================================================================
  server.tool(
    'pipedrive_create_role',
    `Create a new role.

Args:
  - name: Role name (required)
  - parentRoleId: Parent role ID

Returns:
  The created role.`,
    {
      name: z.string().describe('Role name'),
      parentRoleId: z.number().optional(),
    },
    async (input) => {
      try {
        const role = await client.createRole(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Role created', role }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Role
  // ===========================================================================
  server.tool(
    'pipedrive_update_role',
    `Update an existing role.

Args:
  - id: Role ID to update
  - name: New role name
  - parentRoleId: New parent role ID

Returns:
  The updated role.`,
    {
      id: z.number().describe('Role ID'),
      name: z.string().optional(),
      parentRoleId: z.number().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const role = await client.updateRole(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Role updated', role }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Role
  // ===========================================================================
  server.tool(
    'pipedrive_delete_role',
    `Delete a role.

Args:
  - id: Role ID to delete

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().describe('Role ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteRole(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Role ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Permission Sets
  // ===========================================================================
  server.tool(
    'pipedrive_list_permission_sets',
    `List all permission sets.

Returns:
  Array of permission sets.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const permissionSets = await client.listPermissionSets();
        return formatResponse(permissionSets, format, 'permission_sets');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
