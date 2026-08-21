export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-white border border-zinc-200 rounded-2xl mb-4 shadow-sm">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-800">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <h1 className="text-lg font-semibold text-zinc-900 tracking-tight">Chatly</h1>
        </div>

        <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm p-7">
          {children}
        </div>

      </div>
    </div>
  )
}
