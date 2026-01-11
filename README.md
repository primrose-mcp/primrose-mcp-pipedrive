# Primrose MCP Pipedrive

A Model Context Protocol (MCP) server for Pipedrive CRM, deployed on Cloudflare Workers.

## Features

- **Contacts (Persons)** - List, get, create, update, delete, and search persons
- **Companies (Organizations)** - Full CRUD operations for organizations
- **Deals** - Deal management with pipeline and stage support
- **Leads** - Lead inbox management
- **Activities** - Calls, meetings, tasks, and deadlines
- **Notes** - Note management across entities
- **Products** - Product catalog and deal products
- **Projects** - Project management
- **Files** - File attachment management
- **Goals** - Sales goal tracking
- **Stages** - Pipeline stage configuration
- **Filters** - Saved filter management
- **Custom Fields** - Custom field management
- **Activity Types** - Activity type configuration
- **Organization Relationships** - Parent/subsidiary relationships
- **Communications** - Email and call tracking
- **Search** - Global and entity-specific search
- **Users** - User management
- **Roles** - Permission role management
- **Webhooks** - Webhook subscription management
- **Person Enhancements** - Merge, followers, and activities
- **Deal Enhancements** - Merge, duplicate, and participants

## Authentication

This server uses a multi-tenant architecture. Pass your Pipedrive credentials via request headers:

| Header | Description |
|--------|-------------|
| `X-CRM-API-Key` | Pipedrive API token (required, or use access token) |
| `X-CRM-Access-Token` | OAuth access token (alternative to API token) |
| `X-CRM-Base-URL` | Override the API base URL (optional) |

## Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/mcp` | POST | Streamable HTTP MCP endpoint |
| `/health` | GET | Health check |

## Installation

```bash
npm install
```

## Development

```bash
# Local development
npm run dev

# Type checking
npm run typecheck

# Linting
npm run lint
npm run lint:fix

# Format code
npm run format
```

## Deployment

```bash
npm run deploy
```

## Testing

Use the [MCP Inspector](https://github.com/modelcontextprotocol/inspector) to test the server:

```bash
npx @modelcontextprotocol/inspector
```

## API Reference

- [Pipedrive API Documentation](https://developers.pipedrive.com/docs/api/v2)
- API Version: v2

## License

MIT
