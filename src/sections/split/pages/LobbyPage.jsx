import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api'
import { formatEGP } from '../utils'
import Message from '../components/Message'

// صفحة اللوبي اللي بتتبعت كـ لينك: أي حد معاه اللينك يفتحها
export default function LobbyPage({ user }) {
  const { id } = useParams()
  const [lobby, setLobby] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)

  async function load() {
    try {
      const data = await api.get('/split/lobbies/' + id)
      setLobby(data)
      setError('')
    } catch (err) {
      setError(err?.status === 404 ? 'اللينك ده مش صالح أو اللوبي اتمسح' : err?.message || 'تعذر تحميل اللوبي')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [id])

  async function handleJoin() {
    setBusy(true)
    try {
      const joined = await api.post('/split/lobbies/' + id + '/join', {})
      setLobby(joined)
      setMessage({
        type: 'success',
        text: joined.myPayment
          ? 'انضميت للماتش — ادفع حصتك ' + formatEGP(joined.myPayment.amount) + ' من اللينك تحت'
          : 'انضميت للماتش',
      })
    } catch (err) {
      setMessage({ type: 'error', text: err?.message || 'حصلت مشكلة' })
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <p className="card center">جاري التحميل...</p>
  if (!lobby) return <p className="card center">⚠️ {error}</p>

  const taken = (lobby.players || []).length
  const missing = Math.max(0, Number(lobby.capacity || 0) - taken)
  const isMine = lobby.organizerId === user?.id
  const joined = (lobby.players || []).includes(user?.id)
  const payLink = lobby.myPayment ? '/split/pay/' + lobby.myPayment.id : ''

  return (
    <section className="narrow">
      <Link to="/split/lobbies" className="muted">→ كل اللوبيهات</Link>
      <h1>👥 {lobby.pitchName || 'لوبي'}</h1>

      <div className="card">
        <p className="muted">📅 {lobby.date} · 🕖 {lobby.time}</p>
        <p className="bold">ناقص {missing} لاعب من {lobby.capacity}</p>
        <p className="green bold">{formatEGP(lobby.pricePerPlayer)} للحصة</p>
      </div>

      <Message message={message} />

      {lobby.myPayment?.status === 'paid' ? (
        <p className="card center green bold">✅ حصتك مدفوعة</p>
      ) : lobby.myPayment ? (
        <div className="card center">
          <p className="bold">حصتك جاهزة للدفع</p>
          <Link to={payLink} className="btn btn-primary">ادفع {formatEGP(lobby.myPayment.amount)}</Link>
        </div>
      ) : isMine ? (
        <p className="card center muted">ده لوبي بتاعك — ابعت اللينك لصحابك ينضموا ويدفعوا حصتهم.</p>
      ) : joined ? (
        <p className="card center muted">انت منضم للماتش.</p>
      ) : (
        <button className="btn btn-primary full" disabled={busy || missing === 0} onClick={handleJoin}>
          {busy ? '...' : missing === 0 ? 'اللوبي اتملى' : 'انضم للماتش'}
        </button>
      )}
    </section>
  )
}
