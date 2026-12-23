import { useState, useEffect } from 'react'
import { Cpu, Trash2, Plus, ArrowLeft, RefreshCw, Pencil, CheckCircle2 } from 'lucide-react'
import {
  fetchModelConfigs,
  createModelConfig,
  updateModelConfig,
  deleteModelConfig,
  activateModelConfig,
  type ModelConfigVO,
  type ModelConfigRequest,
} from '../api'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import { Input } from './ui/input'

interface ModelManagementProps {
  onBack: () => void
}

interface ModelFormState {
  name: string
  base_url: string
  api_key: string
  model: string
  context_window: string
}

const emptyForm: ModelFormState = {
  name: '',
  base_url: '',
  api_key: '',
  model: '',
  context_window: '',
}

const CUSTOM_PRESET = 'custom'

interface ModelPreset {
  key: string
  label: string
  model: string
  contextWindow: number
}

// Common models with their context window as a quick reference.
// Users can still override both model name and context window manually.
const MODEL_PRESETS: ModelPreset[] = [
  { key: 'gpt-5.2', label: 'GPT-5.2', model: 'gpt-5.2', contextWindow: 400000 },
  { key: 'gpt-5.1', label: 'GPT-5.1', model: 'gpt-5.1', contextWindow: 272000 },
  { key: 'gpt-4o', label: 'GPT-4o / 4.1', model: 'gpt-4o', contextWindow: 128000 },
  { key: 'claude-4', label: 'Claude 4 (Sonnet)', model: 'claude-4-sonnet', contextWindow: 200000 },
  { key: 'claude-3.7', label: 'Claude 3.7 Sonnet', model: 'claude-3-7-sonnet', contextWindow: 200000 },
  { key: 'deepseek-v3', label: 'DeepSeek-V3', model: 'deepseek-chat', contextWindow: 64000 },
  { key: 'deepseek-r1', label: 'DeepSeek-R1', model: 'deepseek-reasoner', contextWindow: 64000 },
  { key: 'qwen-max', label: 'Qwen-Max', model: 'qwen-max', contextWindow: 32768 },
  { key: 'gemini-2.5', label: 'Gemini 2.5 Pro', model: 'gemini-2.5-pro', contextWindow: 1048576 },
]

