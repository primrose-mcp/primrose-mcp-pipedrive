/**
 * File Tools
 *
 * MCP tools for file management in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all file-related tools
 */
export function registerFileTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // List Files
  // ===========================================================================
  server.tool(
    'pipedrive_list_files',
    `List files from Pipedrive with pagination.

Args:
  - limit: Number of files to return (1-100, default: 20)
  - cursor: Pagination cursor
  - format: Response format

Returns:
  Paginated list of files.`,
    {
      limit: z.number().int().min(1).max(100).default(20),
      cursor: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ limit, cursor, format }) => {
      try {
        const result = await client.listFiles({ limit, cursor });
        return formatResponse(result, format, 'files');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get File
  // ===========================================================================
  server.tool(
    'pipedrive_get_file',
    `Get file metadata by ID.

Args:
  - id: File ID
  - format: Response format

Returns:
  The file metadata.`,
    {
      id: z.number().describe('File ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const file = await client.getFile(id);
        return formatResponse(file, format, 'file');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update File
  // ===========================================================================
  server.tool(
    'pipedrive_update_file',
    `Update file metadata.

Args:
  - id: File ID to update
  - name: New file name
  - description: New description

Returns:
  The updated file metadata.`,
    {
      id: z.number().describe('File ID'),
      name: z.string().optional(),
      description: z.string().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const file = await client.updateFile(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'File updated', file }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete File
  // ===========================================================================
  server.tool(
    'pipedrive_delete_file',
    `Delete a file.

Args:
  - id: File ID to delete

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().describe('File ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteFile(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `File ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
