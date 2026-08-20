function VersionHistory({ versions, onSave, onRestore, onClose }) {
  return (
    <div className="absolute right-0 top-0 h-full w-72 bg-ds-surface border-l border-ds-border p-3 flex flex-col z-20">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-mono text-xs text-ds-muted tracking-widest uppercase">Version History</h3>
        <button onClick={onClose} className="text-ds-muted hover:text-ds-text text-xs">
          ✕
        </button>
      </div>
      <button
        onClick={onSave}
        className="bg-white text-ds-bg font-semibold rounded-lg px-3 py-1.5 text-sm hover:bg-ds-red hover:text-white transition mb-3"
      >
        + Save current as version
      </button>
      <div className="flex-1 overflow-y-auto flex flex-col gap-2">
        {versions.length === 0 && <p className="text-ds-muted text-sm">No versions saved yet.</p>}
        {versions.map((v) => (
          <div key={v.id} className="bg-ds-surface-2 border border-ds-border rounded-lg p-2.5 text-sm flex justify-between items-center">
            <div>
              <div className="font-mono font-medium">v{v.version_number}</div>
              <div className="text-ds-muted text-xs">{new Date(v.created_at).toLocaleString()}</div>
            </div>
            <button onClick={() => onRestore(v.id)} className="text-ds-red hover:underline text-xs">
              Restore
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default VersionHistory