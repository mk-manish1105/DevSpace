import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { getProject } from '../services/projectService.js'
import { createFile, deleteFile, getFile, listFiles, updateFile } from '../services/fileService.js'
import { inviteMember, listMembers, removeMember, updateMemberRole } from '../services/memberService.js'
import { executeCode } from '../services/executionService.js'
import { createVersion, listVersions, restoreVersion } from '../services/versionService.js'
import { createComment, deleteComment, listComments } from '../services/commentService.js'
import FileExplorer from '../components/editor/FileExplorer.jsx'
import FileTabs from '../components/editor/FileTabs.jsx'
import MonacoEditor from '../components/editor/MonacoEditor.jsx'
import MemberManager from '../components/members/MemberManager.jsx'
import PresenceList from '../components/presence/PresenceList.jsx'
import OutputConsole from '../components/execution/OutputConsole.jsx'
import InputConsole from '../components/execution/InputConsole.jsx'
import VersionHistory from '../components/versions/VersionHistory.jsx'
import CommentThread from '../components/comments/CommentThread.jsx'
import { useDebouncedCallback } from '../hooks/useProject.js'
import { useWebSocket } from '../hooks/useWebSocket.js'
import { AUTOSAVE_DELAY_MS } from '../utils/constants.js'

function ProjectPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [project, setProject] = useState(null)
  const [files, setFiles] = useState([])
  const [members, setMembers] = useState([])
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')

  const [openFiles, setOpenFiles] = useState([])
  const [activeFileId, setActiveFileId] = useState(null)
  const [dirtyFileIds, setDirtyFileIds] = useState(new Set())
  const [savingFileIds, setSavingFileIds] = useState(new Set())
  const [remoteCursors, setRemoteCursors] = useState({})

  const [showOutput, setShowOutput] = useState(true)
  const [running, setRunning] = useState(false)
  const [executionResult, setExecutionResult] = useState(null)
  const [stdin, setStdin] = useState('')

  const [showVersions, setShowVersions] = useState(false)
  const [versions, setVersions] = useState([])

  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState([])

  const [filesOpen, setFilesOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 768 : true))
  const [teamOpen, setTeamOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 1024 : true))

  function flashActionError(message) {
    setActionError(message)
    setTimeout(() => setActionError(''), 4000)
  }

  const myMembership = members.find((m) => m.user_id === user?.id)
  const myRole = myMembership?.role || 'viewer'
  const isViewer = myRole === 'viewer'
  const isOwner = myRole === 'owner'

  const handleFileUpdate = useCallback((payload) => {
    setOpenFiles((prev) => prev.map((f) => (f.id === payload.file_id ? { ...f, content: payload.content } : f)))
  }, [])

  const handleCursorMove = useCallback((payload) => {
    setRemoteCursors((prev) => ({
      ...prev,
      [payload.user_id]: {
        user_id: payload.user_id,
        username: payload.username,
        color: payload.color,
        line: payload.line,
        column: payload.column,
        file_id: payload.file_id,
      },
    }))
  }, [])

  const handleUserLeave = useCallback((payload) => {
    setRemoteCursors((prev) => {
      const next = { ...prev }
      delete next[payload.user_id]
      return next
    })
  }, [])

  const { onlineUsers, sendTyping, sendCursorMove } = useWebSocket(projectId, {
    onFileUpdate: handleFileUpdate,
    onCursorMove: handleCursorMove,
    onUserLeave: handleUserLeave,
  })

  useEffect(() => {
    async function loadAll() {
      try {
        const [projectData, filesData, membersData] = await Promise.all([
          getProject(projectId),
          listFiles(projectId),
          listMembers(projectId),
        ])
      
        setProject(projectData)
        setFiles(filesData)
        setMembers(membersData)
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load project')
      }
    }
  
    loadAll()
  }, [projectId])

  async function handleSelectFile(fileId) {
    setActiveFileId(fileId)
    setShowOutput(true)
    setShowVersions(false)
    setShowComments(false)
    setExecutionResult(null)
    if (openFiles.some((f) => f.id === fileId)) return
    try {
      const fullFile = await getFile(projectId, fileId)
      setOpenFiles((prev) => [...prev, fullFile])
    } catch (err) {
      flashActionError(err.response?.data?.message || 'Failed to open file')
    }
  }

  function handleCloseFile(fileId) {
    setOpenFiles((prev) => prev.filter((f) => f.id !== fileId))
    setDirtyFileIds((prev) => {
      const next = new Set(prev)
      next.delete(fileId)
      return next
    })
    if (activeFileId === fileId) {
      const remaining = openFiles.filter((f) => f.id !== fileId)
      setActiveFileId(remaining.length > 0 ? remaining[remaining.length - 1].id : null)
    }
  }

  const persistFileContent = useCallback(
    async (fileId, content) => {
      setSavingFileIds((prev) => new Set(prev).add(fileId))
      try {
        await updateFile(projectId, fileId, { content })
        setDirtyFileIds((prev) => {
          const next = new Set(prev)
          next.delete(fileId)
          return next
        })
        setFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, content } : f)))
      } catch (err) {
        flashActionError(err.response?.data?.message || 'Failed to save file')
      } finally {
        setSavingFileIds((prev) => {
          const next = new Set(prev)
          next.delete(fileId)
          return next
        })
      }
    },
    [projectId],
  )

  const debouncedSave = useDebouncedCallback(persistFileContent, AUTOSAVE_DELAY_MS)
  const debouncedCursorBroadcast = useDebouncedCallback(sendCursorMove, 150)

  function handleEditorChange(fileId, newContent) {
    if (isViewer) {
      flashActionError("You have view-only access and can't edit this file.")
      return
    }
    setOpenFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, content: newContent } : f)))
    setDirtyFileIds((prev) => new Set(prev).add(fileId))
    sendTyping(fileId, newContent)
    debouncedSave(fileId, newContent)
  }

  function handleCursorChange(line, column) {
    if (!activeFileId) return
    debouncedCursorBroadcast(activeFileId, line, column)
  }

  async function handleCreateFile(data) {
    if (isViewer) {
      flashActionError("You have view-only access and can't create files.")
      return
    }
    try {
      await createFile(projectId, data)
      setFiles(await listFiles(projectId))
    } catch (err) {
      flashActionError(err.response?.data?.message || 'Failed to create file')
    }
  }

  async function handleDeleteFile(fileId) {
    if (isViewer) {
      flashActionError("You have view-only access and can't delete files.")
      return
    }
    try {
      await deleteFile(projectId, fileId)
      setFiles(await listFiles(projectId))
      handleCloseFile(fileId)
    } catch (err) {
      flashActionError(err.response?.data?.message || 'Failed to delete file')
    }
  }

  async function handleInvite(data) {
    try {
      await inviteMember(projectId, data)
      setMembers(await listMembers(projectId))
    } catch (err) {
      flashActionError(err.response?.data?.message || 'Failed to invite member')
    }
  }

  async function handleUpdateRole(memberId, role) {
    try {
      await updateMemberRole(projectId, memberId, role)
      setMembers(await listMembers(projectId))
    } catch (err) {
      flashActionError(err.response?.data?.message || 'Failed to update role')
    }
  }

  async function handleRemove(memberId) {
    try {
      await removeMember(projectId, memberId)
      setMembers(await listMembers(projectId))
    } catch (err) {
      flashActionError(err.response?.data?.message || 'Failed to remove member')
    }
  }

  const activeFile = openFiles.find((f) => f.id === activeFileId) || null

  async function handleRunCode() {
    if (!activeFile) return
    setShowOutput(true)
    setRunning(true)
    try {
      const result = await executeCode(projectId, activeFile.id, {
        language: activeFile.language,
        code: activeFile.content,
        stdin,
      })
      setExecutionResult(result)
    } catch (err) {
      setExecutionResult({
        stdout: '',
        stderr: err.response?.data?.message || 'Execution failed',
        exit_code: null,
        timed_out: false,
        execution_time_ms: 0,
      })
    } finally {
      setRunning(false)
    }
  }

  async function handleOpenVersions() {
    if (!activeFile) return
    setShowVersions(true)
    setShowComments(false)
    try {
      setVersions(await listVersions(projectId, activeFile.id))
    } catch (err) {
      flashActionError(err.response?.data?.message || 'Failed to load versions')
    }
  }

  async function handleSaveVersion() {
    if (!activeFile) return
    if (isViewer) {
      flashActionError("You have view-only access and can't save versions.")
      return
    }
    try {
      await createVersion(projectId, activeFile.id)
      setVersions(await listVersions(projectId, activeFile.id))
    } catch (err) {
      flashActionError(err.response?.data?.message || 'Failed to save version')
    }
  }

  async function handleRestoreVersion(versionId) {
    if (!activeFile) return
    if (isViewer) {
      flashActionError("You have view-only access and can't restore versions.")
      return
    }
    try {
      const restoredFile = await restoreVersion(projectId, activeFile.id, versionId)
      setOpenFiles((prev) => prev.map((f) => (f.id === activeFile.id ? { ...f, content: restoredFile.content } : f)))
      setFiles((prev) => prev.map((f) => (f.id === activeFile.id ? { ...f, content: restoredFile.content } : f)))
    } catch (err) {
      flashActionError(err.response?.data?.message || 'Failed to restore version')
    }
  }

  async function handleOpenComments() {
    if (!activeFile) return
    setShowComments(true)
    setShowVersions(false)
    try {
      setComments(await listComments(projectId, activeFile.id))
    } catch (err) {
      flashActionError(err.response?.data?.message || 'Failed to load comments')
    }
  }

  async function handleAddComment({ line_number, content, parent_id }) {
    if (!activeFile) return
    try {
      await createComment(projectId, { file_id: activeFile.id, line_number: line_number ?? 1, content, parent_id })
      setComments(await listComments(projectId, activeFile.id))
    } catch (err) {
      flashActionError(err.response?.data?.message || 'Failed to post comment')
    }
  }

  async function handleDeleteComment(commentId) {
    try {
      await deleteComment(projectId, commentId)
      setComments((prev) => prev.filter((c) => c.id !== commentId && c.parent_id !== commentId))
    } catch (err) {
      flashActionError(err.response?.data?.message || 'Failed to delete comment')
    }
  }

  if (error) {
    return (
      <div className="min-h-screen bg-ds-bg text-ds-text font-sans p-8">
        <p className="text-ds-red">{error}</p>
        <button onClick={() => navigate('/dashboard')} className="text-ds-red hover:underline mt-4">
          ← Back to dashboard
        </button>
      </div>
    )
  }

  const cursorsForActiveFile = Object.fromEntries(
    Object.entries(remoteCursors).filter(([, c]) => c.file_id === activeFileId),
  )
  const canExecute = activeFile && ['python', 'cpp', 'javascript', 'java'].includes(activeFile.language)

  return (
    <div className="h-screen bg-ds-bg text-ds-text font-sans flex flex-col overflow-hidden">
      <div className="flex justify-between items-center px-3 sm:px-5 py-3 border-b border-ds-border bg-ds-surface shrink-0">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-ds-muted hover:text-ds-red text-sm flex items-center gap-1 shrink-0"
          >
            ←<span className="hidden sm:inline"> Dashboard</span>
          </button>
          <span className="w-px h-4 bg-ds-border hidden sm:block" />
          <span className="font-mono font-semibold text-sm truncate">{project?.name}</span>
          {isViewer && (
            <span className="text-[10px] font-mono uppercase tracking-widest text-ds-muted border border-ds-border rounded px-1.5 py-0.5 shrink-0">
              view only
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {activeFile && savingFileIds.has(activeFile.id) && (
            <span className="text-xs text-ds-muted font-mono hidden sm:inline">saving…</span>
          )}
          {activeFile && (
            <button
              onClick={handleOpenComments}
              className="hidden sm:inline text-sm border border-ds-border text-ds-muted hover:text-ds-text hover:border-ds-red/50 rounded-lg px-3 py-1.5 transition"
            >
              Comments
            </button>
          )}
          {activeFile && (
            <button
              onClick={handleOpenVersions}
              className="hidden sm:inline text-sm border border-ds-border text-ds-muted hover:text-ds-text hover:border-ds-red/50 rounded-lg px-3 py-1.5 transition"
            >
              History
            </button>
          )}
          {canExecute && (
            <button
              onClick={handleRunCode}
              disabled={running}
              className="text-sm bg-ds-red text-white font-semibold rounded-lg px-3 sm:px-4 py-1.5 hover:brightness-110 disabled:opacity-50 transition"
            >
              {running ? '…' : '▶ Run'}
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <div className="bg-ds-red/10 border-b border-ds-red/30 text-ds-red text-sm px-4 py-2 flex justify-between items-center shrink-0">
          <span>{actionError}</span>
          <button onClick={() => setActionError('')} className="text-ds-red/70 hover:text-ds-red text-xs ml-4">
            ✕
          </button>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden relative min-h-0">
        {/* Files panel — collapses width to 0, content stays mounted */}
        <div
          className={`shrink-0 border-r border-ds-border bg-ds-surface overflow-hidden transition-all duration-200 ease-in-out ${
            filesOpen ? 'w-64' : 'w-0'
          }`}
        >
          <div className="w-64 h-full">
            <FileExplorer
              files={files}
              activeFileId={activeFileId}
              onSelectFile={handleSelectFile}
              onCreateFile={handleCreateFile}
              onDeleteFile={handleDeleteFile}
              canEdit={!isViewer}
            />
          </div>
        </div>

        {/* Files toggle handle — always visible on the seam */}
        <button
          onClick={() => setFilesOpen((v) => !v)}
          title={filesOpen ? 'Hide files' : 'Show files'}
          className="shrink-0 w-4 flex items-center justify-center bg-ds-surface hover:bg-ds-surface-2 border-r border-ds-border text-ds-muted hover:text-ds-text transition"
        >
          <span className="text-[10px]">{filesOpen ? '‹' : '›'}</span>
        </button>

        <div className="flex-1 flex flex-col overflow-hidden relative min-w-0">
          <FileTabs
            openFiles={openFiles}
            activeFileId={activeFileId}
            onSelectFile={setActiveFileId}
            onCloseFile={handleCloseFile}
            dirtyFileIds={dirtyFileIds}
          />
          <div className="flex-1 overflow-hidden flex flex-col">
            <div className="flex-1 min-h-0">
              <MonacoEditor
                file={activeFile}
                onChange={(newContent) => activeFile && handleEditorChange(activeFile.id, newContent)}
                onCursorChange={handleCursorChange}
                remoteCursors={cursorsForActiveFile}
                readOnly={isViewer}
              />
            </div>
            {showOutput && (
              <div className="flex flex-col md:flex-row shrink-0">
                <div className="flex-1">
                  <OutputConsole
                    result={executionResult}
                    running={running}
                    onRun={handleRunCode}
                    onClose={() => setShowOutput(false)}
                  />
                </div>
                <InputConsole stdin={stdin} onChange={setStdin} />
              </div>
            )}
          </div>

          {showVersions && (
            <VersionHistory
              versions={versions}
              onSave={handleSaveVersion}
              onRestore={handleRestoreVersion}
              onClose={() => setShowVersions(false)}
            />
          )}

          {showComments && (
            <CommentThread
              comments={comments}
              onAdd={handleAddComment}
              onDelete={handleDeleteComment}
              onClose={() => setShowComments(false)}
            />
          )}
        </div>

        {/* Team toggle handle */}
        <button
          onClick={() => setTeamOpen((v) => !v)}
          title={teamOpen ? 'Hide team' : 'Show team'}
          className="shrink-0 w-4 flex items-center justify-center bg-ds-surface hover:bg-ds-surface-2 border-l border-ds-border text-ds-muted hover:text-ds-text transition"
        >
          <span className="text-[10px]">{teamOpen ? '›' : '‹'}</span>
        </button>

        {/* Team panel — collapses width to 0, content stays mounted */}
        <div
          className={`shrink-0 border-l border-ds-border bg-ds-surface overflow-hidden transition-all duration-200 ease-in-out ${
            teamOpen ? 'w-72' : 'w-0'
          }`}
        >
          <div className="w-72 h-full p-4 overflow-y-auto">
            <PresenceList onlineUsers={onlineUsers} />
            <MemberManager
              members={members}
              onInvite={handleInvite}
              onUpdateRole={handleUpdateRole}
              onRemove={handleRemove}
              canManage={isOwner}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProjectPage