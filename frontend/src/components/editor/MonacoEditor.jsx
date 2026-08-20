import { useRef } from 'react'
import Editor from '@monaco-editor/react'
import { MONACO_LANGUAGE_MAP } from '../../utils/constants.js'
import CursorOverlay from '../presence/CursorOverlay.jsx'

function MonacoEditor({ file, onChange, onCursorChange, remoteCursors, readOnly }) {
  const editorRef = useRef(null)

  function handleMount(editor) {
    editorRef.current = editor
    editor.onDidChangeCursorPosition((e) => {
      onCursorChange?.(e.position.lineNumber, e.position.column)
    })
  }

  if (!file) {
    return <div className="h-full flex items-center justify-center text-ds-muted">No file selected</div>
  }

  return (
    <div className="relative h-full">
      <CursorOverlay remoteCursors={remoteCursors || {}} />
      {readOnly && (
        <div className="absolute top-2 left-2 z-10 text-[10px] font-mono uppercase tracking-widest text-ds-muted bg-ds-surface/90 border border-ds-border rounded px-2 py-1">
          Read only
        </div>
      )}
      <Editor
        height="100%"
        language={MONACO_LANGUAGE_MAP[file.language] || 'plaintext'}
        value={file.content}
        theme="vs-dark"
        onChange={(value) => onChange(value ?? '')}
        onMount={handleMount}
        options={{
          readOnly: !!readOnly,
          minimap: { enabled: true },
          fontSize: 14,
          automaticLayout: true,
          wordWrap: 'on',
          scrollBeyondLastLine: false,
          tabSize: 2,
        }}
      />
    </div>
  )
}

export default MonacoEditor