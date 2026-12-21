// صفحة مؤقتة بدل "صفحة نجاح الحجز" بتاعة شخص 3
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { get } from '../api'
import { formatEGP } from '../utils'

export default function BookingsPage({ user }) {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // بيشتغل مرة واحدة لما الصفحة تفتح
  useEffect(() => {
    get('/bookings')
      .then((data) => setBookings(data))
      .catch((err) =>
        setError(
          err?.status === 401
            ? 'جلسة الدخول انتهت، سجّل دخول تاني'
            : err?.status === 0
              ? 'تعذر الاتصال بالخادم، اتأكد من الإنترنت وجرّب تاني'
              : 'تعذر تحميل حجوزاتك، جرّب تحديث الصفحة'
        )
      )
      .finally(() => setLoading(false))
  }, [])

  // الحجوزات اللي المستخدم الحالي هو منظمها
  // الحجوزات اللي جاية من الموقع (ومحجوزة قبل كده) بتتحسب لحساب اللاعب الحالي
  const myBookings = bookings.filter((b) => b.mine || b.organizerId === user.id)

  if (loading) return <p className="card center">جاري التحميل...</p>
  if (error) return <p className="card center">⚠️ {error}</p>

  return (
    <section>
      <h1>حجوزاتي</h1>
      <p className="muted">قسّم الفاتورة على صحابك أو افتح لوبي لو ناقصكم لاعيبة.</p>

      {myBookings.length === 0 && (
        <p className="card center">
          مفيش حجوزات باسمك. احجز ملعب من «احجز ميعاد» وهيظهر هنا على طول.
        </p>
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
