/**
 * Note Tools
 *
 * MCP tools for note management in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all note-related tools
 */
export function registerNoteTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // List Notes
  // ===========================================================================
  server.tool(
    'pipedrive_list_notes',
    `List notes from Pipedrive with optional filters.

Args:
  - limit: Number of notes to return (1-100, default: 20)
  - cursor: Pagination cursor
  - dealId: Filter by deal ID
  - personId: Filter by person ID
  - orgId: Filter by organization ID
  - leadId: Filter by lead ID (UUID)
  - format: Response format

Returns:
  Paginated list of notes.`,
    {
      limit: z.number().int().min(1).max(100).default(20),
      cursor: z.string().optional(),
      dealId: z.number().optional(),
      personId: z.number().optional(),
      orgId: z.number().optional(),
      leadId: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ limit, cursor, dealId, personId, orgId, leadId, format }) => {
      try {
        const result = await client.listNotes({ limit, cursor, dealId, personId, orgId, leadId });
        return formatResponse(result, format, 'notes');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Note
  // ===========================================================================
  server.tool(
    'pipedrive_get_note',
    `Get a single note by ID.

Args:
  - id: Note ID
  - format: Response format

Returns:
  The note record.`,
    {
      id: z.number().describe('Note ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const note = await client.getNote(id);
        return formatResponse(note, format, 'note');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Note
  // ===========================================================================
  server.tool(
    'pipedrive_create_note',
    `Create a new note.

Args:
  - content: Note content (required, supports HTML)
  - dealId: Associated deal ID
  - personId: Associated person ID
  - orgId: Associated organization ID
  - leadId: Associated lead ID (UUID)
  - projectId: Associated project ID
  - pinnedToDealFlag: Pin note to deal
  - pinnedToPersonFlag: Pin note to person
  - pinnedToOrgFlag: Pin note to organization

Returns:
  The created note.`,
    {
      content: z.string().describe('Note content (HTML supported)'),
      dealId: z.number().optional(),
      personId: z.number().optional(),
      orgId: z.number().optional(),
      leadId: z.string().optional(),
      projectId: z.number().optional(),
      pinnedToDealFlag: z.boolean().optional(),
      pinnedToPersonFlag: z.boolean().optional(),
      pinnedToOrgFlag: z.boolean().optional(),
    },
    async (input) => {
      try {
        const note = await client.createNote(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Note created', note }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Note
  // ===========================================================================
  server.tool(
    'pipedrive_update_note',
    `Update an existing note.

Args:
  - id: Note ID to update
  - content: New note content
  - pinnedToDealFlag: Update pin to deal
  - pinnedToPersonFlag: Update pin to person
  - pinnedToOrgFlag: Update pin to organization

Returns:
  The updated note.`,
    {
      id: z.number().describe('Note ID'),
      content: z.string().optional(),
      pinnedToDealFlag: z.boolean().optional(),
      pinnedToPersonFlag: z.boolean().optional(),
      pinnedToOrgFlag: z.boolean().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const note = await client.updateNote(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Note updated', note }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Note
  // ===========================================================================
  server.tool(
    'pipedrive_delete_note',
    `Delete a note.

Args:
  - id: Note ID to delete

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().describe('Note ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteNote(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Note ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Note Comments
  // ===========================================================================
  server.tool(
    'pipedrive_list_note_comments',
    `List comments on a note.

Args:
  - noteId: Note ID

Returns:
  Array of comments.`,
    {
      noteId: z.number().describe('Note ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ noteId, format }) => {
      try {
        const comments = await client.listNoteComments(noteId);
        return formatResponse(comments, format, 'note_comments');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Add Note Comment
  // ===========================================================================
  server.tool(
    'pipedrive_add_note_comment',
    `Add a comment to a note.

Args:
  - noteId: Note ID
  - content: Comment content

Returns:
  The created comment.`,
    {
      noteId: z.number().describe('Note ID'),
      content: z.string().describe('Comment content'),
    },
    async ({ noteId, content }) => {
      try {
        const comment = await client.addNoteComment(noteId, content);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Comment added', comment }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Note Comment
  // ===========================================================================
  server.tool(
    'pipedrive_delete_note_comment',
    `Delete a comment from a note.

Args:
  - noteId: Note ID
  - commentId: Comment ID (UUID)

Returns:
  Confirmation of deletion.`,
    {
      noteId: z.number().describe('Note ID'),
      commentId: z.string().describe('Comment ID (UUID)'),
    },
    async ({ noteId, commentId }) => {
      try {
        await client.deleteNoteComment(noteId, commentId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Comment deleted' }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
