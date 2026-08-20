function InputConsole({ stdin, onChange }) {
  return (
    <div className="w-full md:w-72 border-t md:border-t-0 md:border-l border-ds-border bg-ds-surface flex flex-col h-32 md:h-56">
      <div className="px-3 py-1.5 border-b border-ds-border">
        <span className="font-mono text-xs text-ds-muted tracking-widest uppercase">Input (stdin)</span>
      </div>
      <textarea
        value={stdin}
        onChange={(e) => onChange(e.target.value)}
        placeholder={'Type input here, one value per line\ne.g.\n5\n1 2 3 4 5'}
        className="flex-1 bg-ds-bg text-ds-text font-mono text-xs p-3 outline-none resize-none placeholder:text-ds-muted"
      />
    </div>
  )
}

export default InputConsole