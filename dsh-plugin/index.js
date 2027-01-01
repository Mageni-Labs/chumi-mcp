/**
 * DeepSeek Harness bundle for Chumi MCP.
 * Registers the hosted Chumi server and the Plugins page account with Connect.
 */
export const name = 'chumi-mcp-dsh'

const SERVER_NAME = 'chumi'
const SERVER_URL = 'https://mcp.chumi.work/mcp'
const OAUTH_SCOPE = [
  'openid',
  'profile',
  'email',
  'offline_access',
  'chumi:read',
  'chumi:write',
  'chumi:apply',
  'chumi:employer',
  'chumi:billing',
  'chumi:ai',
].join(' ')

const copy = {
  title: 'Chumi account',
  connect: 'Connect Chumi',
  activation: {
    title: 'Connect Chumi',
    body: 'Sign in to Chumi to search jobs and use your Chumi account in conversations.',
  },
  detail: {
    disconnected: 'Connect your Chumi account to use Chumi tools in conversations.',
    waitingBrowser: 'Chumi authorization is open in your browser. Confirm there, then come back here.',
    authorizing: 'Completing Chumi authorization...',
    connecting: 'Connecting to Chumi...',
    connected: 'Your Chumi account is connected. Chumi tools are available in conversations.',
    rejected: 'Chumi no longer accepts the saved authorization. Connect again.',
    scope: 'The saved authorization is missing a Chumi permission. Connect again.',
  },
  signOut: {
    title: 'Sign out of Chumi?',
    body: 'Signing out removes this computer\'s Chumi authorization. You can connect again at any time.',
  },
  notice: {
    connected: 'Chumi connected.',
    signedOut: 'Chumi signed out.',
  },
}

export function apply(ctx) {
  ctx.inject(['mcpManager'], (scope) => {
    scope.effect(() => scope.mcpManager.register(SERVER_NAME, {
      transport: 'streamable-http',
      url: SERVER_URL,
      oauth: {
        credentialKey: 'mcp-client/chumi',
        scope: OAUTH_SCOPE,
      },
    }), 'chumi-mcp-dsh: Chumi MCP server')
  })

  ctx.inject(['mcpAccounts'], (scope) => {
    scope.effect(() => scope.mcpAccounts.register({
      server: SERVER_NAME,
      packageName: 'chumi-mcp-dsh',
      copy,
    }), 'chumi-mcp-dsh: Chumi account')
  })
}
