import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { get, post, remove } from '../api'
import { splitAmount, formatEGP, makeToken } from '../utils'
import ProgressBar from '../components/ProgressBar'
import Message from '../components/Message'

const MAX_PLAYERS = 30

export default function SplitBillPage({ user }) {
  const { bookingId } = useParams() // من الرابط: /split/b1 → "b1"

  // الداتا اللي جاية من السيرفر
  const [booking, setBooking] = useState(null)
  const [split, setSplit] = useState(null) // null = لسه ما اتقسمش
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // الفورم
  const [count, setCount] = useState(10)
  const [names, setNames] = useState([])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  const [confirmReset, setConfirmReset] = useState(false)

  // يجيب الحجز + التقسيم + روابط الدفع
  async function loadAll() {
    try {
      const b = await get('/bookings/' + bookingId)
      setBooking(b)

      const splits = await get('/splits?bookingId=' + bookingId)
      const s = splits[0] || null
      setSplit(s)

      if (s) {
        const p = await get('/payments?splitId=' + s.id)
        p.sort((a, b) => a.order - b.order) // المنظم الأول
        setPayments(p)
      }
    } catch (err) {
      setError(
        err?.status === 404
          ? 'الحجز ده مش موجود'
          : err?.status === 401
            ? 'جلسة الدخول انتهت، سجّل دخول تاني'
            : err?.message || 'تعذر تحميل بيانات الحجز، جرّب تحديث الصفحة'
      )
    } finally {
      setLoading(false)
    }
  }

  // أول ما الصفحة تفتح
  useEffect(() => {
    loadAll()
  }, [bookingId])

  // Polling: كل 5 ثواني نحدّث الروابط عشان نشوف مين دفع
  useEffect(() => {
    if (!split) return // لو مفيش تقسيم مفيش حاجة نحدّثها
    const timer = setInterval(async () => {
      const p = await get('/payments?splitId=' + split.id)
      p.sort((a, b) => a.order - b.order)
      setPayments(p)
    }, 5000)
    return () => clearInterval(timer) // نوقف التايمر لما نسيب الصفحة
  }, [split])

  // ===== التحقق من عدد اللاعبين =====
  const countNumber = Number(count)
  let countError = ''
  if (!Number.isInteger(countNumber)) countError = 'لازم رقم صحيح'
  else if (countNumber < 1) countError = 'أقل عدد لاعب واحد'
  else if (countNumber > MAX_PLAYERS) countError = 'أقصى عدد ' + MAX_PLAYERS + ' لاعب'

  const preview = countError ? [] : splitAmount(booking?.total ?? 0, countNumber)

  // ===== إنشاء التقسيم =====
  async function handleSubmit(e) {
    e.preventDefault() // نمنع الفورم إنه يعمل reload للصفحة
    if (countError) return

    setBusy(true)
    try {
      const newSplit = await post('/splits', {
        id: makeToken(8),
        bookingId: booking.id,
        total: booking.total,
        count: countNumber,
      })

      // بنحتفظ بالروابط اللي اتولدت فعلاً ونعرضها على طول من غير ما نستنى refresh
      const createdPayments = []
      for (let i = 0; i < preview.length; i++) {
        let name = names[i]?.trim()
        if (!name) name = i === 0 ? user.name + ' (المنظم)' : 'لاعب ' + (i + 1)

        const created = await post('/payments', {
          id: makeToken(), // ده الـ token اللي في رابط الدفع
          splitId: newSplit.id,
          playerName: name,
          amount: preview[i],
          order: i,
          status: i === 0 ? 'paid' : 'pending', // المنظم دفع الحجز أصلاً
        })
        createdPayments.push(created)
      }

      setSplit(newSplit)
      setPayments([...createdPayments].sort((a, b) => a.order - b.order))
      setMessage({ type: 'success', text: 'روابط الدفع جاهزة 🎉' })
      await loadAll()
    } catch {
      setMessage({ type: 'error', text: 'حصلت مشكلة، حاول تاني' })
    } finally {
      setBusy(false)
    }
  }

  // ===== أزرار الروابط =====
  function payLink(token) {
    return window.location.origin + '/split/pay/' + token
  }

  async function copyLink(token) {
    try {
      await navigator.clipboard.writeText(payLink(token))
      setMessage({ type: 'success', text: 'اتنسخ الرابط 📋' })
    } catch {
      setMessage({ type: 'error', text: 'ما قدرتش أنسخ، انسخه يدوي' })
    }
  }

  function shareWhatsApp(p) {
    const text =
      'يا ' + p.playerName + ' 👋\n' +
      'حصتك في ماتش ' + booking.pitchName + ' (' + booking.date + ' - ' + booking.time + ') هي ' + formatEGP(p.amount) + '\n' +
      'ادفع من هنا: ' + payLink(p.id)
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank')
  }

  async function resetSplit() {
    for (const p of payments) await remove('/payments/' + p.id)
    await remove('/splits/' + split.id)
    setSplit(null)
    setPayments([])
    setConfirmReset(false)
    setMessage({ type: 'success', text: 'اتمسح التقسيم، اعمله من جديد' })
  }

  // ===== العرض =====
  if (loading) return <p className="card center">جاري التحميل...</p>
  if (error) return <p className="card center">⚠️ {error}</p>

  const paid = payments.filter((p) => p.status === 'paid')
  const paidAmount = paid.reduce((sum, p) => sum + p.amount, 0)

  return (
    <section>
      <Link to="/split" className="muted">→ رجوع لحجوزاتي</Link>
      <h1>💸 قسّم الفاتورة</h1>

      <div className="card row">
        <div>
          <h3>{booking.pitchName}</h3>
          <p className="muted">📅 {booking.date} · 🕖 {booking.time}</p>
        </div>
        <span className="big green">{formatEGP(booking.total)}</span>
      </div>

      <Message message={message} />

      {!split ? (
        // ---------- الفورم ----------
        <form className="card" onSubmit={handleSubmit}>
          <label className="bold">عدد اللاعبين</label>
          <div className="stepper">
            <button type="button" className="btn" onClick={() => setCount(Math.max(1, countNumber - 1 || 1))}>−</button>
            <input type="number" value={count} onChange={(e) => setCount(e.target.value)} />
            <button type="button" className="btn" onClick={() => setCount(Math.min(MAX_PLAYERS, (countNumber || 0) + 1))}>+</button>
          </div>
          {countError && <p className="error-text">{countError}</p>}

          {preview.length > 0 && (
            <>
              <div className="highlight">
                <p className="muted">حصة كل لاعب</p>
                <p className="big green">{formatEGP(preview[preview.length - 1])}</p>
                {preview[0] !== preview[preview.length - 1] && (
                  <p className="muted small">المنظم عليه {formatEGP(preview[0])} عشان القروش الزيادة</p>
                )}
              </div>

              <details>
                <summary>✏️ اكتب أسامي اللاعيبة (اختياري)</summary>
                <div className="names">
                  {preview.map((_, i) => (
                    <input
                      key={i}
                      placeholder={i === 0 ? user.name + ' (المنظم)' : 'لاعب ' + (i + 1)}
                      value={names[i] || ''}
                      onChange={(e) => {
                        const copy = [...names]
                        copy[i] = e.target.value
                        setNames(copy)
                      }}
                    />
                  ))}
                </div>
              </details>
            </>
          )}

          <button type="submit" className="btn btn-primary full" disabled={busy || !!countError}>
            {busy ? 'بيتعمل...' : '🔗 ولّد روابط الدفع'}
          </button>
        </form>
      ) : (
        // ---------- النتيجة ----------
        <>
          <div className="card">
            <div className="row">
              <p>
                اتجمع <span className="big green">{formatEGP(Math.round(paidAmount * 100) / 100)}</span>
                <span className="muted"> / {formatEGP(split.total)}</span>
              </p>
              <p className="bold">تم دفع {paid.length} من {payments.length}</p>
            </div>
            <ProgressBar value={paid.length} max={payments.length} />
            {payments.length > 0 && paid.length === payments.length && (
              <p className="center green bold">🎉 الكل دفع! جاهزين للماتش</p>
            )}
          </div>

          {payments.map((p) => (
            <div key={p.id} className="card row">
              <div>
                <span className={p.status === 'paid' ? 'badge paid' : 'badge pending'}>
                  {p.status === 'paid' ? '✅ دفع' : '⏳ لسه'}
                </span>{' '}
                <span className="bold">{p.playerName}</span>{' '}
                <span className="muted">{formatEGP(p.amount)}</span>
              </div>
              {p.status !== 'paid' && (
                <div className="buttons">
                  <button className="btn small" onClick={() => copyLink(p.id)}>📋 نسخ</button>
                  <button className="btn small" onClick={() => shareWhatsApp(p)}>📤 واتساب</button>
                  <a className="btn small" href={'/split/pay/' + p.id} target="_blank" rel="noreferrer">↗️ افتح</a>
                </div>
              )}
            </div>
          ))}

          <p className="center">
            {confirmReset ? (
              <>
                متأكد؟ الروابط القديمة هتبطل.{' '}
                <button className="btn small danger" onClick={resetSplit}>أيوه امسح</button>{' '}
                <button className="btn small" onClick={() => setConfirmReset(false)}>لأ</button>
              </>
            ) : (
              <button className="link-button" onClick={() => setConfirmReset(true)}>إعادة التقسيم من الأول</button>
            )}
          </p>
        </>
      )}
    </section>
  )
}
