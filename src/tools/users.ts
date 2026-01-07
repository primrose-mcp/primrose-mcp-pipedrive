/**
 * User Tools
 *
 * MCP tools for user management in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all user-related tools
 */
export function registerUserTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // List Users
  // ===========================================================================
  server.tool(
    'pipedrive_list_users',
    `List all users in the Pipedrive account.

Returns:
  Array of users.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const users = await client.listUsers();
        return formatResponse(users, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get User
  // ===========================================================================
  server.tool(
    'pipedrive_get_user',
    `Get a single user by ID.

Args:
  - id: User ID

Returns:
  The user record.`,
    {
      id: z.number().describe('User ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const user = await client.getUser(id);
        return formatResponse(user, format, 'user');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Current User
  // ===========================================================================
  server.tool(
    'pipedrive_get_current_user',
    `Get the currently authenticated user.

Returns:
  The current user record.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const user = await client.getCurrentUser();
        return formatResponse(user, format, 'user');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create User
  // ===========================================================================
  server.tool(
    'pipedrive_create_user',
    `Create a new user (requires admin permissions).

Args:
  - name: User name (required)
  - email: User email (required)
  - activeFlag: Whether user is active

Returns:
  The created user.`,
    {
      name: z.string().describe('User name'),
      email: z.string().email().describe('User email'),
      activeFlag: z.boolean().optional(),
    },
    async (input) => {
      try {
        const user = await client.createUser(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'User created', user }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update User
  // ===========================================================================
  server.tool(
    'pipedrive_update_user',
    `Update an existing user.

Args:
  - id: User ID to update
  - name: New name
  - email: New email
  - activeFlag: New active status

Returns:
  The updated user.`,
    {
      id: z.number().describe('User ID'),
      name: z.string().optional(),
      email: z.string().email().optional(),
      activeFlag: z.boolean().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const user = await client.updateUser(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'User updated', user }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get User Permissions
  // ===========================================================================
  server.tool(
    'pipedrive_get_user_permissions',
    `Get permissions for a user.

Args:
  - id: User ID

Returns:
  The user's permissions.`,
    {
      id: z.number().describe('User ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const permissions = await client.getUserPermissions(id);
        return formatResponse(permissions, format, 'user_permissions');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
