function CursorOverlay({ remoteCursors }) {
  const activeCursors = Object.values(remoteCursors)
  if (activeCursors.length === 0) return null

  return (
    <div className="absolute top-2 right-4 flex flex-col gap-1 z-10">
      {activeCursors.map((cursor) => (
        <div
          key={cursor.user_id}
          className="text-xs px-2 py-1 rounded bg-ds-surface/90 border"
          style={{ borderColor: cursor.color, color: cursor.color }}
        >
          {cursor.username} editing line {cursor.line}
        </div>
      ))}
    </div>
  )
}

export default CursorOverlay