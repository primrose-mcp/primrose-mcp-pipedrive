/**
 * Product Tools
 *
 * MCP tools for product management in Pipedrive.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CrmClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all product-related tools
 */
export function registerProductTools(server: McpServer, client: CrmClient): void {
  // ===========================================================================
  // List Products
  // ===========================================================================
  server.tool(
    'pipedrive_list_products',
    `List products from Pipedrive with pagination.

Args:
  - limit: Number of products to return (1-100, default: 20)
  - cursor: Pagination cursor
  - ownerId: Filter by owner user ID
  - format: Response format

Returns:
  Paginated list of products.`,
    {
      limit: z.number().int().min(1).max(100).default(20),
      cursor: z.string().optional(),
      ownerId: z.number().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ limit, cursor, ownerId, format }) => {
      try {
        const result = await client.listProducts({ limit, cursor, ownerId });
        return formatResponse(result, format, 'products');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Search Products
  // ===========================================================================
  server.tool(
    'pipedrive_search_products',
    `Search for products matching a query.

Args:
  - query: Search query string
  - limit: Maximum results

Returns:
  List of matching products.`,
    {
      query: z.string().describe('Search query'),
      limit: z.number().int().min(1).max(100).default(20),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ query, limit, format }) => {
      try {
        const result = await client.searchProducts({ query, limit });
        return formatResponse(result, format, 'products');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Product
  // ===========================================================================
  server.tool(
    'pipedrive_get_product',
    `Get a single product by ID.

Args:
  - id: Product ID
  - format: Response format

Returns:
  The product record.`,
    {
      id: z.number().describe('Product ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const product = await client.getProduct(id);
        return formatResponse(product, format, 'product');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Product
  // ===========================================================================
  server.tool(
    'pipedrive_create_product',
    `Create a new product.

Args:
  - name: Product name (required)
  - code: Product code/SKU
  - description: Product description
  - unit: Unit of measurement
  - tax: Tax percentage
  - activeFlag: Whether product is active
  - prices: Array of prices [{ price, currency, cost? }]
  - ownerId: Owner user ID

Returns:
  The created product.`,
    {
      name: z.string().describe('Product name'),
      code: z.string().optional(),
      description: z.string().optional(),
      unit: z.string().optional(),
      tax: z.number().optional(),
      activeFlag: z.boolean().optional(),
      prices: z.array(z.object({
        price: z.number(),
        currency: z.string(),
        cost: z.number().optional(),
      })).optional(),
      ownerId: z.number().optional(),
    },
    async (input) => {
      try {
        const product = await client.createProduct(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Product created', product }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Product
  // ===========================================================================
  server.tool(
    'pipedrive_update_product',
    `Update an existing product.

Args:
  - id: Product ID to update
  - name: New product name
  - code: New product code
  - description: New description
  - unit: New unit
  - tax: New tax percentage
  - activeFlag: New active status
  - prices: New prices array

Returns:
  The updated product.`,
    {
      id: z.number().describe('Product ID'),
      name: z.string().optional(),
      code: z.string().optional(),
      description: z.string().optional(),
      unit: z.string().optional(),
      tax: z.number().optional(),
      activeFlag: z.boolean().optional(),
      prices: z.array(z.object({
        price: z.number(),
        currency: z.string(),
        cost: z.number().optional(),
      })).optional(),
      ownerId: z.number().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const product = await client.updateProduct(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Product updated', product }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Product
  // ===========================================================================
  server.tool(
    'pipedrive_delete_product',
    `Delete a product.

Args:
  - id: Product ID to delete

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().describe('Product ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteProduct(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Product ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Duplicate Product
  // ===========================================================================
  server.tool(
    'pipedrive_duplicate_product',
    `Duplicate a product.

Args:
  - id: Product ID to duplicate

Returns:
  The duplicated product.`,
    {
      id: z.number().describe('Product ID to duplicate'),
    },
    async ({ id }) => {
      try {
        const product = await client.duplicateProduct(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Product duplicated', product }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Product Deals
  // ===========================================================================
  server.tool(
    'pipedrive_list_product_deals',
    `List deals associated with a product.

Args:
  - id: Product ID
  - limit: Number of deals to return
  - cursor: Pagination cursor

Returns:
  List of deals using this product.`,
    {
      id: z.number().describe('Product ID'),
      limit: z.number().int().min(1).max(100).default(20),
      cursor: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, limit, cursor, format }) => {
      try {
        const result = await client.listProductDeals(id, { limit, cursor });
        return formatResponse(result, format, 'deals');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Product Variations
  // ===========================================================================
  server.tool(
    'pipedrive_list_product_variations',
    `List variations of a product.

Args:
  - id: Product ID

Returns:
  Array of product variations.`,
    {
      id: z.number().describe('Product ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const variations = await client.listProductVariations(id);
        return formatResponse(variations, format, 'product_variations');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Product Variation
  // ===========================================================================
  server.tool(
    'pipedrive_create_product_variation',
    `Create a new product variation.

Args:
  - productId: Parent product ID
  - name: Variation name
  - prices: Array of prices [{ price, currency }]

Returns:
  The created variation.`,
    {
      productId: z.number().describe('Parent product ID'),
      name: z.string().describe('Variation name'),
      prices: z.array(z.object({
        price: z.number(),
        currency: z.string(),
      })).optional(),
    },
    async ({ productId, name, prices }) => {
      try {
        const variation = await client.createProductVariation(productId, name, prices);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Product variation created', variation }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
