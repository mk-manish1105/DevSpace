function FileTabs({ openFiles, activeFileId, onSelectFile, onCloseFile, dirtyFileIds }) {
  if (openFiles.length === 0) return null

  return (
    <div className="flex bg-ds-surface border-b border-ds-border overflow-x-auto">
      {openFiles.map((file) => (
        <div
          key={file.id}
          onClick={() => onSelectFile(file.id)}
          className={`flex items-center gap-2 px-4 py-2 text-sm cursor-pointer border-r border-ds-border whitespace-nowrap font-mono ${
            file.id === activeFileId ? 'bg-ds-bg text-ds-text' : 'text-ds-muted hover:bg-ds-surface-2/60'
          }`}
        >
          <span>
            {file.file_name}
            {dirtyFileIds.has(file.id) && <span className="text-ds-red ml-1">●</span>}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onCloseFile(file.id)
            }}
            className="text-ds-muted hover:text-ds-red text-xs"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  )
}

export default FileTabs