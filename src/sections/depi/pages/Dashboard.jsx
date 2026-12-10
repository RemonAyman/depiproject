import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fields } from "../data/homeData.js";
import { useAuth } from "../context/AuthContext.jsx";
import Card from "../shared/components/Card.jsx";
import { readSiteBookings } from "../../../shell/siteStore.js";

/** حجوزات الموقع كلها (صفحة الحجز + صفحة المواعيد) بصيغة العرض هنا */
function readBookings() {
  return readSiteBookings().map((booking) => ({
    id: booking.id,
    fieldName: booking.pitchName,
    playerName: booking.organizerName,
    playerPhone: booking.phone,
    date: booking.date,
    time: booking.timeLabel,
    price: booking.total,
  }));
}

export default function Dashboard() {
  const { currentUser } = useAuth();
  const [bookings] = useState(() => readBookings());

  const today = new Date().toISOString().slice(0, 10);
  const todayCount = useMemo(
    () => bookings.filter((item) => item.date === today).length,
    [bookings, today],
  );
  const revenue = bookings.reduce((sum, item) => sum + Number(item.price || 0), 0);
  const myField = fields.find((field) => field.name === currentUser?.fieldName);

  return (
    <div>
      <main className="section">
        <div className="wrap">
          <header className="head">
            <h1 className="title">أهلاً {currentUser?.name}</h1>
            <p className="desc">دي لوحة تحكم الملعب. تابع الحجوزات الواردة وإحصائيات ملعبك.</p>
            <p style={{ marginTop: "1rem" }}>
              <Link to="/owner" className="btn primary">
                افتح لوحة إدارة الملاعب الكاملة
              </Link>
            </p>
          </header>

          <div className="sh-stats">
            <Card>
              <p className="sh-stat-label">ملعبك</p>
              <strong className="name">{currentUser?.fieldName || "—"}</strong>
              <p className="sh-muted">{currentUser?.city || "لم تُحدد المحافظة"}</p>
            </Card>
            <Card>
              <p className="sh-stat-label">حجوزات النهاردة</p>
              <strong className="sh-stat-num">{todayCount}</strong>
              <p className="sh-muted">من أصل {bookings.length} حجز</p>
            </Card>
            <Card>
              <p className="sh-stat-label">قيمة الحجوزات</p>
              <strong className="sh-stat-num">{revenue}</strong>
              <p className="sh-muted">جنيه مصري</p>
            </Card>
          </div>

          <section style={{ marginTop: "2rem" }}>
            <header className="head">
              <h2 className="title">بيانات الملعب</h2>
            </header>
            <Card>
              {currentUser?.fieldName ? (
                <>
                  <h3 className="name">{currentUser.fieldName}</h3>
                  <p className="where">
                    <i className="fa-solid fa-location-dot"></i> {currentUser.address || "بدون عنوان"} —{" "}
                    {currentUser.city}
                  </p>
                  {myField && (
                    <p className="desc">
                      سعر الساعة على المنصة: {myField.price} ج.م، والتقييم {myField.rating} من 5.
                    </p>
                  )}
                  {!myField && (
                    <p className="desc">ملعبك متسجل في حسابك، وهيظهر للاعبين ضمن ملاعب المنصة.</p>
                  )}
                </>
              ) : (
                <p className="desc">لسه ما أضفتش اسم الملعب على الحساب.</p>
              )}
            </Card>
          </section>

          <section style={{ marginTop: "2rem" }}>
            <header className="head">
              <h2 className="title">الحجوزات الواردة</h2>
              <p className="desc">الطلبات اللي وصلتك من اللاعبين.</p>
            </header>
            {bookings.length === 0 ? (
              <p className="desc">لا توجد حجوزات واردة حتى الآن.</p>
            ) : (
              <div className="sh-list">
                {bookings.map((item) => (
                  <Card key={item.id} className="sh-booking">
                    <div>
                      <h3 className="name">{item.fieldName}</h3>
                      <p className="sh-muted">
                        {item.playerName}
                        {item.playerPhone ? (
                          <>
                            {" — "}
                            <span dir="ltr">{item.playerPhone}</span>
                          </>
                        ) : null}
                      </p>
                    </div>
                    <p>
                      {item.date} — {item.time}
                      <br />
                      <strong>{item.price} ج.م</strong>
                    </p>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
