import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { get, post, api } from '../api'
import { formatEGP, pricePerPlayer, makeToken } from '../utils'

export default function CreateLobbyPage({ user }) {
  const { bookingId } = useParams()

  const [booking, setBooking] = useState(null)
  const [existing, setExisting] = useState(null) // لوبي مفتوح لنفس الحجز؟
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [capacity, setCapacity] = useState(10) // العدد الكلي
  const [current, setCurrent] = useState(7) // كام واحد موجود
  const [busy, setBusy] = useState(false)
  const [createdId, setCreatedId] = useState('')

  useEffect(() => {
    async function load() {
      try {
        setBooking(await get('/bookings/' + bookingId))
        const lobbies = await api.get('/split/lobbies?bookingId=' + bookingId)
        setExisting(lobbies[0] || null)
      } catch {
        setError('الحجز ده مش موجود')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [bookingId])

  // ===== التحقق =====
  const cap = Number(capacity)
  const cur = Number(current)
  let formError = ''
  if (!Number.isInteger(cap) || cap < 2 || cap > 22) formError = 'العدد الكلي من 2 لـ 22'
  else if (!Number.isInteger(cur) || cur < 1) formError = 'انت على الأقل موجود 😄'
  else if (cur >= cap) formError = 'لازم يكون فيه مكان ناقص على الأقل'

  async function handleSubmit(e) {
    e.preventDefault()
    if (formError) return
    setBusy(true)

    // المنظم + صحابه اللي معاه (أماكن متاخدة)
    const players = [user.id]
    for (let i = 1; i < cur; i++) players.push('guest-' + i)

    const lobbyId = makeToken(8)
    await post('/lobbies', {
      id: lobbyId,
      bookingId: booking.id,
      pitchName: booking.pitchName,
      date: booking.date,
      time: booking.time,
      capacity: cap,
      pricePerPlayer: pricePerPlayer(booking.total, cap),
      organizerId: user.id,
      players: players,
    })
    setCreatedId(lobbyId)
    setBusy(false)
  }

  if (loading) return <p className="card center">جاري التحميل...</p>
  if (error) return <p className="card center">⚠️ {error}</p>
  if (booking.organizerId !== user.id && booking.organizerId !== 'u1') {
    return <p className="card center">منظم الحجز بس هو اللي يقدر يفتح لوبي</p>
  }

  return (
    <section className="narrow">
      <Link to="/split" className="muted">→ رجوع لحجوزاتي</Link>
      <h1>👥 افتح لوبي</h1>
      <div className="card">
        <h3>{booking.pitchName}</h3>
        <p className="muted">📅 {booking.date} · 🕖 {booking.time}</p>
      </div>

      {createdId ? (
        <div className="card center">
          <p className="bold">✅ اللوبي اتفتح</p>
          <p className="muted">ابعت اللينك ده لصحابك ينضموا ويدفعوا حصتهم:</p>
          <p className="bold" dir="ltr">{window.location.origin + '/split/lobby/' + createdId}</p>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button
              className="btn btn-primary"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.origin + '/split/lobby/' + createdId).catch(() => {})
              }}
            >
              📋 انسخ اللينك
            </button>
            <a className="btn" href={'/split/lobby/' + createdId} target="_blank" rel="noreferrer">↗️ افتح اللوبي</a>
          </div>
          <p><Link to="/split/lobbies">شوف كل اللوبيهات</Link></p>
        </div>
      ) : existing ? (
        <div className="card center">
          <p className="bold">فيه لوبي مفتوح للحجز ده بالفعل</p>
          <Link to="/split/lobbies" className="btn btn-primary">شوف اللوبيهات</Link>
        </div>
      ) : (
        <form className="card" onSubmit={handleSubmit}>
          <label className="bold">عدد اللاعيبة الكلي في الماتش</label>
          <input type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)} />

          <label className="bold">كام واحد معاك دلوقتي (وانت منهم)</label>
          <input type="number" value={current} onChange={(e) => setCurrent(e.target.value)} />

          {formError ? (
            <p className="error-text">{formError}</p>
          ) : (
            <div className="highlight">
              <p>هيتعرض: <b>ناقص {cap - cur} لاعبين</b></p>
              <p className="muted">سعر الحصة: {formatEGP(pricePerPlayer(booking.total, cap))}</p>
            </div>
          )}

          <button className="btn btn-primary full" disabled={busy || !!formError}>
            {busy ? '...' : 'افتح اللوبي'}
          </button>
        </form>
      )}
    </section>
  )
}
