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
            return (
              <pre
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
                }}
                {...props}
              >
                {children}
              </pre>
            )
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