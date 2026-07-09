import { useState, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import type { TextMessagePartProps } from '@assistant-ui/react'
import 'highlight.js/styles/github.css'

export default function MarkdownText({ text }: TextMessagePartProps) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          pre({ className, children, ...props }) {
            return <PreWithCopy {...props}>{children}</PreWithCopy>
          },
          code({ inline, className, children, ...props }) {
            if (!inline) {
              return (
                <code className={className} {...props}>
                  {children}
                </code>
              )
            }
            return (
              <code
                style={{
                  background: '#e8f4fd',
                  color: '#1e40af',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontFamily: '"Fira Code", "Consolas", monospace',
                  fontSize: '0.9em',
                }}
                {...props}
              >
                {children}
              </code>
            )
          },
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  )
}

function PreWithCopy({ children, ...props }: React.HTMLAttributes<HTMLPreElement>) {
  const [copied, setCopied] = useState(false)
  const preRef = useRef<HTMLPreElement>(null)

  const handleCopy = async () => {
    if (!preRef.current) return
    const code = preRef.current.textContent || ''
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  return (
    <pre
      ref={preRef}
      style={{
        background: '#e5e7eb',
        padding: '12px 16px',
        borderRadius: '8px',
        overflowX: 'auto',
        margin: '8px 0',
        fontFamily: '"Fira Code", "Consolas", monospace',
        fontSize: '13px',
        lineHeight: '1.6',
        border: '1px solid var(--border)',
        position: 'relative',
      }}
      {...props}
    >
      <button
        onClick={handleCopy}
        style={{
          position: 'absolute',
          top: '8px',
          right: '8px',
          background: 'rgba(255,255,255,0.8)',
          border: '1px solid var(--border)',
          borderRadius: '4px',
          padding: '4px 8px',
          fontSize: '12px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          color: copied ? '#10b981' : '#6b7280',
          transition: 'all 0.2s',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'white'
          if (!copied) e.currentTarget.style.color = '#1f2937'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(255,255,255,0.8)'
          if (!copied) e.currentTarget.style.color = '#6b7280'
        }}
        title={copied ? 'Copied!' : 'Copy code'}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {copied ? (
            <polyline points="20 6 9 17 4 12"></polyline>
          ) : (
            <>
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </>
          )}
        </svg>
        <span style={{ fontSize: '11px', fontWeight: 500 }}>
          {copied ? 'Copied!' : 'Copy'}
        </span>
      </button>
      {children}
    </pre>
  )
}