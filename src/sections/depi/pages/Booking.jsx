import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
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
              error={error}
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

            <div style={{ marginTop: "1.25rem" }}>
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
                    </p>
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
