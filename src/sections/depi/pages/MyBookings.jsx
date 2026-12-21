import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Button from "../shared/components/Button.jsx";
import Card from "../shared/components/Card.jsx";
import Loader from "../shared/components/Loader.jsx";
import Toast from "../shared/components/Toast.jsx";
import { API } from "../../../lib/api.js";



const STATUS_META = {
  confirmed: { label: "حجز مؤكد", bg: "#dcfce7", color: "#166534" },
  pending_deposit: { label: "في انتظار تأكيد التحويل", bg: "#fef3c7", color: "#92400e" },
  pending: { label: "قيد المراجعة", bg: "#fef3c7", color: "#92400e" },
  cancelled: { label: "ملغي", bg: "#fee2e2", color: "#991b1b" },
  completed: { label: "مكتمل", bg: "#e0f2fe", color: "#075985" },
};

export default function MyBookings() {
  const { currentUser } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState({ open: false, message: "" });

  const loadBookings = useCallback(async () => {
    const token = localStorage.getItem("malabak_token");
    if (!token) {
      setLoading(false);
      return;
    }
    setError("");
    try {
      const response = await fetch(`${API}/bookings/mine`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => []);
      if (!response.ok) {
        throw new Error(data.message || "تعذر تحميل حجوزاتك");
      }
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء تحميل الحجوزات");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
    const onFocus = () => loadBookings();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loadBookings]);

  async function handleCancel(booking) {
    const token = localStorage.getItem("malabak_token");
    if (!token) return;
    const sure = window.confirm(
      `متأكد إنك عايز تلغي حجز ${booking.fieldName} يوم ${booking.date} الساعة ${booking.time}؟ الميعاد هيرجع متاح لغيرك على طول.`
    );
    if (!sure) return;
    setError("");
    try {
      const response = await fetch(`${API}/bookings/${booking.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const updated = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(updated.message || "تعذر إلغاء الحجز");
      }
      setBookings((current) =>
        current.map((item) => (String(item.id) === String(booking.id) ? updated : item))
      );
      setToast({ open: true, message: `تم إلغاء حجز ${booking.fieldName}.` });
      window.setTimeout(() => setToast({ open: false, message: "" }), 3000);
    } catch (err) {
      setError(err.message);
    }
  }

  function copyPhone(phone) {
    if (!phone) return;
    navigator.clipboard?.writeText(phone).catch(() => {});
    setToast({ open: true, message: `تم نسخ رقم التحويل: ${phone}` });
    window.setTimeout(() => setToast({ open: false, message: "" }), 2500);
  }

  if (!currentUser) return null;

  return (
    <main className="section">
      <div className="wrap">
        <header className="head" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
          <div>
            <h1 className="title">حجوزاتي</h1>
            <p className="desc">
              كل الحجوزات المسجّلة على حسابك وحالتها المحدثة من صاحب الملعب.
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <Button type="button" variant="ghost" onClick={loadBookings}>
              تحديث الحالة
            </Button>
            <Link to="/slots" className="btn primary">
              احجز ميعاد جديد
            </Link>
          </div>
        </header>

        {error ? (
          <p className="sh-error" role="alert" style={{ marginBottom: "1rem" }}>
            {error}
          </p>
        ) : null}

        {loading ? (
          <Loader label="جاري تحميل حجوزاتك..." />
        ) : bookings.length === 0 ? (
          <Card style={{ padding: "2rem", textAlign: "center" }}>
            <p className="desc" style={{ marginBottom: "1rem" }}>
              لسه ما عملتش أي حجز. تقدر تختار الملعب والميعاد من قسم احجز ميعاد.
            </p>
            <Link to="/slots" className="btn primary">
              اذهب إلى احجز ميعاد
            </Link>
          </Card>
        ) : (
          <div className="sh-list">
            {bookings.map((item) => {
              const statusInfo = STATUS_META[item.status] || STATUS_META.confirmed;
              const isCancelled = item.status === "cancelled";

              return (
                <article
                  className="card sh-booking"
                  key={item.id}
                  style={{ padding: "1.25rem", display: "grid", gap: "0.85rem" }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.75rem" }}>
                    <div>
                      <span
                        style={{
                          display: "inline-block",
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          padding: "0.2rem 0.6rem",
                          borderRadius: 999,
                          background: "#f1f5f9",
                          color: "#334155",
                          marginBottom: "0.4rem",
                        }}
                      >
                        رقم الحجز: {item.bookingCode || item.id}
                      </span>
                      <h2 className="name" style={{ margin: 0 }}>{item.fieldName}</h2>
                      {item.fieldWhere ? <p className="where">{item.fieldWhere}</p> : null}
                    </div>

                    <span
                      style={{
                        padding: "0.35rem 0.75rem",
                        borderRadius: 999,
                        fontSize: "0.82rem",
                        fontWeight: 700,
                        background: statusInfo.bg,
                        color: statusInfo.color,
                      }}
                    >
                      {statusInfo.label}
                    </span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.65rem", fontSize: "0.92rem" }}>
                    <div>
                      <strong>التاريخ:</strong> {item.date}
                    </div>
                    <div>
                      <strong>الوقت:</strong> {item.time}
                    </div>
                    <div>
                      <strong>الإجمالي:</strong> {item.price} ج.م
                    </div>
                    <div>
                      <strong>طريقة الدفع:</strong>{" "}
                      {item.paymentMethod === "transfer" ? "تحويل على رقم صاحب الملعب" : "كاش في الملعب"}
                    </div>
                  </div>

                  {item.ownerPhone ? (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: "0.5rem",
                        padding: "0.65rem 0.9rem",
                        borderRadius: 10,
                        background: "rgba(34, 197, 94, 0.08)",
                        border: "1px solid rgba(34, 197, 94, 0.25)",
                      }}
                    >
                      <span>
                        <strong>رقم صاحب الملعب لتحويل الأموال:</strong>{" "}
                        <span dir="ltr" style={{ fontWeight: 700 }}>{item.ownerPhone}</span>
                      </span>
                      <button
                        type="button"
                        className="btn outline small"
                        onClick={() => copyPhone(item.ownerPhone)}
                      >
                        نسخ الرقم
                      </button>
                    </div>
                  ) : null}

                  {item.proofImage ? (
                    <div>
                      <a href={item.proofImage} target="_blank" rel="noreferrer">
                        <img
                          src={item.proofImage}
                          alt="صورة التحويل"
                          style={{ width: 84, height: 84, objectFit: "cover", borderRadius: 10 }}
                        />
                      </a>
                    </div>
                  ) : null}

                  {!isCancelled ? (
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      <Link to={`/split/bill/${item.id}`} className="btn outline small">
                        قسّم الفاتورة
                      </Link>
                      <Button
                        type="button"
                        variant="ghost"
                        size="small"
                        onClick={() => handleCancel(item)}
                      >
                        إلغاء الحجز
                      </Button>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </div>
      <Toast open={toast.open} message={toast.message} />
    </main>
  );
}
