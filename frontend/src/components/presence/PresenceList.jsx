function PresenceList({ onlineUsers }) {
  return (
    <div className="bg-ds-surface-2 border border-ds-border rounded-lg p-3 mb-4">
      <h3 className="font-mono text-xs text-ds-muted tracking-widest uppercase mb-2">
        Online ({onlineUsers.length})
      </h3>
      <ul className="flex flex-col gap-1.5">
        {onlineUsers.length === 0 && <li className="text-ds-muted text-sm">Just you, for now.</li>}
        {onlineUsers.map((u) => (
          <li key={u.user_id} className="flex items-center gap-2 text-sm">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: u.color }} />
            {u.username}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default PresenceList