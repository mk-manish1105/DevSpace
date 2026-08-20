import { Link } from 'react-router-dom'

const FEATURES = [
  { title: 'Live multiplayer editing', desc: 'Every keystroke syncs instantly over WebSockets. See exactly where your teammates are working, in real time.' },
  { title: 'Role-based access', desc: 'Owners, Editors, and Viewers. Invite collaborators with the exact level of access a project needs.' },
  { title: 'Sandboxed code execution', desc: 'Run Python, C++, and JavaScript straight from the editor. Output streams back in seconds.' },
  { title: 'Version history', desc: 'Snapshot any file, restore any snapshot. Never lose a working version to an experiment gone wrong.' },
  { title: 'Inline code review', desc: 'Comment on any line, reply in a thread. Review code exactly where the conversation belongs.' },
  { title: 'Built for teams', desc: 'Multi-file projects, member management, and presence tracking — a real workspace, not a single-file toy.' },
]

const STEPS = [
  { cmd: 'devspace register', desc: 'Create your account in seconds — no setup required.' },
  { cmd: 'devspace new "project"', desc: 'Spin up a project and add your first files.' },
  { cmd: 'devspace invite @teammate', desc: 'Bring collaborators in as Editors or Viewers.' },
  { cmd: 'devspace run', desc: 'Write, sync, and execute code together — live.' },
]

function TerminalHero() {
  return (
    <div className="relative rounded-xl border border-ds-border bg-ds-surface shadow-2xl shadow-black/60 overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-ds-border bg-ds-surface-2">
        <span className="w-3 h-3 rounded-full bg-ds-red" />
        <span className="w-3 h-3 rounded-full bg-ds-muted" />
        <span className="w-3 h-3 rounded-full bg-ds-muted" />
        <span className="ml-3 text-xs text-ds-muted font-mono">bubble_sort.py</span>
      </div>

      <div className="relative p-6 font-mono text-sm leading-8 text-ds-text">
        <div className="text-ds-muted">def <span className="text-ds-text">bubble_sort</span>(arr):</div>
        <div className="pl-6">n = len(arr)</div>
        <div className="pl-6">
          <span className="text-ds-muted">for</span> i <span className="text-ds-muted">in</span> range(n):
        </div>
        <div className="pl-12">
          <span className="text-ds-muted">for</span> j <span className="text-ds-muted">in</span> range(0, n - i - 1):
        </div>
        <div className="pl-16 whitespace-nowrap">
          <span className="text-ds-muted">if</span> arr[j] &gt; arr[j + 1]:
        </div>
        <div className="pl-20 whitespace-nowrap text-ds-muted"># swap and continue</div>

        <div className="ds-cursor-1 absolute left-6 top-6 flex items-center gap-1">
          <span className="w-[2px] h-5 bg-ds-red ds-caret" />
          <span className="text-[10px] bg-ds-red text-white px-1.5 py-0.5 rounded font-sans font-semibold -translate-y-3">
            rahul
          </span>
        </div>
        <div className="ds-cursor-2 absolute left-24 top-6 flex items-center gap-1">
          <span className="w-[2px] h-5 bg-white ds-caret" />
          <span className="text-[10px] bg-white text-ds-bg px-1.5 py-0.5 rounded font-sans font-semibold -translate-y-3">
            priya
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 px-4 py-2 border-t border-ds-border bg-ds-surface-2 text-xs text-ds-muted font-mono">
        <span className="w-2 h-2 rounded-full bg-ds-red" />
        2 online · syncing
      </div>
    </div>
  )
}

function LandingPage() {
  return (
    <div className="min-h-screen bg-ds-bg text-ds-text font-sans">
      <nav className="max-w-6xl mx-auto flex items-center justify-between px-6 py-6">
        <span className="font-mono font-bold text-lg tracking-tight">
          dev<span className="text-ds-red">space</span>
        </span>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm text-ds-muted hover:text-ds-text px-3 py-2">
            Log in
          </Link>
          <Link
            to="/register"
            className="text-sm bg-white text-ds-bg font-semibold px-4 py-2 rounded-lg hover:bg-ds-red hover:text-white transition"
          >
            Get started
          </Link>
        </div>
      </nav>

      <header className="max-w-6xl mx-auto px-6 pt-12 pb-20 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <p className="font-mono text-xs text-ds-red mb-4 tracking-widest uppercase">Real-time coding, together</p>
          <h1 className="font-mono text-4xl md:text-5xl font-bold leading-tight mb-6">
            Code together.<br />See it happen live.
          </h1>
          <p className="text-ds-muted text-lg mb-8 max-w-md">
            DevSpace is a collaborative coding platform for pair programming, code review, and building with a team —
            all in the browser, all in real time.
          </p>
          <div className="flex items-center gap-4">
            <Link
              to="/register"
              className="bg-white text-ds-bg font-semibold px-6 py-3 rounded-lg hover:bg-ds-red hover:text-white transition"
            >
              Create free account
            </Link>
            <Link to="/login" className="text-ds-muted hover:text-ds-text text-sm">
              Already have an account?
            </Link>
          </div>
        </div>
        <TerminalHero />
      </header>

      <section className="max-w-6xl mx-auto px-6 py-20 border-t border-ds-border">
        <p className="font-mono text-xs text-ds-red mb-3 tracking-widest uppercase">Features</p>
        <h2 className="text-3xl font-bold mb-12 max-w-lg">Everything a team needs to write code in the same room — without being in the same room.</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {FEATURES.map((f) => (
            <div key={f.title} className="border border-ds-border rounded-lg p-6 bg-ds-surface hover:border-ds-red/50 transition">
              <div className="w-8 h-8 rounded-full border border-ds-red mb-4" />
              <h3 className="font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-ds-muted leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-20 border-t border-ds-border">
        <p className="font-mono text-xs text-ds-red mb-3 tracking-widest uppercase">How it works</p>
        <h2 className="text-3xl font-bold mb-12 max-w-lg">From zero to collaborating in four steps.</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {STEPS.map((step, i) => (
            <div key={step.cmd} className="flex gap-4 border border-ds-border rounded-lg p-5 bg-ds-surface">
              <span className="font-mono text-ds-muted text-sm pt-0.5">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <code className="font-mono text-ds-red text-sm">$ {step.cmd}</code>
                <p className="text-sm text-ds-muted mt-2 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-20 border-t border-ds-border text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to start building together?</h2>
        <p className="text-ds-muted mb-8">Free to use. No credit card required.</p>
        <Link
          to="/register"
          className="inline-block bg-white text-ds-bg font-semibold px-8 py-3 rounded-lg hover:bg-ds-red hover:text-white transition"
        >
          Create your account
        </Link>
      </section>

      <footer className="max-w-6xl mx-auto px-6 py-8 border-t border-ds-border flex items-center justify-between text-sm text-ds-muted">
        <span className="font-mono">devspace</span>
        <span>Built for developers, by a developer.</span>
      </footer>
    </div>
  )
}

export default LandingPage