import { apiRequest } from '../../../shared/api/client'

export type Provider = 'SLACK' | 'DISCORD' | 'MATTERMOST'
export type ConnectionStatus = 'CONNECTED' | 'ERROR' | 'DISCONNECTED'
export type Connection = {
  id: number; provider: Provider; workspaceId: string; workspaceName: string
  status: ConnectionStatus; connectedAt: string; disconnectedAt: string | null
  errorCode: string | null; errorAt: string | null
}
export const providerNames: Record<Provider, string> = { SLACK: 'Slack', DISCORD: 'Discord', MATTERMOST: 'Mattermost' }
export const providers: Provider[] = ['SLACK', 'DISCORD', 'MATTERMOST']
export const listConnections = () => apiRequest<Connection[]>('/platform-connections')
export const beginConnection = (provider: Provider) => apiRequest<{ authorizationUrl: string }>(`/platform-connections/${provider.toLowerCase()}/app/authorize`, { method: 'POST' })
export const disconnectConnection = (id: number) => apiRequest<void>(`/platform-connections/${id}`, { method: 'DELETE' })
