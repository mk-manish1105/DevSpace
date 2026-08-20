import { useState } from 'react'
import { lookupUserByUsername } from '../../services/memberService.js'

function MemberManager({ members, onInvite, onUpdateRole, onRemove, canManage = false }) {
  const [username, setUsername] = useState('')
  const [role, setRole] = useState('viewer')
  const [error, setError] = useState('')

  async function handleInvite(e) {
    e.preventDefault()
    setError('')
    if (!username.trim()) return
    try {
      const user = await lookupUserByUsername(username.trim())
      await onInvite({ user_id: user.id, role })
      setUsername('')
    } catch (err) {
      setError(err.response?.data?.message || 'User not found')
    }
  }

  return (
    <div className="bg-ds-surface-2 border border-ds-border rounded-lg p-3">
      <h3 className="font-mono text-xs text-ds-muted tracking-widest uppercase mb-3">Members</h3>

      {canManage && (
        <form onSubmit={handleInvite} className="flex flex-col gap-2 mb-4">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="bg-ds-bg border border-ds-border rounded-lg px-2.5 py-1.5 text-sm outline-none focus:border-ds-red transition"
          />
          {error && <p className="text-ds-red text-xs">{error}</p>}
          <div className="flex gap-2">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="bg-ds-bg border border-ds-border rounded-lg px-2 py-1.5 text-sm outline-none focus:border-ds-red transition flex-1"
            >
              <option value="viewer">Viewer</option>
              <option value="editor">Editor</option>
            </select>
            <button
              type="submit"
              className="bg-white text-ds-bg font-semibold rounded-lg px-3 py-1.5 text-sm hover:bg-ds-red hover:text-white transition"
            >
              Invite
            </button>
          </div>
        </form>
      )}

      <ul className="flex flex-col gap-2">
        {members.map((member) => (
          <li key={member.id} className="flex justify-between items-center text-sm gap-2">
            <span className="text-ds-muted truncate font-mono text-xs">{member.user_id}</span>
            <div className="flex items-center gap-2 shrink-0">
              {member.role === 'owner' ? (
                <span className="text-ds-red text-xs font-medium">Owner</span>
              ) : canManage ? (
                <>
                  <select
                    value={member.role}
                    onChange={(e) => onUpdateRole(member.id, e.target.value)}
                    className="bg-ds-bg border border-ds-border rounded-lg px-1.5 py-1 text-xs outline-none"
                  >
                    <option value="viewer">Viewer</option>
                    <option value="editor">Editor</option>
                  </select>
                  <button onClick={() => onRemove(member.id)} className="text-ds-red hover:text-ds-red/70 text-xs">
                    Remove
                  </button>
                </>
              ) : (
                <span className="text-ds-muted text-xs capitalize">{member.role}</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default MemberManager