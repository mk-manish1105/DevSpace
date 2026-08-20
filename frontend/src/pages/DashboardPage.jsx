import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { createProject, listProjects } from '../services/projectService.js'

function DashboardPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)

  async function loadProjects() {
    setLoading(true)
    try {
      setProjects(await listProjects())
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load projects')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProjects()
  }, [])

  async function handleCreate(e) {
    e.preventDefault()
    setError('')
    setCreating(true)
    try {
      await createProject({ name, description })
      setName('')
      setDescription('')
      await loadProjects()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="min-h-screen bg-ds-bg text-ds-text font-sans">
      <div className="border-b border-ds-border">
        <div className="max-w-6xl mx-auto flex justify-between items-center px-6 py-5">
          <div>
            <span className="font-mono font-bold text-lg tracking-tight">
              dev<span className="text-ds-red">space</span>
            </span>
            <p className="text-sm text-ds-muted mt-0.5">
              Welcome back, <span className="text-ds-text font-medium">{user?.username}</span>
            </p>
          </div>
          <button
            onClick={logout}
            className="text-sm border border-ds-border text-ds-muted hover:text-ds-red hover:border-ds-red/50 rounded-lg px-4 py-2 transition"
          >
            Log out
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-10">
        <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-3 mb-10">
          <input
            type="text"
            placeholder="Project name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="bg-ds-surface border border-ds-border rounded-lg px-4 py-2.5 text-sm flex-1 outline-none focus:border-ds-red transition"
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="bg-ds-surface border border-ds-border rounded-lg px-4 py-2.5 text-sm flex-1 outline-none focus:border-ds-red transition"
          />
          <button
            type="submit"
            disabled={creating}
            className="bg-white text-ds-bg font-semibold rounded-lg px-6 py-2.5 text-sm hover:bg-ds-red hover:text-white disabled:opacity-50 transition whitespace-nowrap"
          >
            {creating ? 'Creating…' : '+ New project'}
          </button>
        </form>

        {error && (
          <p className="text-ds-red text-sm bg-ds-red/10 border border-ds-red/30 rounded-lg px-3 py-2 mb-6">{error}</p>
        )}

        <p className="font-mono text-xs text-ds-muted tracking-widest uppercase mb-4">
          {loading ? 'Loading' : `${projects.length} project${projects.length === 1 ? '' : 's'}`}
        </p>

        {loading ? (
          <p className="text-ds-muted text-sm">Loading projects…</p>
        ) : projects.length === 0 ? (
          <div className="border border-dashed border-ds-border rounded-xl p-12 text-center">
            <p className="text-ds-muted">No projects yet — create your first one above.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => (
              <button
                key={project.id}
                onClick={() => navigate(`/projects/${project.id}`)}
                className="text-left bg-ds-surface border border-ds-border rounded-xl p-5 hover:border-ds-red/60 hover:-translate-y-0.5 transition group"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-2 h-2 rounded-full bg-ds-red" />
                  <span className="font-mono text-xs text-ds-muted">project</span>
                </div>
                <h2 className="font-semibold text-lg mb-1 group-hover:text-ds-red transition">{project.name}</h2>
                <p className="text-ds-muted text-sm line-clamp-2">{project.description || 'No description'}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default DashboardPage