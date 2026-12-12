// صفحة مؤقتة بدل "صفحة نجاح الحجز" بتاعة شخص 3
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { get } from '../api'
import { formatEGP } from '../utils'

export default function BookingsPage({ user }) {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  // بيشتغل مرة واحدة لما الصفحة تفتح
  useEffect(() => {
    get('/bookings')
      .then((data) => setBookings(data))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  // الحجوزات اللي المستخدم الحالي هو منظمها
  // الحجوزات اللي جاية من الموقع (ومحجوزة قبل كده) بتتحسب لحساب اللاعب الحالي
  const myBookings = bookings.filter(
    (b) => b.mine || b.organizerId === user.id || b.organizerId === 'u1'
  )

  if (loading) return <p className="card center">جاري التحميل...</p>
  if (error) return <p className="card center">⚠️ اتأكد إن السيرفر شغال (npm run dev)</p>

  return (
    <section>
      <h1>حجوزاتي</h1>
      <p className="muted">قسّم الفاتورة على صحابك أو افتح لوبي لو ناقصكم لاعيبة.</p>

      {myBookings.length === 0 && (
        <p className="card center">مفيش حجوزات باسمك. جرّب تبدّل المستخدم لـ "آدم" أو "محمد".</p>
      )}

      {myBookings.map((b) => (
        <div key={b.id} className="card row">
          <div>
            <h3>{b.pitchName}</h3>
            <p className="muted">📅 {b.date} · 🕖 {b.time}</p>
            <p className="green bold">الإجمالي: {formatEGP(b.total)}</p>
          </div>
          <div className="buttons">
            <Link to={'/split/bill/' + b.id} className="btn btn-primary">💸 قسّم الفاتورة</Link>
            <Link to={'/split/lobbies/new/' + b.id} className="btn">👥 افتح اللوبي</Link>
          </div>
        </div>
      ))}
    </section>
  )
}
