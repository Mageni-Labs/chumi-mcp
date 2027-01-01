# Chumi MCP

Remote Model Context Protocol (MCP) server for **Chumi**, a global job platform.

Connect Claude, ChatGPT, Codex, Cursor, VS Code, Windsurf, Cline, OpenCode, DeepSeek Harness and any MCP client that supports remote HTTP servers and OAuth.

## Endpoint

```
https://mcp.chumi.work/mcp
```

- Transport: Streamable HTTP (POST)
- Auth: OAuth 2.1 with CIMD preferred and DCR fallback
- Protocol: MCP 2026-07-28; 2025-era clients are supported statelessly

## Discovery

- Protected resource metadata: https://mcp.chumi.work/.well-known/oauth-protected-resource/mcp
- Authorization server metadata: https://chumi.work/.well-known/oauth-authorization-server/api/auth
- JWKS: https://chumi.work/api/auth/jwks

## Quick connect

### Claude and ChatGPT

1. Open connectors or custom app settings.
2. Add a remote MCP server: `https://mcp.chumi.work/mcp`
3. Sign in to Chumi and approve the requested scopes.
4. Ask the assistant to search Chumi jobs.

### Cursor

Add to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "chumi": {
      "url": "https://mcp.chumi.work/mcp"
    }
  }
}
```

### VS Code

Add to `.vscode/mcp.json`:

```json
{
  "servers": {
    "chumi": {
      "type": "http",
      "url": "https://mcp.chumi.work/mcp"
    }
  }
}
```

### Windsurf

Add to `mcp_config.json`:

```json
{
  "mcpServers": {
    "chumi": {
      "serverUrl": "https://mcp.chumi.work/mcp"
    }
  }
}
```

### Cline

Use the remote server URL `https://mcp.chumi.work/mcp`, or follow [llms-install.md](llms-install.md).

### OpenCode

Add to `~/.config/opencode/opencode.jsonc`:

```json
{
  "mcp": {
    "servers": {
      "chumi": {
        "type": "remote",
        "url": "https://mcp.chumi.work/mcp",
        "oauth": {
          "scope": "openid profile email offline_access chumi:read chumi:write chumi:apply"
        }
      }
    }
  }
}
```

Set `oauth.scope` before authorizing. Without it, clients request the read-only defaults and write tools return `insufficient_scope`.

### DeepSeek Harness (dsh)

DeepSeek Chat at `chat.deepseek.com` and the DeepSeek mobile apps do not support custom MCP servers. DeepSeek Harness (dsh), DeepSeek's open-source agent harness, has a built-in MCP client and supports Streamable HTTP with OAuth. Verified with dsh 0.4.0-rc.2.

**Recommended: install the Chumi plugin**

```bash
dsh plugin --profile web add chumi-mcp-dsh
```

If `dsh plugin` reports that pnpm is missing, run `npm install -g pnpm` and retry.

Restart DeepSeek Harness, open **Plugins**, select **Chumi MCP**, click **Connect**, and finish the Chumi sign-in and consent in the browser. Chumi tools appear as `mcp__chumi__<tool>`, for example `mcp__chumi__search_jobs`. The plugin registers the hosted server and Chumi scopes without enabling experimental features.

If you have no model configured for DeepSeek Harness yet, add a DeepSeek API key, a DeepSeek account with balance, or an OpenRouter API key under **Settings > Models** before starting a conversation.

**Manual setup without the plugin**

1. Start the Web or Desktop app: `npx -y @deepseek-ai/dsh@0.4.0-rc.2 web`
2. Open **Plugins**, switch on **Connectors** under **Experimental plugins**, then open **Connectors** and choose **Add MCP server**.
3. Enter:
   - Name: `chumi`
   - URL: `https://mcp.chumi.work/mcp`
   - Authentication: OAuth
   - Scope: `openid profile email offline_access chumi:read chumi:write chumi:apply chumi:employer chumi:billing chumi:ai`
4. Save, open the Chumi server page, choose **Connect**, and finish the Chumi sign-in and consent in the browser.
5. Tools appear as `mcp__chumi__<tool>`, for example `mcp__chumi__search_jobs`.

