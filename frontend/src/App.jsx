import { useState } from 'react'

function App() {
  const [count, setCount] = useState(0)

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 text-zinc-100 p-6">
      <div className="max-w-md w-full rounded-2xl border border-zinc-800 bg-zinc-900/70 p-8 text-center shadow-xl">
        <h1 className="text-3xl font-semibold tracking-tight">Singularity</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Vite + React + Tailwind CSS is ready.
        </p>
        <button
          type="button"
          onClick={() => setCount((count) => count + 1)}
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 cursor-pointer"
        >
          Count is {count}
        </button>
      </div>
    </main>
  )
}

export default App
