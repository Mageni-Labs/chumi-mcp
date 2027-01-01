# Chumi MCP Server

Remote Model Context Protocol server for Chumi, a global job platform
(Africa-first, not Africa-only). One endpoint works with Claude, ChatGPT,
Claude Code, Cursor, VS Code, OpenCode, DeepSeek Harness, Windsurf, Cline and
any MCP client that supports remote HTTP servers and OAuth.

**Production endpoint:** `https://mcp.chumi.work/mcp`
**Staging endpoint:** `https://mcp-staging.chumi.work/mcp`

**Public docs page:** https://chumi.work/products/mcp-server

**Registry metadata:** this repository's `server.json` backs the official MCP
Registry entry `work.chumi/chumi` (remote Streamable HTTP). The `Mageni-Labs/chumi`
repository mirrors it; keep both `server.json` files and `MCP_SERVER_VERSION`
aligned when publishing a new registry version.

**Hub and inventory:** the `Mageni-Labs/chumi` repository keeps the master MCP
reference in `docs/MCP.md` with the full client inventory, implementation map,
tests and maintenance checklist.

No API key or token is pasted into the client. The client discovers the
authorization server, opens Chumi, and the user approves scoped access.

## Protocol support

- MCP revision **2026-07-28** (current published revision).
- 2025-era clients are served statelessly from the same tool registry.
- Streamable HTTP `POST` only. Modern 2026 clients get JSON responses; 2025-era
  clients are served stateless SSE from the same factory. No MCP session store
  is required; Upstash is used only for rate limits and disconnect markers.
- OAuth 2.1 authorization code + PKCE, RFC 9728 protected-resource metadata and
  RFC 8414 authorization-server metadata.
- Client identity: **CIMD** preferred, **DCR** available as a compatibility
  fallback for clients that do not publish a metadata document.
- Runtime: the `/mcp` hot path runs on a dedicated lean Worker. It verifies the
  bearer JWT against the public JWKS and serves reads without booting Next.js.
  Writes and the canonical tool catalog fall back to the transactional Worker.

## Discovery

| Document | URL |
|---|---|
| Protected resource metadata | `https://mcp.chumi.work/.well-known/oauth-protected-resource/mcp` |
| Authorization server metadata | `https://chumi.work/.well-known/oauth-authorization-server/api/auth` |
| JWKS | `https://chumi.work/api/auth/jwks` |

Staging uses the same paths on `mcp-staging.chumi.work`, with the authorization
server at `https://staging.chumi.work/api/auth`.

**Staging OAuth caveat:** `https://staging.chumi.work/.well-known/oauth-authorization-server/api/auth`
currently answers with a Cloudflare Access `302` for non-browser clients.
Clients that reject redirects during authorization-server discovery (such as
DeepSeek Harness) must use production, or the staging path needs an Access bypass.

The same Better Auth provider also issues tokens for the ATS Connect Partner API
resource `https://chumi.work/api/v1/partner` (`https://staging.chumi.work/api/v1/partner`
on staging). MCP tokens stay audience-bound to the MCP resource and are rejected
by the Partner API; partner tokens are rejected by the MCP server.

`POST /mcp` without a token returns `401` with a `WWW-Authenticate` challenge
whose `resource_metadata` points at the protected-resource document.

## Scopes

| Scope | Grants |
|---|---|
| `chumi:read` | Search jobs, read own profile/resume/documents/applications/saved jobs, read employer listings |
| `chumi:write` | Update profile/resume, accept terms, save jobs, manage Digital CVs, update employer listings |
| `chumi:apply` | Submit a job application |
| `chumi:employer` | Employer company, listing and applicant tools |
| `chumi:billing` | Read billing status and create checkout links (never charges) |
| `chumi:ai` | Run Chumi AI resume generation |
| `openid profile email offline_access` | Sign-in and refresh |

The first `401` advertises only `chumi:read`. Write, apply, employer, billing and
AI tools issue a step-up challenge when the token does not have the required
scope.

## Tool catalog

### Jobs
- `search_jobs` - filtered live job search with opaque `nextCursor`. `category` accepts a category name (`Technology`), URL slug (`technology`) or short slug (`it`). `country` accepts a name (`Germany`), ISO code (`DE`) or `Worldwide`.
- `get_job` - full job detail (never includes `apply_url`)
- `get_job_options` - categories, countries, job types, work styles, experience levels