Manual profile row (`$DSH_HOME/profiles/web/cordis.patch.yml`):

```yaml
- insert:
    - id: mcp-server-chumi
      name: '@deepseek-ai/dsh-mcp-manager/server'
      config:
        serverName: chumi
        transport: streamable-http
        url: https://mcp.chumi.work/mcp
        oauth:
          credentialKey: mcp-client/chumi
          scope: openid profile email offline_access chumi:read chumi:write chumi:apply chumi:employer chumi:billing chumi:ai
```

OAuth authorization requires the Web or Desktop app; the SDK and headless profiles do not open a browser for authorization.

## Scopes

| Scope | Grants |
|---|---|
| `chumi:read` | Search jobs, read own profile, resume, documents, applications, saved jobs and employer listings |
| `chumi:write` | Update profile and resume, accept terms, save jobs, manage Digital CVs, update employer listings |
| `chumi:apply` | Submit a job application |
| `chumi:employer` | Employer company, listing and applicant tools |
| `chumi:billing` | Read billing status and create checkout links (never charges) |
| `chumi:ai` | Generate Chumi AI resume content |
| `openid profile email offline_access` | Sign-in and refresh |

The first 401 asks only for `chumi:read` plus sign-in scopes. Write, apply, employer, billing and AI tools issue a step-up scope challenge when needed.

## Tools

### Jobs
- `search_jobs` - filtered live job search with opaque `nextCursor`
- `get_job` - full job detail (never includes `apply_url`)
- `get_job_options` - categories, countries, job types, work styles, experience levels

### Candidate account, profile, resume and documents
- `get_my_account`, `accept_terms`
- `get_my_profile`, `update_profile_section`
- `get_my_resume`, `update_resume_section`, `generate_resume_content`, `get_my_ats_readiness`
- `list_my_documents`
- `list_my_digital_cvs`, `get_my_digital_cv`, `create_my_digital_cv`, `update_my_digital_cv`, `update_my_digital_cv_theme`, `refresh_my_digital_cv`, `publish_my_digital_cv`, `unpublish_my_digital_cv`

### Applications, saved jobs and alerts
- `list_my_applications`, `get_my_application_status`, `prepare_application`, `apply_to_job`
- `list_my_saved_jobs`, `save_job`, `unsave_job`
- `list_my_notifications`, `mark_notification_read`, `mark_all_notifications_read`

### Billing
- `get_my_billing`, `create_cv_bundle_checkout`, `create_cv_premium_checkout`

### Employer
- `get_my_company`, `update_my_company_section`
- `list_my_jobs`, `get_my_job`, `get_my_job_for_repost`, `get_my_free_slot`
- `create_job`, `update_my_job`, `archive_my_job`
- `get_my_ats_connections`, `list_my_applicants`, `update_applicant_status`

## Resources and prompts

- Resources: `chumi://job-categories`, `chumi://countries`, `chumi://tool-guide`
- Prompts: `find-jobs-for-me`, `review-my-resume`, `apply-with-confirmation`

## Safety

- Apply, create job, archive, publish, refresh and checkout actions require `confirm: true` and explicit user approval.
- Billing tools only create checkout links. The user must open the link and pay on Chumi.
- `apply_url` is never exposed.
- Employer applicant tools never return CV files, cover letters, email addresses or phone numbers.
- Deleted or roleless accounts are rejected even with a valid JWT.
- Disconnect apps at https://chumi.work/settings/connected-apps.

## Documentation and links

- Full MCP documentation: [docs/MCP.md](docs/MCP.md)
- Official MCP Registry: `work.chumi/chumi`
- Public docs page: https://chumi.work/products/mcp-server
- Website: https://chumi.work
- Privacy: https://chumi.work/privacy
- Terms: https://chumi.work/terms
- Support: https://chumi.work/contact
- Connected apps: https://chumi.work/settings/connected-apps

## License

Documentation and metadata in this repository are provided for MCP client and directory integration. Chumi and its marks are owned by their respective owner.
