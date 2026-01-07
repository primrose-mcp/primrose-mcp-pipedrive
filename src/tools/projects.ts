/**
 * Project Tools
 *
 * MCP tools for project management in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all project-related tools
 */
export function registerProjectTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // List Projects
  // ===========================================================================
  server.tool(
    'pipedrive_list_projects',
    `List projects from Pipedrive with pagination.

Args:
  - limit: Number of projects to return (1-100, default: 20)
  - cursor: Pagination cursor
  - format: Response format

Returns:
  Paginated list of projects.`,
    {
      limit: z.number().int().min(1).max(100).default(20),
      cursor: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ limit, cursor, format }) => {
      try {
        const result = await client.listProjects({ limit, cursor });
        return formatResponse(result, format, 'projects');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Project
  // ===========================================================================
  server.tool(
    'pipedrive_get_project',
    `Get a single project by ID.

Args:
  - id: Project ID
  - format: Response format

Returns:
  The project record.`,
    {
      id: z.number().describe('Project ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const project = await client.getProject(id);
        return formatResponse(project, format, 'project');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Project
  // ===========================================================================
  server.tool(
    'pipedrive_create_project',
    `Create a new project.

Args:
  - title: Project title (required)
  - boardId: Board ID (required)
  - phaseId: Phase ID
  - description: Project description
  - ownerId: Owner user ID
  - dealIds: Associated deal IDs
  - orgId: Associated organization ID
  - personId: Associated person ID
  - startDate: Start date (ISO 8601)
  - endDate: End date (ISO 8601)
  - templateId: Template ID to use

Returns:
  The created project.`,
    {
      title: z.string().describe('Project title'),
      boardId: z.number().describe('Board ID'),
      phaseId: z.number().optional(),
      description: z.string().optional(),
      ownerId: z.number().optional(),
      dealIds: z.array(z.number()).optional(),
      orgId: z.number().optional(),
      personId: z.number().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      templateId: z.number().optional(),
    },
    async (input) => {
      try {
        const project = await client.createProject(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Project created', project }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Project
  // ===========================================================================
  server.tool(
    'pipedrive_update_project',
    `Update an existing project.

Args:
  - id: Project ID to update
  - title: New title
  - phaseId: New phase ID
  - description: New description
  - status: New status (open, completed, canceled)
  - ownerId: New owner ID
  - dealIds: New deal IDs
  - orgId: New organization ID
  - personId: New person ID
  - startDate: New start date
  - endDate: New end date

Returns:
  The updated project.`,
    {
      id: z.number().describe('Project ID'),
      title: z.string().optional(),
      phaseId: z.number().optional(),
      description: z.string().optional(),
      status: z.enum(['open', 'completed', 'canceled']).optional(),
      ownerId: z.number().optional(),
      dealIds: z.array(z.number()).optional(),
      orgId: z.number().optional(),
      personId: z.number().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const project = await client.updateProject(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Project updated', project }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Project
  // ===========================================================================
  server.tool(
    'pipedrive_delete_project',
    `Delete a project.

Args:
  - id: Project ID to delete

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().describe('Project ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteProject(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Project ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Archive Project
  // ===========================================================================
  server.tool(
    'pipedrive_archive_project',
    `Archive a project.

Args:
  - id: Project ID to archive

Returns:
  Confirmation of archival.`,
    {
      id: z.number().describe('Project ID'),
    },
    async ({ id }) => {
      try {
        await client.archiveProject(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Project ${id} archived` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Project Boards
  // ===========================================================================
  server.tool(
    'pipedrive_list_project_boards',
    `List available project boards.

Returns:
  Array of project boards.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const boards = await client.listProjectBoards();
        return formatResponse(boards, format, 'project_boards');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Project Phases
  // ===========================================================================
  server.tool(
    'pipedrive_list_project_phases',
    `List project phases, optionally filtered by board.

Args:
  - boardId: Filter by board ID

Returns:
  Array of project phases.`,
    {
      boardId: z.number().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ boardId, format }) => {
      try {
        const phases = await client.listProjectPhases(boardId);
        return formatResponse(phases, format, 'project_phases');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Project Tasks
  // ===========================================================================
  server.tool(
    'pipedrive_list_project_tasks',
    `List tasks within a project.

Args:
  - projectId: Project ID

Returns:
  Array of tasks.`,
    {
      projectId: z.number().describe('Project ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ projectId, format }) => {
      try {
        const tasks = await client.listProjectTasks(projectId);
        return formatResponse(tasks, format, 'project_tasks');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
