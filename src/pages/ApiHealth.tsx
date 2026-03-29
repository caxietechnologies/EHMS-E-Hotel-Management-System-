import { useCallback, useEffect, useState } from 'react'

type JsonValue = null | boolean | number | string | JsonValue[] | { [k: string]: JsonValue }

async function fetchJson(path: string) {
  const res = await fetch(path, { headers: { accept: 'application/json' } })
  const text = await res.text()
  let json: JsonValue | undefined
  try {
    json = text ? (JSON.parse(text) as JsonValue) : undefined
  } catch {
    // ignore
  }
  return { ok: res.ok, status: res.status, text, json }
}

export default function ApiHealth() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<Awaited<ReturnType<typeof fetchJson>> | null>(null)

  const run = useCallback(async () => {
    setLoading(true)
    try {
      // This should go through the Vite proxy in dev.
      setResult(await fetchJson('/api/stats'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void run()
  }, [run])

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 16, fontWeight: 700 }}>Backend connectivity</div>
        <button onClick={() => void run()} disabled={loading}>
          {loading ? 'Checking…' : 'Re-check'}
        </button>
      </div>

      <div style={{ height: 10 }} />

      {!result ? (
        <div style={{ opacity: 0.8 }}>No result yet.</div>
      ) : (
        <>
          <div className="row">
            <span className="pill">GET /api/stats</span>
            <span className="pill">status: {result.status}</span>
            <span className="pill">ok: {String(result.ok)}</span>
          </div>
          <div style={{ height: 12 }} />
          <pre className="card" style={{ margin: 0 }}>
            {result.json ? JSON.stringify(result.json, null, 2) : result.text}
          </pre>
        </>
      )}
    </div>
  )
}

