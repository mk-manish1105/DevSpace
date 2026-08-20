import { useState } from 'react'

const LANGUAGES = ['plaintext', 'python', 'cpp', 'javascript', 'java']

function FileExplorer({ files, activeFileId, onSelectFile, onCreateFile, onDeleteFile, canEdit = true }) {
  const [fileName, setFileName] = useState('')
  const [language, setLanguage] = useState('plaintext')

  function handleCreate(e) {
    e.preventDefault()
    if (!fileName.trim()) return
    onCreateFile({ file_name: fileName, language, content: '' })
    setFileName('')
  }

  return (
    <div className="h-full flex flex-col">
      {canEdit ? (
        <form onSubmit={handleCreate} className="p-3 flex flex-col gap-2 border-b border-ds-border">
          <input
            type="text"
            placeholder="New file name"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            className="bg-ds-surface-2 border border-ds-border rounded-lg px-2.5 py-1.5 text-sm outline-none focus:border-ds-red transition"
          />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-ds-surface-2 border border-ds-border rounded-lg px-2.5 py-1.5 text-sm outline-none focus:border-ds-red transition"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="bg-white text-ds-bg font-semibold rounded-lg px-2.5 py-1.5 text-sm hover:bg-ds-red hover:text-white transition"
          >
            + Add file
          </button>
        </form>
      ) : (
        <div className="px-3 py-2 border-b border-ds-border text-xs text-ds-muted">View-only access</div>
      )}

      <div className="flex-1 overflow-y-auto py-1">
        {files.length === 0 && <p className="text-ds-muted text-xs px-3 py-2">No files yet.</p>}
        {files.map((file) => (
          <div
            key={file.id}
            className={`flex justify-between items-center px-3 py-2 cursor-pointer text-sm border-l-2 ${
              file.id === activeFileId
                ? 'bg-ds-surface-2 border-ds-red text-ds-text'
                : 'border-transparent text-ds-muted hover:bg-ds-surface-2/60 hover:text-ds-text'
            }`}
          >
            <span onClick={() => onSelectFile(file.id)} className="truncate flex-1 font-mono">
              {file.file_name}
            </span>
            {canEdit && (
              <button
                onClick={() => onDeleteFile(file.id)}
                className="text-ds-muted hover:text-ds-red ml-2 text-xs transition"
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default FileExplorer