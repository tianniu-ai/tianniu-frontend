import { useState, useCallback, useEffect } from 'react'
import AssistantThread from './components/assistant-ui/thread'
import AssistantThreadList from './components/assistant-ui/thread-list'
import { BabyAgentRuntimeProvider } from './components/assistant-ui/runtime-provider'
import AuthModal from './components/AuthModal'
import SkillManagement from './components/SkillManagement'
import McpServerManagement from './components/McpServerManagement'
import ModelManagement from './components/ModelManagement'
import { isLoggedIn } from './api'

type Page = 'chat' | 'skills' | 'mcp-servers' | 'models'

export default function App() {
    return <AssistantUIApp />
}

function AssistantUIApp() {
    const [showAuthModal, setShowAuthModal] = useState(!isLoggedIn())
    const [currentPage, setCurrentPage] = useState<Page>('chat')

    useEffect(() => {
        const handleAuthRequired = () => {
            setShowAuthModal(true)
        }
        window.addEventListener('auth_required', handleAuthRequired)
        return () => window.removeEventListener('auth_required', handleAuthRequired)
    }, [])

    useEffect(() => {
        const handleModelConfigRequired = () => {
            setCurrentPage('models')
        }
        window.addEventListener('model_config_required', handleModelConfigRequired)
        return () => window.removeEventListener('model_config_required', handleModelConfigRequired)
    }, [])

    const handleLoginSuccess = useCallback(() => {
        window.location.reload()
    }, [])

    const handleNavigateToSkills = useCallback(() => {
        setCurrentPage('skills')
    }, [])

    const handleNavigateToMcpServers = useCallback(() => {
        setCurrentPage('mcp-servers')
    }, [])

    const handleNavigateToModels = useCallback(() => {
        setCurrentPage('models')
    }, [])

    const handleBackToChat = useCallback(() => {
        setCurrentPage('chat')
    }, [])

    return (
        <BabyAgentRuntimeProvider>
            <div style={{ display: 'flex', width: '100%', height: '100vh', overflow: 'hidden' }}>
                <AssistantThreadList 
                    onNavigateToSkills={handleNavigateToSkills} 
                    onNavigateToMcpServers={handleNavigateToMcpServers}
                    onNavigateToModels={handleNavigateToModels}
                />
                {currentPage === 'chat' ? (
                    <AssistantThread />
                ) : currentPage === 'skills' ? (
                    <SkillManagement onBack={handleBackToChat} />
                ) : currentPage === 'mcp-servers' ? (
                    <McpServerManagement onBack={handleBackToChat} />
                ) : (
                    <ModelManagement onBack={handleBackToChat} />
                )}
            </div>
            <AuthModal
                open={showAuthModal}
                onOpenChange={setShowAuthModal}
                onLoginSuccess={handleLoginSuccess}
            />
        </BabyAgentRuntimeProvider>
    )
}