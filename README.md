# Chumi MCP

Remote Model Context Protocol (MCP) server for **Chumi**, a global job platform, Africa-first and not Africa-only.

Connect Claude, ChatGPT, Codex, Cursor, VS Code, Windsurf, Cline, OpenCode and any MCP client that supports remote HTTP servers and OAuth.

## Endpoint

```
https://mcp.chumi.work/mcp
```

- Transport: Streamable HTTP (POST)
- Auth: OAuth 2.1 with CIMD preferred and DCR fallback
- No API key or password is pasted into clients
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
- Public docs page: https://chumi.work/products/mcp-server
- Website: https://chumi.work
- Privacy: https://chumi.work/privacy
- Terms: https://chumi.work/terms
- Support: https://chumi.work/contact
- Connected apps: https://chumi.work/settings/connected-apps

## License

Documentation and metadata in this repository are provided for MCP client and directory integration. Chumi and its marks are owned by their respective owner.
