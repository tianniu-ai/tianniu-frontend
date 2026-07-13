import { useState, useCallback, useEffect } from 'react'
import AssistantThread from './components/assistant-ui/thread'
import AssistantThreadList from './components/assistant-ui/thread-list'
import { BabyAgentRuntimeProvider } from './components/assistant-ui/runtime-provider'
import AuthModal from './components/AuthModal'
import SkillManagement from './components/SkillManagement'
import McpServerManagement from './components/McpServerManagement'
import { isLoggedIn } from './api'

type Page = 'chat' | 'skills' | 'mcp-servers'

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

    const handleLoginSuccess = useCallback(() => {
        window.location.reload()
    }, [])

    const handleNavigateToSkills = useCallback(() => {
        setCurrentPage('skills')
    }, [])

    const handleNavigateToMcpServers = useCallback(() => {
        setCurrentPage('mcp-servers')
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
                />
                {currentPage === 'chat' ? (
                    <AssistantThread />
                ) : currentPage === 'skills' ? (
                    <SkillManagement onBack={handleBackToChat} />
                ) : (
                    <McpServerManagement onBack={handleBackToChat} />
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