import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'

function CommentThread({ comments, onAdd, onDelete, onClose }) {
  const { user } = useAuth()
  const [lineNumber, setLineNumber] = useState(1)
  const [content, setContent] = useState('')
  const [replyTo, setReplyTo] = useState(null)

  const topLevel = comments.filter((c) => !c.parent_id)
  const repliesFor = (commentId) => comments.filter((c) => c.parent_id === commentId)

  function handleSubmit(e) {
    e.preventDefault()
    if (!content.trim()) return
    onAdd({ line_number: replyTo ? null : Number(lineNumber), content, parent_id: replyTo })
    setContent('')
    setReplyTo(null)
  }

  return (
    <div className="absolute right-0 top-0 h-full w-80 bg-ds-surface border-l border-ds-border p-3 flex flex-col z-20">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-mono text-xs text-ds-muted tracking-widest uppercase">Comments</h3>
        <button onClick={onClose} className="text-ds-muted hover:text-ds-text text-xs">
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto flex flex-col gap-3 mb-3">
        {topLevel.length === 0 && <p className="text-ds-muted text-sm">No comments yet.</p>}
        {topLevel.map((comment) => (
          <div key={comment.id} className="bg-ds-surface-2 border border-ds-border rounded-lg p-2.5 text-sm">
            <div className="flex justify-between items-start">
              <span className="text-ds-red text-xs font-mono">Line {comment.line_number}</span>
              {comment.user_id === user?.id && (
                <button onClick={() => onDelete(comment.id)} className="text-ds-red hover:text-ds-red/70 text-xs">
                  Delete
                </button>
              )}
            </div>
            <p className="mt-1.5">{comment.content}</p>
            <button
              onClick={() => setReplyTo(comment.id)}
              className="text-ds-muted hover:text-ds-text text-xs mt-1.5"
            >
              Reply
            </button>

            {repliesFor(comment.id).map((reply) => (
              <div key={reply.id} className="ml-3 mt-2 bg-ds-bg border border-ds-border rounded-lg p-2 text-sm">
                <div className="flex justify-between items-start">
                  <span className="text-ds-muted text-xs">reply</span>
                  {reply.user_id === user?.id && (
                    <button onClick={() => onDelete(reply.id)} className="text-ds-red hover:text-ds-red/70 text-xs">
                      Delete
                    </button>
                  )}
                </div>
                <p className="mt-1">{reply.content}</p>
              </div>
            ))}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        {replyTo && (
          <div className="flex justify-between items-center text-xs text-ds-muted">
            <span>Replying to comment</span>
            <button type="button" onClick={() => setReplyTo(null)} className="text-ds-red">
              cancel
            </button>
          </div>
        )}
        {!replyTo && (
          <input
            type="number"
            min={1}
            value={lineNumber}
            onChange={(e) => setLineNumber(e.target.value)}
            placeholder="Line number"
            className="bg-ds-surface-2 border border-ds-border rounded-lg px-2.5 py-1.5 text-sm outline-none focus:border-ds-red transition"
          />
        )}
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a comment…"
          rows={2}
          className="bg-ds-surface-2 border border-ds-border rounded-lg px-2.5 py-1.5 text-sm outline-none focus:border-ds-red transition resize-none"
        />
        <button
          type="submit"
          className="bg-white text-ds-bg font-semibold rounded-lg px-3 py-1.5 text-sm hover:bg-ds-red hover:text-white transition"
        >
          Post
        </button>
      </form>
    </div>
  )
}

export default CommentThread