import { useCallback, useRef, useState } from 'react'
import { api } from '../lib/api'

type Msg = { role: 'user' | 'bot'; text: string }

export function EliteFloatingChat() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: 'bot',
      text: "Welcome to Elite BOT! ✨ I'm **Elite**, your personal AI concierge. How can I make your stay extraordinary?"
    }
  ])
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement | null>(null)

  const send = useCallback(async () => {
    const t = input.trim()
    if (!t || loading) return
    setInput('')
    setMsgs((m) => [...m, { role: 'user', text: t }])
    setLoading(true)
    try {
      const r = await api.chat(t)
      setMsgs((m) => [...m, { role: 'bot', text: r.response }])
    } catch {
      setMsgs((m) => [...m, { role: 'bot', text: "I'm having trouble right now. Please try again!" }])
    } finally {
      setLoading(false)
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
    }
  }, [input, loading])

  const quick = useCallback(
    async (m: string) => {
      if (loading) return
      setMsgs((x) => [...x, { role: 'user', text: m }])
      setLoading(true)
      try {
        const r = await api.chat(m)
        setMsgs((x) => [...x, { role: 'bot', text: r.response }])
      } catch {
        setMsgs((x) => [...x, { role: 'bot', text: "I'm having trouble right now. Please try again!" }])
      } finally {
        setLoading(false)
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
      }
    },
    [loading]
  )

  return (
    <div className="floating-elite">
      <div
        className="elite-chat-window"
        style={{ display: open ? 'flex' : 'none', flexDirection: 'column' }}
      >
        <div className="p-4 flex items-center gap-3 flex-shrink-0" style={{ background: 'linear-gradient(135deg,#1e1e1e,#2C2C2C)' }}>
          <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center flex-shrink-0">
            <i className="fas fa-robot text-white text-sm" />
          </div>
          <div className="flex-1">
            <p className="text-white font-semibold text-sm">Elite AI Assistant</p>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <p className="text-xs" style={{ color: 'rgba(255,255,255,.5)' }}>
                Online · Always here
              </p>
            </div>
          </div>
          <button type="button" onClick={() => setOpen(false)} className="text-white/50 hover:text-white text-lg leading-none">
            &times;
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3" id="eliteChatMessages">
          {msgs.map((m, i) => (
            <div key={i} className={`flex gap-2 animate-fade-in ${m.role === 'user' ? 'justify-end' : ''}`}>
              {m.role === 'bot' ? (
                <div className="w-8 h-8 rounded-full gold-gradient flex-shrink-0 flex items-center justify-center">
                  <i className="fas fa-robot text-white" style={{ fontSize: 10 }} />
                </div>
              ) : null}
              <div className={m.role === 'bot' ? 'chat-bubble-bot' : 'chat-bubble-user'} dangerouslySetInnerHTML={{ __html: formatBold(m.text) }} />
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div className="p-3 border-t flex-shrink-0" style={{ borderColor: 'rgba(201,169,110,.2)' }}>
          <div className="flex gap-1 mb-2 flex-wrap">
            <button type="button" className="eliteChip" onClick={() => quick('Tell me about rooms')}>
              🛏 Rooms
            </button>
            <button type="button" className="eliteChip" onClick={() => quick('What amenities do you have')}>
              🏊 Amenities
            </button>
            <button type="button" className="eliteChip" onClick={() => quick('How do I check in')}>
              🔑 Check-in
            </button>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void send()}
              placeholder="Ask Elite anything…"
              className="flex-1 text-sm p-2 rounded-xl border outline-none"
              style={{ borderColor: 'rgba(201,169,110,.3)' }}
            />
            <button type="button" onClick={() => void send()} className="gold-btn px-3 py-2 text-sm" disabled={loading}>
              <i className="fas fa-paper-plane" />
            </button>
          </div>
        </div>
      </div>

      <button type="button" onClick={() => setOpen((o) => !o)} className="elite-chat-btn" title="Chat with Elite AI">
        <i className="fas fa-robot" />
      </button>
    </div>
  )
}

function formatBold(text: string) {
  return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br />')
}