### Candidate account and profile
- `get_my_account` - role, email verification, terms state, apply readiness
- `accept_terms` - record acceptance of the current Terms version
- `get_my_profile` / `update_profile_section` - personal, address, career, socials, preferences, about

### Resume
- `get_my_resume` / `update_resume_section` - PDF CV Builder data (including `language: {cvLanguage}` for CV output language)
- `generate_resume_content` - Chumi AI summary, profession, skills or cover letter (optional `language` input)
- `get_my_ats_readiness` - ATS structure and content score

### Documents and Digital CV
- `list_my_documents` - CV bundle documents usable on applications
- `list_my_digital_cvs`, `get_my_digital_cv`, `create_my_digital_cv`, `update_my_digital_cv`, `update_my_digital_cv_theme`
- `refresh_my_digital_cv`, `publish_my_digital_cv`, `unpublish_my_digital_cv` - require `confirm: true`

### Applications and saved jobs
- `list_my_applications`, `get_my_application_status`
- `prepare_application` - job, apply type, guard, documents and Digital CVs
- `apply_to_job` - requires `chumi:apply` and `confirm: true`
- `list_my_saved_jobs`, `save_job`, `unsave_job`

### Notifications
- `list_my_notifications` - paginated Alerts inbox, all or unread
- `mark_notification_read`, `mark_all_notifications_read`

### Billing
- `get_my_billing` - subscription and recent payments
- `create_cv_bundle_checkout`, `create_cv_premium_checkout` - return a Dodo link only

### Employer
- `get_my_company` / `update_my_company_section`
- `list_my_jobs`, `get_my_job`, `get_my_job_for_repost`, `get_my_free_slot`
- `create_job` - free slot publish or paid checkout link, never a charge
- `update_my_job`, `archive_my_job`
- `get_my_ats_connections` - ATS and recruitment partners with access, scopes and last use; read-only, no secrets
- `list_my_applicants` - names, status and high-level profile only; no CV file or contact details
- `update_applicant_status` - shortlisted or rejected

## Resource and prompts

Resources: `chumi://job-categories`, `chumi://countries`, `chumi://tool-guide`.

Prompts: `find-jobs-for-me`, `review-my-resume`, `apply-with-confirmation`.

## Safety rules

- Apply, create job, checkout, archive, publish and refresh actions require
  `confirm: true` and carry destructive annotations where appropriate. The
  server instructions require the assistant to show the action first.
- `apply_url` is never exposed. External-apply jobs return the Chumi job URL.
- Employer applicant tools do not return CV files, cover letters, email or phone.
- Billing tools only create checkout links. Nothing is charged by MCP.
- Passwords, login email changes and account deletion are not available as tools.
- Applications are blocked until the current Terms version is accepted. Use
  `get_my_account` to read the terms state and `accept_terms` after the user
  explicitly agrees.
- Deleted or roleless accounts are rejected even with a valid JWT.
- Tool arguments are not logged. Logs contain tool name, user id and error code.

## Connecting a client

For staging tests, replace `mcp.chumi.work` with `mcp-staging.chumi.work` in the
URLs below.

### Claude and ChatGPT
1. Open the connector or custom app settings.
2. Add a remote MCP server with `https://mcp.chumi.work/mcp`.
3. Sign in to Chumi and approve the scopes.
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

Set `oauth.scope` **before** authorizing. It is what makes OpenCode request
write/apply permissions; without it the client requests the read-only defaults
and write tools return `insufficient_scope`. After changing scopes, clear the
old token first:

```bash
opencode mcp logout chumi
opencode mcp auth chumi
```

Add `chumi:employer`, `chumi:billing` or `chumi:ai` to the same string only if
you need those tools. OAuth tokens do not gain scopes in place; any scope change
requires this one re-authorization.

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

Restart the client and approve the OAuth prompt.

### DeepSeek Harness (dsh)
DeepSeek Chat at `chat.deepseek.com` and the DeepSeek mobile apps do not support
custom MCP servers. DeepSeek Harness (dsh), DeepSeek's open-source agent
harness, has a built-in MCP client and supports Streamable HTTP with OAuth.
Verified with dsh 0.4.0-rc.2.

