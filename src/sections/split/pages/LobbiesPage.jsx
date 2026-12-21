import { useState, useEffect } from 'react'
import { api } from '../api'
import { formatEGP, missingPlayers, joinError } from '../utils'
import Message from '../components/Message'

export default function LobbiesPage({ user }) {
  const [lobbies, setLobbies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [message, setMessage] = useState(null)
  const [joiningId, setJoiningId] = useState(null) // اللوبي اللي بننضمله دلوقتي

  async function loadLobbies() {
    try {
      const data = await api.get('/split/lobbies')
      setLobbies(data)
      setError(false)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  // أول مرة + كل 5 ثواني (لو حد انضم من جهاز تاني)
  useEffect(() => {
    loadLobbies()
    const timer = setInterval(loadLobbies, 5000)
    return () => clearInterval(timer)
  }, [])

  async function handleJoin(lobbyId) {
    setJoiningId(lobbyId)
    try {
      // نجيب آخر نسخة من السيرفر: لو اتملى في نفس اللحظة نعرف
      const fresh = await api.get('/split/lobbies/' + lobbyId)
      const problem = joinError(fresh, user.id)
      if (problem) {
        setMessage({ type: 'error', text: problem })
      } else {
        const joined = await api.post('/split/lobbies/' + lobbyId + '/join', {})
        if (joined?.myPayment?.id) {
          setMessage({
            type: 'success',
            text:
              'انضميت لماتش ' + fresh.pitchName + ' ⚽ ادفع حصتك ' + formatEGP(joined.myPayment.amount) +
              ' من هنا: /split/pay/' + joined.myPayment.id,
          })
        } else {
          setMessage({ type: 'success', text: 'انضميت لماتش ' + fresh.pitchName + ' ⚽ ادفع ' + formatEGP(fresh.pricePerPlayer) })
        }
      }
    } catch (err) {
      setMessage({ type: 'error', text: err?.message || 'حصلت مشكلة' })
    } finally {
      setJoiningId(null)
      loadLobbies()
    }
  }

  async function copyLobbyLink(lobbyId) {
    const link = window.location.origin + '/split/lobby/' + lobbyId
    try {
      await navigator.clipboard.writeText(link)
      setMessage({ type: 'success', text: 'اتنسخ لينك اللوبي 📋 ابعته لصحابك' })
    } catch {
      setMessage({ type: 'error', text: 'ما قدرتش أنسخ، اللينك هو: ' + link })
    }
  }

  // اللوبي المليان بيختفي
  const openLobbies = lobbies.filter((l) => missingPlayers(l) > 0)

  if (loading) return <p className="card center">جاري التحميل...</p>
  if (error) return <p className="card center">⚠️ تعذر تحميل اللوبيهات، جرّب تحديث الصفحة</p>

  return (
    <section>
      <h1>👥 اللوبيهات المفتوحة</h1>
      <p className="muted">ماتشات ناقصها لاعيبة — انضم وادفع حصتك بس.</p>

      <Message message={message} />

      {openLobbies.length === 0 && <p className="card center">🏟️ مفيش لوبيهات مفتوحة دلوقتي</p>}

      <div className="grid">
        {openLobbies.map((lobby) => {
          const isMine = lobby.organizerId === user.id || lobby.organizerId === 'u1'
          const joined = lobby.players.includes(user.id) && !isMine

          // نقطة لكل مكان: مليانة لو متاخد، فاضية لو لأ
          const dots = []
          for (let i = 0; i < lobby.capacity; i++) {
            dots.push(<span key={i} className={i < lobby.players.length ? 'dot full' : 'dot'} />)
          }

          return (
            <div key={lobby.id} className="card">
              <div className="row">
                <div>
                  <h3>{lobby.pitchName}</h3>
                  <p className="muted">📅 {lobby.date} · 🕖 {lobby.time}</p>
                </div>
                <span className="badge pending">ناقص {missingPlayers(lobby)}</span>
              </div>

              <div className="dots">{dots}</div>

              <div className="row">
                <span className="green bold">{formatEGP(lobby.pricePerPlayer)} للحصة</span>
                {isMine ? (
                  <span className="muted">لوبي بتاعك</span>
                ) : joined ? (
                  lobby.myPayment && lobby.myPayment.status !== 'paid' ? (
                    <a className="btn btn-primary" href={'/split/pay/' + lobby.myPayment.id}>
                      ادفع حصتك ({formatEGP(lobby.myPayment.amount)})
                    </a>
                  ) : (
                    <span className="green bold">✅ انت منضم</span>
                  )
                ) : (
                  <button className="btn btn-primary" disabled={joiningId === lobby.id} onClick={() => handleJoin(lobby.id)}>
                    {joiningId === lobby.id ? '...' : 'انضم'}
                  </button>
                )}
              </div>

              <div className="row">
                <button className="btn small" onClick={() => copyLobbyLink(lobby.id)}>📋 انسخ لينك اللوبي</button>
                <a className="btn small" href={'/split/lobby/' + lobby.id} target="_blank" rel="noreferrer">↗️ افتح اللوبي</a>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
