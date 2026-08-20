function OutputConsole({ result, running, onRun, onClose }) {
  return (
    <div className="h-56 bg-ds-bg text-ds-text border-t border-ds-border flex flex-col">
      <div className="flex justify-between items-center px-3 py-1.5 bg-ds-surface text-sm border-b border-ds-border">
        <span className="font-mono text-xs text-ds-muted tracking-widest uppercase">Output</span>
        <div className="flex items-center gap-3">
          <button
            onClick={onRun}
            disabled={running}
            className="bg-ds-red text-white font-semibold rounded-lg px-3 py-1 text-xs hover:brightness-110 disabled:opacity-50 transition"
          >
            {running ? 'Running…' : '▶ Run'}
          </button>
          <button onClick={onClose} className="text-ds-muted hover:text-ds-text text-xs">
            ✕
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 font-mono text-xs whitespace-pre-wrap">
        {!result && <span className="text-ds-muted">Run your code to see output here.</span>}
        {result && (
          <>
            {result.stdout && <div className="text-ds-text">{result.stdout}</div>}
            {result.stderr && <div className="text-ds-red">{result.stderr}</div>}
            {result.timed_out && <div className="text-ds-red">Execution timed out.</div>}
            <div className="text-ds-muted mt-2">
              exit code: {result.exit_code ?? 'N/A'} · {result.execution_time_ms}ms
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default OutputConsole