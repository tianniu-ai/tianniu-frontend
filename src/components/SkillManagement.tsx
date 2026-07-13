import { useState, useEffect, useRef } from 'react'
import { Package, Power, Trash2, Upload, ArrowLeft, RefreshCw } from 'lucide-react'
import { fetchSkills, enableSkill, disableSkill, uninstallSkill, installSkill, type SkillVO } from '../api'
import { Button } from './ui/button'

interface SkillManagementProps {
  onBack: () => void
}

export default function SkillManagement({ onBack }: SkillManagementProps) {
  const [skills, setSkills] = useState<SkillVO[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [installing, setInstalling] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadSkills = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchSkills()
      setSkills(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load skills')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSkills()
  }, [])

  const handleEnable = async (skillId: string) => {
    try {
      await enableSkill(skillId)
      setSkills(prev => prev.map(s => s.id === skillId ? { ...s, status: 'enabled' } : s))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to enable skill')
    }
  }

  const handleDisable = async (skillId: string) => {
    try {
      await disableSkill(skillId)
      setSkills(prev => prev.map(s => s.id === skillId ? { ...s, status: 'disabled' } : s))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to disable skill')
    }
  }

  const handleUninstall = async (skillId: string) => {
    if (!confirm('Are you sure you want to uninstall this skill?')) return
    try {
      await uninstallSkill(skillId)
      setSkills(prev => prev.filter(s => s.id !== skillId))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to uninstall skill')
    }
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setError('')
    }
  }

  const handleInstall = async () => {
    if (!selectedFile) return
    setInstalling(true)
    setError('')
    try {
      await installSkill({ skill_file: selectedFile, force: false })
      setSelectedFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      await loadSkills()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to install skill')
    } finally {
      setInstalling(false)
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
            Skill Management
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, marginTop: 2 }}>
            Manage your AI skills
          </p>
        </div>
      </div>

      {/* Install section */}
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
          Install New Skill
        </h2>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ flex: 1 }}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".md"
              onChange={handleFileChange}
              style={{ display: 'none' }}
              id="skill-file-input"
            />
            <label
              htmlFor="skill-file-input"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '10px 16px',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: 8,
                cursor: 'pointer',
                color: selectedFile ? 'var(--text)' : 'var(--text-muted)',
                fontSize: 13,
                minHeight: 40,
              }}
            >
              <Upload size={16} />
              {selectedFile ? selectedFile.name : 'Select SKILL.md file'}
            </label>
          </div>
          <Button onClick={handleInstall} disabled={!selectedFile || installing} style={{ padding: '10px 20px' }}>
            <Upload size={16} style={{ marginRight: 8 }} />
            {installing ? 'Installing...' : 'Install'}
          </Button>
        </div>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 8, marginLeft: 0 }}>
          Supports SKILL.md skill definition files
        </p>
      </div>

      {/* Error message */}
      {error && (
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

      {/* Skills list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 20px 20px' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
            <RefreshCw size={24} style={{ color: 'var(--accent)', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : skills.length === 0 ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
            <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
              <Package size={48} style={{ marginBottom: 12, opacity: 0.5 }} />
              <p>No skills installed</p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {skills.map((skill) => (
              <div
                key={skill.id}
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
                      <span style={{ fontSize: 20 }}>{skill.metadata.emoji || '📦'}</span>
                      <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)', margin: 0 }}>
                        {skill.name}
                      </h3>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, marginBottom: 8 }}>
                      {skill.description}
                    </p>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {getStatusBadge(skill.status)}
                      {getTypeBadge(skill.type)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {skill.type !== 'system' && (
                      <>
                        {skill.status === 'enabled' ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDisable(skill.id)}
                            style={{ padding: '8px 16px' }}
                          >
                            <Power size={14} style={{ marginRight: 6 }} />
                            Disable
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => handleEnable(skill.id)}
                            style={{ padding: '8px 16px' }}
                          >
                            <Power size={14} style={{ marginRight: 6 }} />
                            Enable
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUninstall(skill.id)}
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