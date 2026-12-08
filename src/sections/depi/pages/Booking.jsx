import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { fields } from "../data/homeData.js";
import { useAuth } from "../context/AuthContext.jsx";
import Button from "../shared/components/Button.jsx";
import Input from "../shared/components/Input.jsx";
import Modal from "../shared/components/Modal.jsx";
import Toast from "../shared/components/Toast.jsx";
import Loader from "../shared/components/Loader.jsx";

const BOOKINGS_KEY = "malabak_bookings";

const TIME_SLOTS = [
  { id: "16:00", label: "4:00 م" },
  { id: "17:00", label: "5:00 م" },
  { id: "18:00", label: "6:00 م" },
  { id: "19:00", label: "7:00 م" },
  { id: "20:00", label: "8:00 م" },
  { id: "21:00", label: "9:00 م" },
  { id: "22:00", label: "10:00 م" },
  { id: "23:00", label: "11:00 م" },
  { id: "00:00", label: "12:00 ص" },
];

/** بنصغّر صورة التحويل قبل تخزينها عشان تفضل صالحة للتخزين المحلي */
function shrinkImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("مش قادرين نقرأ الصورة"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("الملف مش صورة صالحة"));
      img.onload = () => {
        const maxSide = 1200;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        let dataUrl = canvas.toDataURL("image/jpeg", 0.72);
        if (dataUrl.length > 900000) {
          dataUrl = canvas.toDataURL("image/jpeg", 0.5);
        }
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function readBookings() {
  try {
    return JSON.parse(localStorage.getItem(BOOKINGS_KEY)) || [];
  } catch {
    return [];
  }
}

export default function Booking() {
  const { currentUser } = useAuth();
  const [params] = useSearchParams();
  const today = todayIso();
  const requestedId = params.get("id");
  const requestedDate = params.get("date") || "";
  const initialId = fields.some((field) => String(field.id) === requestedId)
    ? requestedId
    : String(fields[0].id);

  const [fieldId, setFieldId] = useState(initialId);
  const [date, setDate] = useState(requestedDate >= today ? requestedDate : "");
  const [slot, setSlot] = useState("");
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ open: false, message: "" });
  const [bookings, setBookings] = useState(() => readBookings());
  const [payment, setPayment] = useState("cash");
  const [proof, setProof] = useState(null);
  const [proofBusy, setProofBusy] = useState(false);
  const errorRef = useRef(null);

  // رسالة الخطأ بتظهر جنب زرار التأكيد — لو اللاعب تحت خالص لازم يشوفها
  useEffect(() => {
    if (error && errorRef.current) {
      errorRef.current.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [error]);

  const field =
    fields.find((item) => String(item.id) === String(fieldId)) || fields[0];
  const mine = bookings.filter(
    (item) => item.playerEmail === currentUser?.email,
  );

  const taken = useMemo(() => {
    return new Set(
      bookings
        .filter(
          (item) =>
            String(item.fieldId) === String(field.id) && item.date === date,
        )
        .map((item) => item.time),
    );
  }, [bookings, field.id, date]);

  async function onProofChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setProofBusy(true);
    setError("");
    try {
      const dataUrl = await shrinkImage(file);
      setProof({ dataUrl, name: file.name });
    } catch (err) {
      setError(err.message || "مش قادرين نجهز الصورة، جرّب صورة تانية.");
      setProof(null);
    } finally {
      setProofBusy(false);
    }
  }

  function openConfirm() {
    if (!date) {
      setError("اختَر تاريخ الحجز الأول.");
      return;
    }
    if (date < today) {
      setError("ميعينفعش تحجز في يوم فات.");
      return;
    }
    if (!slot) {
      setError("اختَر ساعة من المواعيد المتاحة.");
      return;
    }
    if (payment === "transfer" && !proof) {
      setError("ارفع صورة التحويل الأول عشان الحجز يتأكد.");
      return;
    }
    setError("");
    setModalOpen(true);
  }

  function confirmBooking() {
    const slotLabel =
      TIME_SLOTS.find((item) => item.id === slot)?.label || slot;
    const booking = {
      id: crypto.randomUUID?.() || String(Date.now()),
      fieldId: field.id,
      fieldName: field.name,
      fieldWhere: field.where,
      date,
      time: slotLabel,
      price: field.price,
      playerName: currentUser.name,
      playerEmail: currentUser.email,
      playerPhone: currentUser.phone || "",
      paymentMethod: payment,
      proofImage: payment === "transfer" ? proof?.dataUrl || "" : "",
      proofName: payment === "transfer" ? proof?.name || "" : "",
      createdAt: new Date().toISOString(),
    };

    setSaving(true);
    window.setTimeout(() => {
      const next = [booking, ...readBookings()];
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
      setBookings(next);
      setSaving(false);
      setModalOpen(false);
      setSlot("");
      setToast({
        open: true,
        message: `تم تأكيد حجز ${field.name} يوم ${date} الساعة ${slotLabel}.`,
      });
      window.setTimeout(() => setToast({ open: false, message: "" }), 3000);
    }, 700);
  }

  function cancelBooking(bookingId, fieldName) {
    const next = readBookings().filter(
      (item) => String(item.id) !== String(bookingId),
    );
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
    setBookings(next);
    setToast({ open: true, message: `تم إلغاء حجز ${fieldName}.` });
    window.setTimeout(() => setToast({ open: false, message: "" }), 3000);
  }

  if (!currentUser) {
    return (
      <div>
        <main className="section">
          <div className="wrap">
            <header className="head">
              <h1 className="title">الحجز بحساب</h1>
              <p className="desc">
                عشان تحجز ملعب لازم تدخل بحسابك الأول، والحجز بيتسجّل على اسمك
                ويظهر لصاحب الملعب.
              </p>
            </header>
            <div className="card" style={{ padding: "1.5rem", display: "grid", gap: "0.75rem" }}>
              <p className="desc">معندكش حساب؟ اعمل واحد في دقيقة.</p>
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                <Link to="/login?next=%2Fbooking">
                  <Button type="button">تسجيل الدخول</Button>
                </Link>
                <Link to="/login?tab=signup&next=%2Fbooking">
                  <Button type="button" variant="ghost">إنشاء حساب جديد</Button>
                </Link>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div>
      <main className="section">
        <div className="wrap">
          <header className="head">
            <h1 className="title">احجز ملعبك</h1>
            <p className="desc">
              اختَر الملعب، حدّد اليوم والساعة، وبعدين أكّد الحجز.
            </p>
          </header>

          <div className="grid four">
            {fields.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`card field sh-pick ${String(field.id) === String(item.id) ? "is-selected" : ""}`}
                onClick={() => {
                  setFieldId(String(item.id));
                  setSlot("");
                }}
              >
                <div className="media photo">
                  <img src={item.img} alt="" />
                  <span className="tag">{item.tag}</span>
                </div>
                <div className="info">
                  <h2 className="name">{item.name}</h2>
                  <p className="where">
                    <i className="fa-solid fa-location-dot"></i> {item.where}
                  </p>
                  <span className="price">
                    <strong>{item.price}</strong> ج.م / ساعة
                  </span>
                </div>
              </button>
            ))}
          </div>

          <div
            className="card"
            style={{ marginTop: "1.5rem", padding: "1.25rem" }}
          >
            <Input
              id="booking-date"
              name="date"
              type="date"
              label="تاريخ الحجز"
              icon="fa-regular fa-calendar"
              value={date}
              min={today}
              onChange={(event) => {
                setDate(event.target.value);
                setSlot("");
                setError("");
              }}
            />

            <p className="desc" style={{ margin: "1rem 0 0.6rem" }}>
              المواعيد المتاحة
            </p>
            <div className="sh-slots">
              {TIME_SLOTS.map((item) => {
                const busy = taken.has(item.label);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`sh-slot ${slot === item.id ? "is-active" : ""}`}
                    disabled={!date || busy}
                    onClick={() => setSlot(item.id)}
                  >
                    {item.label}
                    {busy ? " — محجوز" : ""}
                  </button>
                );
              })}
            </div>

            {!date ? (
              <p className="desc" style={{ marginTop: "0.6rem" }}>
                اختَر تاريخ الحجز الأول عشان المواعيد المتاحة تفتح.
              </p>
            ) : null}

            <div className="sh-pay" style={{ marginTop: "1.5rem" }}>
              <p className="desc" style={{ marginBottom: "0.5rem" }}>طريقة الدفع</p>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className={`sh-slot ${payment === "cash" ? "is-active" : ""}`}
                  onClick={() => setPayment("cash")}
                >
                  كاش في الملعب
                </button>
                <button
                  type="button"
                  className={`sh-slot ${payment === "transfer" ? "is-active" : ""}`}
                  onClick={() => setPayment("transfer")}
                >
                  تحويل بنكي / إنستاباي
                </button>
              </div>
              {payment === "transfer" ? (
                <div style={{ marginTop: "0.85rem", display: "grid", gap: "0.5rem" }}>
                  <label className="desc" htmlFor="proof">
                    ارفع صورة التحويل (لقطة شاشة)
                  </label>
                  <input
                    id="proof"
                    type="file"
                    accept="image/*"
                    onChange={onProofChange}
                    disabled={proofBusy}
                  />
                  {proofBusy ? <p className="desc">جاري تجهيز الصورة…</p> : null}
                  {proof ? (
                    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
                      <img
                        src={proof.dataUrl}
                        alt="صورة التحويل"
                        style={{ width: 96, height: 96, objectFit: "cover", borderRadius: 12 }}
                      />
                      <span className="desc">{proof.name}</span>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div style={{ marginTop: "1.25rem" }}>
              {error ? (
                <p
                  className="sh-error"
                  role="alert"
                  ref={errorRef}
                  style={{ marginBottom: "0.75rem" }}
                >
                  {error}
                </p>
              ) : null}
              <Button type="button" onClick={openConfirm}>
                تأكيد الحجز
              </Button>
            </div>
          </div>

          <section style={{ marginTop: "2.5rem" }}>
            <header className="head">
              <h2 className="title">حجوزاتي</h2>
              <p className="desc">الحجوزات المسجّلة على حسابك.</p>
            </header>
            {mine.length === 0 ? (
              <p className="desc">
                لسه ما عملتش أي حجز. اختَر ملعب وموعد من فوق.
              </p>
            ) : (
              <div className="sh-list">
                {mine.map((item) => (
                  <article
                    className="card sh-booking"
                    key={item.id}
                    style={{ padding: "1rem 1.25rem" }}
                  >
                    <div>
                      <h3 className="name">{item.fieldName}</h3>
                      <p className="where">{item.fieldWhere}</p>
                    </div>
                    <p>
                      {item.date} — {item.time}
                      <br />
                      <strong>{item.price}</strong> ج.م
                      <br />
                      {item.paymentMethod === "transfer" ? "تحويل بنكي" : "كاش في الملعب"}
                    </p>
                    {item.proofImage ? (
                      <a href={item.proofImage} target="_blank" rel="noreferrer">
                        <img
                          src={item.proofImage}
                          alt="صورة التحويل"
                          style={{ width: 72, height: 72, objectFit: "cover", borderRadius: 10 }}
                        />
                      </a>
                    ) : null}
                    <Button
                      type="button"
                      variant="ghost"
                      size="small"
                      onClick={() => cancelBooking(item.id, item.fieldName)}
                    >
                      إلغاء الحجز
                    </Button>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <Modal
        open={modalOpen}
        title="تأكيد الحجز"
        onClose={() => !saving && setModalOpen(false)}
      >
        {saving ? (
          <Loader label="جاري تأكيد الحجز..." />
        ) : (
          <>
            <p>راجع التفاصيل قبل التأكيد:</p>
            <div className="sh-summary">
              <p>
                الملعب: <strong>{field.name}</strong>
              </p>
              <p>
                المكان: <strong>{field.where}</strong>
              </p>
              <p>
                التاريخ: <strong>{date}</strong>
              </p>
              <p>
                الساعة:{" "}
                <strong>
                  {TIME_SLOTS.find((item) => item.id === slot)?.label}
                </strong>
              </p>
              <p>
                السعر: <strong>{field.price} ج.م / ساعة</strong>
              </p>
              <p>
                الدفع:{" "}
                <strong>{payment === "transfer" ? "تحويل بنكي / إنستاباي" : "كاش في الملعب"}</strong>
              </p>
              {payment === "transfer" && proof ? (
                <img
                  src={proof.dataUrl}
                  alt="صورة التحويل"
                  style={{ width: 140, borderRadius: 12, marginTop: 8 }}
                />
              ) : null}
            </div>
            <div className="btns" style={{ marginTop: "1.25rem" }}>
              <Button variant="ghost" onClick={() => setModalOpen(false)}>
                إلغاء
              </Button>
              <Button onClick={confirmBooking}>تأكيد الحجز</Button>
            </div>
          </>
        )}
      </Modal>
      <Toast open={toast.open} message={toast.message} />
    </div>
  );
}
