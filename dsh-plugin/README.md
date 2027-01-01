# Chumi MCP for DeepSeek Harness

Connect Chumi to DeepSeek Harness. Search live jobs, read job details and use
your Chumi account in conversations.

## Install

```bash
dsh plugin --profile web add chumi-mcp-dsh
```

Restart DeepSeek Harness if it is running. Open **Plugins**, select **Chumi
MCP**, click **Connect**, and finish the Chumi sign-in in the browser.

Then start a new session and ask, for example:

```text
Use Chumi to search for remote customer support jobs in Kenya.
```

The package registers the hosted Chumi server at `https://mcp.chumi.work/mcp`
with OAuth. No Chumi password or API key is pasted into DeepSeek Harness.

## Requirements

- DeepSeek Harness `0.4.0-rc.2` or another `0.4` release.
- A Chumi account. Chumi OAuth consent is completed in the browser on the
  computer running DeepSeek Harness.
- A model configured in DeepSeek Harness (DeepSeek account with balance,
  DeepSeek API key, or OpenRouter and other providers).

## Update or remove

```bash
dsh plugin --profile web add chumi-mcp-dsh@latest
dsh plugin --profile web remove chumi-mcp-dsh
```

If you previously added a manual `chumi` server in Connectors, delete that row
first so the plugin can register the Chumi server without a name collision.

## Links

- Chumi MCP documentation: https://chumi.work/products/mcp-server
- MCP client guide: https://github.com/Mageni-Labs/chumi-mcp/blob/main/docs/MCP.md
- Disconnect Chumi: https://chumi.work/settings/connected-apps