**Recommended: install the Chumi plugin**

```bash
dsh plugin --profile web add chumi-mcp-dsh
```

If `dsh plugin` reports that pnpm is missing, run `npm install -g pnpm` and retry.

Restart DeepSeek Harness, open **Plugins**, select **Chumi MCP**, click
**Connect**, and finish the Chumi sign-in and consent in the browser. Chumi
tools appear as `mcp__chumi__<tool>`, for example `mcp__chumi__search_jobs`.
The plugin registers the hosted server and Chumi scopes without enabling
experimental Connectors.

**Manual setup without the plugin**

1. Start the Web or Desktop app (`npx -y @deepseek-ai/dsh@0.4.0-rc.2 web`).
2. Open **Plugins**, switch on **Connectors** under **Experimental plugins**,
   then open **Connectors** and choose **Add MCP server**. Connectors is
   experimental and off by default; it is the browser surface that authorizes a
   custom OAuth server row.
3. Enter:
   - Name: `chumi`
   - URL: `https://mcp.chumi.work/mcp`
   - Authentication: OAuth
   - Scope: `openid profile email offline_access chumi:read chumi:write chumi:apply chumi:employer chumi:billing chumi:ai`
4. Save, open the Chumi server page, choose **Connect**, and finish the Chumi
   sign-in and consent in the browser.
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

Remove any manual `chumi` Connectors row before installing the plugin so the
server name does not collide. OAuth authorization requires the Web or Desktop
app; the SDK and headless profiles do not open a browser for authorization.
Changing `url`, `clientId` or `scope` makes a saved grant unusable (`binding`);
connect again.

### MCP Inspector
1. Transport: Streamable HTTP.
2. URL: `https://mcp.chumi.work/mcp`.
3. Complete the OAuth flow when prompted.
4. Run `tools/list`, then `search_jobs`.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `401` with `WWW-Authenticate` | No token or expired token | Complete OAuth, or reconnect the app |
| `403 insufficient_scope` | Token has fewer scopes than the tool needs (OpenCode requests read-only defaults unless `oauth.scope` is set) | Set `oauth.scope` (see OpenCode section), then `opencode mcp logout chumi` and `opencode mcp auth chumi`; other clients should request the scope shown in the challenge |
| `resource_metadata` fetch fails | Cloudflare challenge on `/.well-known` | Confirm the WAF Skip covers `/.well-known/oauth-*` |
| `invalid_signature` on consent | Login took longer than the 15-minute signed query | Start the connection again |
| `invalid_client` with "Failed to fetch metadata document" | The client metadata document could not be fetched or redirected | Confirm the client metadata URL is public HTTPS, then check Worker logs for the CIMD host and stage |
| Tool returns account unavailable | Account deleted or has no role | Sign in on Chumi and complete the account |
| dsh shows disconnected with reason `scope` or `binding` | Saved dsh grant lacks a tool scope, or `oauth.scope`, `clientId` or `url` changed | Update the scope in Connectors, then choose Connect again |
| Checkout link created but no charge | Expected | Open the link and pay on Chumi |

## Security notes

- Tokens are audience-bound JWTs for `https://mcp.chumi.work/mcp`; a token for the
  Product API or another resource is rejected.
- CIMD metadata fetches are HTTPS-only, port 443, no credentials or fragments,
  no redirects, 5-second timeout, DNS-over-HTTPS pre-check against RFC 6890
  special-use addresses, and Cloudflare's `global_fetch_strictly_public` egress
  guard. Workers cannot pin the connected peer address, so the residual
  DNS-rebinding window is closed by the platform egress policy rather than a
  socket-level pin.
- DCR is open because MCP clients must self-register; registration is
  rate-limited, allows the six Chumi scopes, and always requires user consent.
  The initial 401 challenge asks only for OIDC scopes plus `chumi:read`; write,
  apply, employer, billing and AI scopes require step-up consent.
- Disconnect an app at `https://chumi.work/settings/connected-apps`. This deletes
  the consent and refresh tokens and rejects the current MCP access token on its
  next request. The one-hour JWT expiry remains the fallback if Redis is
  unavailable.
- `/.well-known/*` and `/mcp` must be excluded from Cloudflare Bot Fight / WAF
  challenges so server-to-server discovery and MCP calls are not blocked.
