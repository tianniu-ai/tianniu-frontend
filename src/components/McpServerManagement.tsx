import { useState, useEffect } from 'react'
import { Server, Power, Trash2, Plus, ArrowLeft, RefreshCw } from 'lucide-react'
import { fetchMcpServers, enableMcpServer, disableMcpServer, uninstallMcpServer, installMcpServer, type McpServerVO, type InstallMcpServerRequest } from '../api'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'

interface McpServerManagementProps {
  onBack: () => void
}

export default function McpServerManagement({ onBack }: McpServerManagementProps) {
  const [servers, setServers] = useState<McpServerVO[]>([])
  const [loading, setLoading] = useState(false)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  const [newServerJson, setNewServerJson] = useState('')

  const loadServers = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchMcpServers()
      setServers(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load MCP servers')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadServers()
  }, [])

  const handleEnable = async (serverId: string) => {
    try {
      await enableMcpServer(serverId)
      setServers(prev => prev.map(s => s.id === serverId ? { ...s, status: 'enabled' } : s))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to enable server')
    }
  }

  const handleDisable = async (serverId: string) => {
    try {
      await disableMcpServer(serverId)
      setServers(prev => prev.map(s => s.id === serverId ? { ...s, status: 'disabled' } : s))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to disable server')
    }
  }

  const handleUninstall = async (serverId: string) => {
    if (!confirm('Are you sure you want to uninstall this MCP server?')) return
    try {
      await uninstallMcpServer(serverId)
      setServers(prev => prev.filter(s => s.id !== serverId))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to uninstall server')
    }
  }

  const handleCreate = async () => {
    if (!newServerJson.trim()) {
      setError('Server configuration is required')
      return
    }
    let parsedConfig
    try {
      parsedConfig = JSON.parse(newServerJson)
    } catch (e) {
      setError('Invalid JSON format: ' + (e as Error).message)
      return
    }

    const installRequests: any[] = []
    
    if (parsedConfig.name !== undefined) {
      installRequests.push(parsedConfig)
    } else if (typeof parsedConfig === 'object' && parsedConfig !== null) {
      for (const [name, config] of Object.entries(parsedConfig)) {
        installRequests.push({
          name,
          ...config
        })
      }
    } else {
      setError('Invalid format: expected object with name or key-value pairs')
      return
    }

    if (installRequests.length === 0) {
      setError('No servers found in configuration')
      return
    }

    console.log('Install requests:', JSON.stringify(installRequests, null, 2))
    
    setCreating(true)
    setError('')
    try {
      for (const req of installRequests) {
        console.log('Installing:', req.name)
        await installMcpServer(req)
      }
      setShowCreateDialog(false)
      setNewServerJson('')
      await loadServers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to install server')
      console.error('Install error:', err)
    } finally {
      setCreating(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const isEnabled = status === 'enabled'
    return (
      <span
        style={{
          padding: '4px 10px',
          borderRadius: 12,
          fontSize: 11,
          fontWeight: 500,
          backgroundColor: isEnabled ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
          color: isEnabled ? '#22c55e' : '#ef4444',
        }}
      >
        {isEnabled ? 'Enabled' : 'Disabled'}
      </span>
    )
  }

  const getTypeBadge = (type: string) => {
    const isSystem = type === 'system'
    return (
      <span
        style={{
          padding: '4px 10px',
          borderRadius: 12,
          fontSize: 11,
          fontWeight: 500,
          backgroundColor: isSystem ? 'rgba(59,130,246,0.15)' : 'rgba(168,85,247,0.15)',
          color: isSystem ? '#3b82f6' : '#a855f7',
        }}
      >
        {isSystem ? 'System' : 'User'}
      </span>
    )
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      {/* Header */}
      <div
        style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <button
          onClick={onBack}
          style={{
            padding: 8,
            background: 'transparent',
            border: 'none',
            borderRadius: 6,
            cursor: 'pointer',
            color: 'var(--text)',
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--panel-bg)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text)', margin: 0 }}>
            MCP Server Management
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, marginTop: 2 }}>
            Manage your MCP servers
          </p>
        </div>
      </div>

      {/* Create section */}
      <div
        style={{
          margin: 20,
          padding: 20,
          background: 'var(--panel-bg)',
          borderRadius: 12,
          border: '1px solid var(--border)',
        }}
      >
        <h2 style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)', margin: 0, marginBottom: 12 }}>
          Install New MCP Server
        </h2>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button style={{ padding: '10px 20px' }}>
              <Plus size={16} style={{ marginRight: 8 }} />
              Install Server
            </Button>
          </DialogTrigger>
          <DialogContent style={{ padding: 20, maxWidth: 700 }}>
            <DialogHeader>
              <DialogTitle style={{ fontSize: 16, fontWeight: 600 }}>Install MCP Server</DialogTitle>
            </DialogHeader>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 20 }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>
                    Server Configuration (JSON) *
                  </label>
                  <Textarea
                    value={newServerJson}
                    onChange={(e) => setNewServerJson(e.target.value)}
                    style={{ padding: '10px 12px', minHeight: 300, fontFamily: 'monospace, monospace', fontSize: 12 }}
                  />
                </div>
                <div style={{ width: 320 }}>
                  <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>
                    Examples
                  </label>
                  <div
                    style={{
                      background: 'var(--bg)',
                      border: '1px solid var(--border)',
                      borderRadius: 8,
                      padding: 12,
                      maxHeight: 400,
                      overflowY: 'auto',
                      fontFamily: 'monospace, monospace',
                      fontSize: 11,
                      color: 'var(--text-muted)',
                    }}
                  >
                    <div style={{ marginBottom: 12 }}>
                      <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
{JSON.stringify({
  filesystem: {
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-filesystem", "${workspaceFolder}"]
  }
}, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              {error && (
                <div
                  style={{
                    padding: 10,
                    background: 'rgba(239,68,68,0.1)',
                    borderRadius: 8,
                    color: '#ef4444',
                    fontSize: 13,
                  }}
                >
                  {error}
                </div>
              )}
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowCreateDialog(false)
                    setError('')
                  }}
                  style={{ flex: 1 }}
                >
                  Cancel
                </Button>
                <Button onClick={handleCreate} disabled={creating} style={{ flex: 1 }}>
                  {creating ? 'Installing...' : 'Install'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Error message */}
      {error && !showCreateDialog && (
        <div
          style={{
            margin: '0 20px',
            padding: 12,
            background: 'rgba(239,68,68,0.1)',
            borderRadius: 8,
            color: '#ef4444',
            fontSize: 13,
          }}
        >
          {error}
        </div>
      )}

      {/* Servers list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 20px 20px' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
            <RefreshCw size={24} style={{ color: 'var(--accent)', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : servers.length === 0 ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
            <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
              <Server size={48} style={{ marginBottom: 12, opacity: 0.5 }} />
              <p>No MCP servers installed</p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {servers.map((server) => (
              <div
                key={server.id}
                style={{
                  padding: 16,
                  background: 'var(--panel-bg)',
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 20 }}>🖥️</span>
                      <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)', margin: 0 }}>
                        {server.name}
                      </h3>
                    </div>
                    {server.command && (
                      <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, marginBottom: 4 }}>
                        Command: {server.command}
                      </p>
                    )}
                    {server.url && (
                      <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, marginBottom: 8 }}>
                        URL: {server.url}
                      </p>
                    )}
                    <div style={{ display: 'flex', gap: 8 }}>
                      {getStatusBadge(server.status)}
                      {getTypeBadge(server.type)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {server.type !== 'system' && (
                      <>
                        {server.status === 'enabled' ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDisable(server.id)}
                            style={{ padding: '8px 16px' }}
                          >
                            <Power size={14} style={{ marginRight: 6 }} />
                            Disable
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => handleEnable(server.id)}
                            style={{ padding: '8px 16px' }}
                          >
                            <Power size={14} style={{ marginRight: 6 }} />
                            Enable
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUninstall(server.id)}
                          style={{ color: '#ef4444', borderColor: 'rgba(239,68,68,0.3)', padding: '8px 12px' }}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}