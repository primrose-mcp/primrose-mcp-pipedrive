/**
 * Enhanced Deal Tools
 *
 * MCP tools for advanced deal operations in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register enhanced deal-related tools
 */
export function registerEnhancedDealTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // Deal Followers
  // ===========================================================================
  server.tool(
    'pipedrive_list_deal_followers',
    `List followers of a deal.

Args:
  - dealId: Deal ID

Returns:
  Array of deal followers.`,
    {
      dealId: z.number().describe('Deal ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ dealId, format }) => {
      try {
        const followers = await client.listDealFollowers(dealId);
        return formatResponse(followers, format, 'deal_followers');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'pipedrive_add_deal_follower',
    `Add a follower to a deal.

Args:
  - dealId: Deal ID
  - userId: User ID to add as follower

Returns:
  The created follower record.`,
    {
      dealId: z.number().describe('Deal ID'),
      userId: z.number().describe('User ID'),
    },
    async ({ dealId, userId }) => {
      try {
        const follower = await client.addDealFollower(dealId, userId);
        return {
          content: [
            { type: 'text', text: JSON.stringify({ success: true, message: 'Follower added', follower }, null, 2) },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'pipedrive_remove_deal_follower',
    `Remove a follower from a deal.

Args:
  - dealId: Deal ID
  - userId: User ID to remove

Returns:
  Confirmation of removal.`,
    {
      dealId: z.number().describe('Deal ID'),
      userId: z.number().describe('User ID'),
    },
    async ({ dealId, userId }) => {
      try {
        await client.removeDealFollower(dealId, userId);
        return {
          content: [
            { type: 'text', text: JSON.stringify({ success: true, message: 'Follower removed' }, null, 2) },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Deal Participants
  // ===========================================================================
  server.tool(
    'pipedrive_list_deal_participants',
    `List participants (persons) in a deal.

Args:
  - dealId: Deal ID

Returns:
  Array of deal participants.`,
    {
      dealId: z.number().describe('Deal ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ dealId, format }) => {
      try {
        const participants = await client.listDealParticipants(dealId);
        return formatResponse(participants, format, 'deal_participants');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'pipedrive_add_deal_participant',
    `Add a person as participant to a deal.

Args:
  - dealId: Deal ID
  - personId: Person ID to add

Returns:
  The created participant record.`,
    {
      dealId: z.number().describe('Deal ID'),
      personId: z.number().describe('Person ID'),
    },
    async ({ dealId, personId }) => {
      try {
        const participant = await client.addDealParticipant(dealId, personId);
        return {
          content: [
            { type: 'text', text: JSON.stringify({ success: true, message: 'Participant added', participant }, null, 2) },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'pipedrive_remove_deal_participant',
    `Remove a participant from a deal.

Args:
  - dealId: Deal ID
  - personId: Person ID to remove

Returns:
  Confirmation of removal.`,
    {
      dealId: z.number().describe('Deal ID'),
      personId: z.number().describe('Person ID'),
    },
    async ({ dealId, personId }) => {
      try {
        await client.removeDealParticipant(dealId, personId);
        return {
          content: [
            { type: 'text', text: JSON.stringify({ success: true, message: 'Participant removed' }, null, 2) },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Deal Products
  // ===========================================================================
  server.tool(
    'pipedrive_list_deal_products',
    `List products attached to a deal.

Args:
  - dealId: Deal ID

Returns:
  Array of deal products.`,
    {
      dealId: z.number().describe('Deal ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ dealId, format }) => {
      try {
        const products = await client.listDealProducts(dealId);
        return formatResponse(products, format, 'deal_products');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'pipedrive_add_deal_product',
    `Add a product to a deal.

Args:
  - dealId: Deal ID
  - productId: Product ID
  - itemPrice: Price per unit
  - quantity: Quantity
  - discount: Discount amount/percentage
  - tax: Tax percentage
  - enabledFlag: Whether product is enabled
  - productVariationId: Product variation ID
  - comments: Comments

Returns:
  The deal-product attachment.`,
    {
      dealId: z.number().describe('Deal ID'),
      productId: z.number().describe('Product ID'),
      itemPrice: z.number().describe('Price per unit'),
      quantity: z.number().describe('Quantity'),
      discount: z.number().optional(),
      tax: z.number().optional(),
      enabledFlag: z.boolean().optional(),
      productVariationId: z.number().optional(),
      comments: z.string().optional(),
    },
    async ({ dealId, ...input }) => {
      try {
        const product = await client.addDealProduct(dealId, input);
        return {
          content: [
            { type: 'text', text: JSON.stringify({ success: true, message: 'Product added to deal', product }, null, 2) },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'pipedrive_update_deal_product',
    `Update a product attachment on a deal.

Args:
  - dealId: Deal ID
  - productAttachmentId: Product attachment ID
  - itemPrice: New price
  - quantity: New quantity
  - discount: New discount
  - tax: New tax
  - enabledFlag: Update enabled flag
  - comments: New comments

Returns:
  The updated deal-product attachment.`,
    {
      dealId: z.number().describe('Deal ID'),
      productAttachmentId: z.number().describe('Product attachment ID'),
      itemPrice: z.number().optional(),
      quantity: z.number().optional(),
      discount: z.number().optional(),
      tax: z.number().optional(),
      enabledFlag: z.boolean().optional(),
      comments: z.string().optional(),
    },
    async ({ dealId, productAttachmentId, ...input }) => {
      try {
        const product = await client.updateDealProduct(dealId, productAttachmentId, input);
        return {
          content: [
            { type: 'text', text: JSON.stringify({ success: true, message: 'Deal product updated', product }, null, 2) },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'pipedrive_remove_deal_product',
    `Remove a product from a deal.

Args:
  - dealId: Deal ID
  - productAttachmentId: Product attachment ID

Returns:
  Confirmation of removal.`,
    {
      dealId: z.number().describe('Deal ID'),
      productAttachmentId: z.number().describe('Product attachment ID'),
    },
    async ({ dealId, productAttachmentId }) => {
      try {
        await client.removeDealProduct(dealId, productAttachmentId);
        return {
          content: [
            { type: 'text', text: JSON.stringify({ success: true, message: 'Product removed from deal' }, null, 2) },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Deal Discounts
  // ===========================================================================
  server.tool(
    'pipedrive_list_deal_discounts',
    `List discounts on a deal.

Args:
  - dealId: Deal ID

Returns:
  Array of deal discounts.`,
    {
      dealId: z.number().describe('Deal ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ dealId, format }) => {
      try {
        const discounts = await client.listDealDiscounts(dealId);
        return formatResponse(discounts, format, 'deal_discounts');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'pipedrive_add_deal_discount',
    `Add a discount to a deal.

Args:
  - dealId: Deal ID
  - type: Discount type ('percentage' or 'fixed')
  - value: Discount value

Returns:
  The created discount.`,
    {
      dealId: z.number().describe('Deal ID'),
      type: z.enum(['percentage', 'fixed']).describe('Discount type'),
      value: z.number().describe('Discount value'),
    },
    async ({ dealId, type, value }) => {
      try {
        const discount = await client.addDealDiscount(dealId, { type, value });
        return {
          content: [
            { type: 'text', text: JSON.stringify({ success: true, message: 'Discount added', discount }, null, 2) },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Deal Operations
  // ===========================================================================
  server.tool(
    'pipedrive_merge_deals',
    `Merge two deals into one.

Args:
  - dealId: Primary deal ID (will be kept)
  - mergeWithId: Deal ID to merge into primary

Returns:
  The merged deal.`,
    {
      dealId: z.number().describe('Primary deal ID'),
      mergeWithId: z.number().describe('Deal ID to merge'),
    },
    async ({ dealId, mergeWithId }) => {
      try {
        const deal = await client.mergeDeals(dealId, mergeWithId);
        return {
          content: [
            { type: 'text', text: JSON.stringify({ success: true, message: 'Deals merged', deal }, null, 2) },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'pipedrive_duplicate_deal',
    `Duplicate a deal.

Args:
  - dealId: Deal ID to duplicate

Returns:
  The duplicated deal.`,
    {
      dealId: z.number().describe('Deal ID'),
    },
    async ({ dealId }) => {
      try {
        const deal = await client.duplicateDeal(dealId);
        return {
          content: [
            { type: 'text', text: JSON.stringify({ success: true, message: 'Deal duplicated', deal }, null, 2) },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'pipedrive_get_deal_changelog',
    `Get changelog for a deal.

Args:
  - dealId: Deal ID

Returns:
  Array of changelog entries.`,
    {
      dealId: z.number().describe('Deal ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ dealId, format }) => {
      try {
        const changelog = await client.getDealChangelog(dealId);
        return formatResponse(changelog, format, 'deal_changelog');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'pipedrive_list_deal_files',
    `List files attached to a deal.

Args:
  - dealId: Deal ID

Returns:
  Array of files.`,
    {
      dealId: z.number().describe('Deal ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ dealId, format }) => {
      try {
        const files = await client.listDealFiles(dealId);
        return formatResponse(files, format, 'deal_files');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'pipedrive_list_deal_mail_messages',
    `List mail messages associated with a deal.

Args:
  - dealId: Deal ID

Returns:
  Array of mail messages.`,
    {
      dealId: z.number().describe('Deal ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ dealId, format }) => {
      try {
        const messages = await client.listDealMailMessages(dealId);
        return formatResponse(messages, format, 'deal_mail_messages');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