export default function ModelManagement({ onBack }: ModelManagementProps) {
  const [configs, setConfigs] = useState<ModelConfigVO[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showDialog, setShowDialog] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<ModelFormState>(emptyForm)
  const [preset, setPreset] = useState<string>(CUSTOM_PRESET)

  const loadConfigs = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchModelConfigs()
      setConfigs(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load models')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadConfigs()
  }, [])

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm)
    setPreset(CUSTOM_PRESET)
    setError('')
    setShowDialog(true)
  }

  const openEdit = (config: ModelConfigVO) => {
    setEditingId(config.id)
    setForm({
      name: config.name,
      base_url: config.base_url,
      api_key: config.api_key,
      model: config.model,
      context_window: String(config.context_window ?? 128000),
    })
    setPreset(MODEL_PRESETS.find(p => p.model === config.model)?.key ?? CUSTOM_PRESET)
    setError('')
    setShowDialog(true)
  }

  const handleSave = async () => {
    if (!form.name.trim() || !form.base_url.trim() || !form.api_key.trim() || !form.model.trim()) {
      setError('Name, Base URL, API Key and Model are required')
      return
    }

    const contextWindowRaw = form.context_window.trim()
    let contextWindow: number | undefined
    if (contextWindowRaw !== '') {
      contextWindow = Number.parseInt(contextWindowRaw, 10)
      if (Number.isNaN(contextWindow) || contextWindow <= 0) {
        setError('Context window must be a positive number')
        return
      }
    }

    const payload: ModelConfigRequest = {
      name: form.name.trim(),
      base_url: form.base_url.trim(),
      api_key: form.api_key.trim(),
      model: form.model.trim(),
      context_window: contextWindow,
    }

    setSaving(true)
    setError('')
    try {
      if (editingId) {
        await updateModelConfig(editingId, payload)
      } else {
        await createModelConfig(payload)
      }
      setShowDialog(false)
      await loadConfigs()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save model config')
    } finally {
      setSaving(false)
    }
  }

  const handleActivate = async (id: string) => {
    try {
      await activateModelConfig(id)
      setConfigs(prev => prev.map(c => ({ ...c, is_active: c.id === id })))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to activate model')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this model config?')) return
    try {
      await deleteModelConfig(id)
      await loadConfigs()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete model config')
    }
  }

  const setField = (key: keyof ModelFormState, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  const handlePresetChange = (key: string) => {
    setPreset(key)
    const matched = MODEL_PRESETS.find(p => p.key === key)
    if (matched) {
      setForm(prev => ({
        ...prev,
        model: matched.model,
        context_window: String(matched.contextWindow),
      }))
    }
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
            Model Management
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, marginTop: 2 }}>
            Configure your LLM models and choose the active one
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
          Add New Model
        </h2>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button style={{ padding: '10px 20px' }} onClick={openCreate}>
              <Plus size={16} style={{ marginRight: 8 }} />
              Add Model
            </Button>
          </DialogTrigger>
          <DialogContent style={{ padding: 20, maxWidth: 560 }}>
            <DialogHeader>
              <DialogTitle style={{ fontSize: 16, fontWeight: 600 }}>
                {editingId ? 'Edit Model' : 'Add Model'}
              </DialogTitle>
            </DialogHeader>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 20 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>
                  Name *
                </label>
                <Input
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  placeholder="e.g. GPT-5.2"
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>
                  Base URL *
                </label>
                <Input
                  value={form.base_url}
                  onChange={(e) => setField('base_url', e.target.value)}
                  placeholder="https://api.openai.com/v1"
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>
                  API Key *
                </label>
                <Input
                  value={form.api_key}
                  onChange={(e) => setField('api_key', e.target.value)}
                  placeholder="sk-..."
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>
                  Preset (Optional)
                </label>
                <select
                  value={preset}
                  onChange={(e) => handlePresetChange(e.target.value)}
                  style={{
                    width: '100%',
                    height: 44,
                    borderRadius: 12,
                    border: '1px solid var(--border)',
                    background: 'var(--panel-bg)',
                    color: 'var(--text)',
                    fontSize: 14,
                    padding: '0 12px',
                    outline: 'none',
                  }}
                >
                  <option value={CUSTOM_PRESET}>Custom</option>
                  {MODEL_PRESETS.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.label} (~{p.contextWindow} ctx)
                    </option>
                  ))}
                </select>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '4px 0 0' }}>
                  Pick a preset to auto-fill model name and context window
                </p>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ flex: 2 }}>
                  <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>
                    Model *
                  </label>
                  <Input
                    value={form.model}
                    onChange={(e) => {
                      setField('model', e.target.value)
                      setPreset(CUSTOM_PRESET)
                    }}
                    placeholder="gpt-5.2"
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>
                    Context Window (Optional)
                  </label>
                  <Input
                    value={form.context_window}
                    onChange={(e) => setField('context_window', e.target.value)}
                    placeholder="Empty = 128000"
                  />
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
                  onClick={() => setShowDialog(false)}
                  style={{ flex: 1 }}
                >
                  Cancel
                </Button>
                <Button onClick={handleSave} disabled={saving} style={{ flex: 1 }}>
                  {saving ? 'Saving...' : 'Save'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Error message */}
      {error && !showDialog && (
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

      {/* Configs list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 20px 20px' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
            <RefreshCw size={24} style={{ color: 'var(--accent)', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : configs.length === 0 ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
            <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
              <Cpu size={48} style={{ marginBottom: 12, opacity: 0.5 }} />
              <p>No models configured</p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {configs.map((config) => (
              <div
                key={config.id}
                style={{
                  padding: 16,
                  background: 'var(--panel-bg)',
                  borderRadius: 12,
                  border: config.is_active
                    ? '1px solid rgba(124,58,237,0.5)'
                    : '1px solid var(--border)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <Cpu size={18} style={{ color: 'var(--accent)' }} />
                      <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)', margin: 0 }}>
                        {config.name}
                      </h3>
                      {config.is_active && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '4px 10px',
                            borderRadius: 12,
                            fontSize: 11,
                            fontWeight: 500,
                            backgroundColor: 'rgba(34,197,94,0.15)',
                            color: '#22c55e',
                          }}
                        >
                          <CheckCircle2 size={12} />
                          Active
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, marginBottom: 2 }}>
                      Model: {config.model}
                    </p>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      Base URL: {config.base_url}
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>
                      Context window: {config.context_window}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    {!config.is_active && (
                      <Button
                        size="sm"
                        onClick={() => handleActivate(config.id)}
                        style={{ padding: '8px 16px' }}
                      >
                        <CheckCircle2 size={14} style={{ marginRight: 6 }} />
                        Use
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(config)}
                      style={{ padding: '8px 12px' }}
                    >
                      <Pencil size={14} />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(config.id)}
                      style={{ color: '#ef4444', borderColor: 'rgba(239,68,68,0.3)', padding: '8px 12px' }}
                    >
                      <Trash2 size={14} />
                    </Button>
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