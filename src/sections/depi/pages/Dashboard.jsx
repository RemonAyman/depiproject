import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Card from "../shared/components/Card.jsx";
import Button from "../shared/components/Button.jsx";
import Loader from "../shared/components/Loader.jsx";
import { API } from "../../../lib/api.js";



const STATUS_LABELS = {
  confirmed: { text: "مؤكد", bg: "#dcfce7", color: "#166534" },
  pending_deposit: { text: "في انتظار تأكيد التحويل", bg: "#fef3c7", color: "#92400e" },
  pending: { text: "قيد المراجعة", bg: "#fef3c7", color: "#92400e" },
  cancelled: { text: "ملغي", bg: "#fee2e2", color: "#991b1b" },
};

export default function Dashboard() {
  const { currentUser } = useAuth();
  const [pitches, setPitches] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOwnerData = useCallback(async () => {
    const token = localStorage.getItem("malabak_token");
    if (!token) {
      setLoading(false);
      return;
    }
    setError("");
    try {
      const [pitchesRes, bookingsRes] = await Promise.all([
        fetch(`${API}/pitches/mine`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/bookings/owner`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (!pitchesRes.ok || !bookingsRes.ok) {
        throw new Error("تعذر تحميل بيانات صاحب الملعب");
      }
      const [pitchesData, bookingsData] = await Promise.all([
        pitchesRes.json(),
        bookingsRes.json(),
      ]);
      setPitches(Array.isArray(pitchesData) ? pitchesData : []);
      setBookings(Array.isArray(bookingsData) ? bookingsData : []);
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء تحميل البيانات");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOwnerData();
  }, [loadOwnerData]);

  async function updateStatus(bookingId, status) {
    const token = localStorage.getItem("malabak_token");
    if (!token) return;
    try {
      const res = await fetch(`${API}/bookings/${bookingId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const updated = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(updated.message || "تعذر تحديث الحالة");
      setBookings((prev) =>
        prev.map((item) => (String(item.id) === String(bookingId) ? updated : item))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  const activeBookings = useMemo(
    () => bookings.filter((b) => b.status !== "cancelled"),
    [bookings]
  );
  const todayCount = useMemo(
    () => activeBookings.filter((item) => item.date === today).length,
    [activeBookings, today]
  );
  const revenue = activeBookings.reduce((sum, item) => sum + Number(item.price || 0), 0);

  return (
    <div>
      <main className="section">
        <div className="wrap">
          <header className="head">
            <h1 className="title">أهلاً {currentUser?.name}</h1>
            <p className="desc">دي لوحة ملخص حسابك. تابع الملاعب والحجوزات الواردة من قاعدة البيانات.</p>
            <div style={{ marginTop: "1rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <Link to="/owner" className="btn primary">
                افتح لوحة إدارة الملاعب والمواعيد الكاملة
              </Link>
              <Button type="button" variant="ghost" onClick={loadOwnerData}>
                تحديث البيانات
              </Button>
            </div>
          </header>

          {error ? (
            <p className="sh-error" role="alert" style={{ marginBottom: "1rem" }}>
              {error}
            </p>
          ) : null}

          {loading ? (
            <Loader label="جاري تحميل بيانات حسابك..." />
          ) : (
            <>
              <div className="sh-stats">
                <Card>
                  <p className="sh-stat-label">ملاعبك المسجلة</p>
                  <strong className="sh-stat-num">{pitches.length}</strong>
                  <p className="sh-muted">{pitches[0]?.name || currentUser?.fieldName || "أضف ملعبك من اللوحة"}</p>
                </Card>
                <Card>
                  <p className="sh-stat-label">حجوزات النهاردة</p>
                  <strong className="sh-stat-num">{todayCount}</strong>
                  <p className="sh-muted">من أصل {activeBookings.length} حجز نشط</p>
                </Card>
                <Card>
                  <p className="sh-stat-label">إجمالي قيمة الحجوزات</p>
                  <strong className="sh-stat-num">{revenue}</strong>
                  <p className="sh-muted">جنيه مصري</p>
                </Card>
              </div>

              <section style={{ marginTop: "2rem" }}>
                <header className="head">
                  <h2 className="title">الحجوزات الواردة</h2>
                  <p className="desc">الحجوزات المرتبطة بملاعبك وحسابك.</p>
                </header>
                {bookings.length === 0 ? (
                  <p className="desc">لا توجد حجوزات واردة حتى الآن.</p>
                ) : (
                  <div className="sh-list">
                    {bookings.map((item) => {
                      const st = STATUS_LABELS[item.status] || STATUS_LABELS.confirmed;
                      return (
                        <Card key={item.id} className="sh-booking" style={{ display: "grid", gap: "0.75rem" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                            <div>
                              <small style={{ color: "#64748b", fontWeight: 700 }}>
                                #{item.bookingCode || item.id}
                              </small>
                              <h3 className="name" style={{ margin: "0.15rem 0" }}>{item.fieldName}</h3>
                              <p className="sh-muted">
                                اللاعب: {item.playerName}
                                {item.playerPhone ? (
                                  <>
                                    {" — "}
                                    <span dir="ltr">{item.playerPhone}</span>
                                  </>
                                ) : null}
                              </p>
                            </div>
                            <span
                              style={{
                                padding: "0.3rem 0.7rem",
                                borderRadius: 999,
                                fontSize: "0.8rem",
                                fontWeight: 700,
                                background: st.bg,
                                color: st.color,
                              }}
                            >
                              {st.text}
                            </span>
                          </div>

                          <p style={{ margin: 0 }}>
                            {item.date} — {item.time} • <strong>{item.price} ج.م</strong>
                            {item.ownerPhone ? (
                              <>
                                {" "}• رقم التحويل:{" "}
                                <strong dir="ltr">{item.ownerPhone}</strong>
                              </>
                            ) : null}
                          </p>

                          {item.status !== "cancelled" && (
                            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                              {item.status !== "confirmed" && (
                                <Button
                                  type="button"
                                  size="small"
                                  onClick={() => updateStatus(item.id, "confirmed")}
                                >
                                  تأكيد الحجز
                                </Button>
                              )}
                              <Button
                                type="button"
                                variant="ghost"
                                size="small"
                                onClick={() => updateStatus(item.id, "cancelled")}
                              >
                                إلغاء الحجز
                              </Button>
                            </div>
                          )}
                        </Card>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
