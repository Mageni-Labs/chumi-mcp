# Chumi MCP - install guide for Cline

Chumi is a global job platform, Africa-first and not Africa-only. The remote MCP server is hosted at:

```
https://mcp.chumi.work/mcp
```

## Install in Cline

1. Open Cline MCP settings and add a remote server using Streamable HTTP.
2. Server name: `chumi`
3. Server URL: `https://mcp.chumi.work/mcp`
4. Save, then complete the Chumi OAuth flow in your browser when prompted.
5. Approve the scopes you need. Start with the default read scope if you only want to search jobs.
6. Test with: "Search Chumi for remote customer support jobs."

Example MCP configuration:

```json
{
  "mcpServers": {
    "chumi": {
      "type": "http",
      "url": "https://mcp.chumi.work/mcp"
    }
  }
}
```

## Available tools

- Candidate: job search and job details, profile and resume, PDF CV documents, Digital CV, saved jobs, applications, notifications, billing status and checkout links, AI resume content.
- Employer: company profile, job listings, applicants, ATS connections and applicant status updates.

## Safety

- OAuth 2.1 with scoped access. No password or API key is pasted into the client.
- Writes that apply, publish, archive, refresh or create checkout links require explicit confirmation.
- Billing tools only create checkout links. They never charge a card.
- `apply_url` is never exposed to MCP clients.
- Employer applicant tools return metadata only and never return CV files, cover letters, email addresses or phone numbers.
- Full documentation: https://github.com/Mageni-Labs/chumi-mcp/blob/main/docs/MCP.md
