# Pipedrive MCP Server

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-blue)](https://primrose.dev/mcp/pipedrive)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A Model Context Protocol (MCP) server for the Pipedrive API. This server enables AI assistants to interact with Pipedrive CRM for sales pipeline management, contact tracking, and deal automation.

## Features

- **Activities** - Manage calls, meetings, and tasks
- **Companies** - Manage organization records
- **Contacts** - Handle person contacts
- **Deals** - Full deal pipeline management
- **Leads** - Manage and convert leads
- **Products** - Product catalog management
- **Notes** - Add notes to entities
- **Files** - Manage attachments
- **Projects** - Project management
- **Goals** - Set and track goals
- **Stages** - Manage pipeline stages
- **Users** - User management
- **Roles** - Role and permission management
- **Webhooks** - Configure webhooks
- **Filters** - Manage saved filters
- **Custom Fields** - Configure custom fields
- **Activity Types** - Manage activity types
- **Organization Relationships** - Handle org relationships
- **Communications** - Track communications
- **Search** - Global search functionality

## Quick Start

The easiest way to get started is using the [Primrose SDK](https://github.com/primrose-ai/primrose-mcp):

```bash
npm install primrose-mcp
```

```typescript
import { createMCPClient } from 'primrose-mcp';

const client = createMCPClient('pipedrive', {
  headers: {
    'X-CRM-API-Key': 'your-pipedrive-api-token'
  }
});
```

## Manual Installation

Clone and install dependencies:

```bash
git clone https://github.com/primrose-ai/primrose-mcp-pipedrive.git
cd primrose-mcp-pipedrive
npm install
```

## Configuration

### Required Headers (one of)

| Header | Description |
|--------|-------------|
| `X-CRM-API-Key` | Your Pipedrive API token |
| `X-CRM-Access-Token` | OAuth access token |

### Optional Headers

| Header | Description |
|--------|-------------|
| `X-CRM-Base-URL` | Override the default Pipedrive API base URL |

### Getting Your API Token

1. Log into [Pipedrive](https://app.pipedrive.com)
2. Go to Settings > Personal preferences
3. Click on API tab
4. Copy your personal API token

## Available Tools

### Deal Tools
- `pipedrive_list_deals` - List deals with filters
- `pipedrive_get_deal` - Get deal details
- `pipedrive_create_deal` - Create a new deal
- `pipedrive_update_deal` - Update a deal
- `pipedrive_delete_deal` - Delete a deal
- `pipedrive_get_deal_activities` - Get deal activities
- `pipedrive_get_deal_participants` - Get deal participants
- `pipedrive_add_deal_participant` - Add participant to deal
- `pipedrive_get_deal_products` - Get products in deal
- `pipedrive_add_deal_product` - Add product to deal

### Contact Tools
- `pipedrive_list_persons` - List all contacts
- `pipedrive_get_person` - Get contact details
- `pipedrive_create_person` - Create a contact
- `pipedrive_update_person` - Update a contact
- `pipedrive_delete_person` - Delete a contact
- `pipedrive_get_person_deals` - Get deals for a contact
- `pipedrive_get_person_activities` - Get activities for a contact

### Company Tools
- `pipedrive_list_organizations` - List all organizations
- `pipedrive_get_organization` - Get organization details
- `pipedrive_create_organization` - Create an organization
- `pipedrive_update_organization` - Update an organization
- `pipedrive_delete_organization` - Delete an organization
- `pipedrive_get_organization_persons` - Get organization contacts
- `pipedrive_get_organization_deals` - Get organization deals

### Activity Tools
- `pipedrive_list_activities` - List activities
- `pipedrive_get_activity` - Get activity details
- `pipedrive_create_activity` - Create an activity
- `pipedrive_update_activity` - Update an activity
- `pipedrive_delete_activity` - Delete an activity

### Lead Tools
- `pipedrive_list_leads` - List all leads
- `pipedrive_get_lead` - Get lead details
- `pipedrive_create_lead` - Create a lead
- `pipedrive_update_lead` - Update a lead
- `pipedrive_delete_lead` - Delete a lead
- `pipedrive_convert_lead` - Convert lead to deal
- `pipedrive_list_lead_labels` - List lead labels
- `pipedrive_create_lead_label` - Create a lead label

### Product Tools
- `pipedrive_list_products` - List all products
- `pipedrive_get_product` - Get product details
- `pipedrive_create_product` - Create a product
- `pipedrive_update_product` - Update a product
- `pipedrive_delete_product` - Delete a product

### Note Tools
- `pipedrive_list_notes` - List notes
- `pipedrive_get_note` - Get note details
- `pipedrive_create_note` - Create a note
- `pipedrive_update_note` - Update a note
- `pipedrive_delete_note` - Delete a note

### File Tools
- `pipedrive_list_files` - List files
- `pipedrive_get_file` - Get file details
- `pipedrive_delete_file` - Delete a file

### Project Tools
- `pipedrive_list_projects` - List projects
- `pipedrive_get_project` - Get project details
- `pipedrive_create_project` - Create a project
- `pipedrive_update_project` - Update a project

### Pipeline and Stage Tools
- `pipedrive_list_pipelines` - List pipelines
- `pipedrive_get_pipeline` - Get pipeline details
- `pipedrive_list_stages` - List stages in a pipeline
- `pipedrive_get_stage` - Get stage details

### User Tools
- `pipedrive_list_users` - List all users
- `pipedrive_get_user` - Get user details
- `pipedrive_get_current_user` - Get current user

### Search Tools
- `pipedrive_search` - Global search across entities
- `pipedrive_search_deals` - Search deals
- `pipedrive_search_persons` - Search contacts
- `pipedrive_search_organizations` - Search organizations

### Webhook Tools
- `pipedrive_list_webhooks` - List webhooks
- `pipedrive_create_webhook` - Create a webhook
- `pipedrive_delete_webhook` - Delete a webhook

### Filter Tools
- `pipedrive_list_filters` - List saved filters
- `pipedrive_create_filter` - Create a filter
- `pipedrive_delete_filter` - Delete a filter

### Custom Field Tools
- `pipedrive_list_deal_fields` - List deal custom fields
- `pipedrive_list_person_fields` - List contact custom fields
- `pipedrive_list_organization_fields` - List org custom fields

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Type check
npm run typecheck

# Lint
npm run lint
```

## Related Resources

- [Primrose SDK](https://github.com/primrose-ai/primrose-mcp) - Unified SDK for all Primrose MCP servers
- [Pipedrive API Documentation](https://developers.pipedrive.com/docs/api/v1)
- [Pipedrive Developer Portal](https://developers.pipedrive.com/)
- [Model Context Protocol](https://modelcontextprotocol.io/)
