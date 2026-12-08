// صفحة الدفع التجريبية — بتغيّر الحالة لـ "دفع" بس، مفيش فلوس حقيقية
import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { get, patch } from '../api'
import { formatEGP } from '../utils'

const METHODS = [
  { id: 'card', label: 'بطاقة', icon: '💳' },
  { id: 'wallet', label: 'محفظة', icon: '📱' },
  { id: 'instapay', label: 'إنستاباي', icon: '⚡' },
]

export default function PaymentPage() {
  const { token } = useParams()

  const [payment, setPayment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [method, setMethod] = useState(null) // الطريقة المختارة
  const [paying, setPaying] = useState(false)
  const [justPaid, setJustPaid] = useState(false) // دفع دلوقتي؟ ولا الرابط قديم؟

  useEffect(() => {
    get('/payments/' + token)
      .then((data) => setPayment(data))
      .catch((err) => setError(err.status === 404 ? 'الرابط ده مش صالح' : 'اتأكد إن السيرفر شغال'))
      .finally(() => setLoading(false))
  }, [token])

  async function handlePay() {
    setPaying(true)
    try {
      // نتأكد من السيرفر إن الرابط لسه ما اتستخدمش (ممكن يكون مفتوح في تابين)
      const fresh = await get('/payments/' + token)
      if (fresh.status === 'paid') {
        setPayment(fresh)
        return
      }

      // نستنى ثانية وشوية عشان يبان إن فيه دفع بيحصل
      await new Promise((resolve) => setTimeout(resolve, 1200))

      const updated = await patch('/payments/' + token, {
        status: 'paid',
        method: method,
        paidAt: new Date().toISOString(),
      })
      setJustPaid(true)
      setPayment(updated)
    } catch {
      setError('فشل الدفع، حاول تاني')
    } finally {
      setPaying(false)
    }
  }

  if (loading) return <p className="card center">جاري التحميل...</p>
  if (error) return <p className="card center">🔗 {error}</p>

  // الرابط اتدفع خلاص → مايتدفعش تاني
  if (payment.status === 'paid') {
    return (
      <div className="card center narrow">
        <p className="huge">✅</p>
        <h2>{justPaid ? 'تم الدفع بنجاح!' : 'الرابط ده اتستخدم قبل كده'}</h2>
        <p className="muted">{payment.playerName} — {formatEGP(payment.amount)}</p>
        <p className="muted">{justPaid ? 'شوفك في الماتش ⚽' : 'رابط الدفع بيشتغل مرة واحدة بس.'}</p>
      </div>
    )
  }

  return (
    <section className="narrow">
      <div className="card center">
        <p className="muted">أهلاً {payment.playerName} 👋 حصتك في الماتش</p>
        <p className="huge green">{formatEGP(payment.amount)}</p>
      </div>

      <div className="card">
        <p className="bold">اختار طريقة الدفع</p>
        <div className="methods">
          {METHODS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={method === m.id ? 'method selected' : 'method'}
              onClick={() => setMethod(m.id)}
            >
              <span className="icon">{m.icon}</span>
              {m.label}
            </button>
          ))}
        </div>

        <button className="btn btn-primary full" disabled={!method || paying} onClick={handlePay}>
          {paying ? 'جاري الدفع...' : 'ادفع ' + formatEGP(payment.amount)}
        </button>
        <p className="muted small center">⚠️ دفع تجريبي — مفيش فلوس حقيقية بتتخصم</p>
      </div>
    </section>
  )
}
