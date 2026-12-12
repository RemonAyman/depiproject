import React, { useState } from 'react';
import { Badge, Button, Offcanvas } from 'react-bootstrap';

const STATUS_BADGE = {
  confirmed: { label: 'حجز مؤكد', bg: 'success' },
  pending_deposit: { label: 'في انتظار تأكيد التحويل', bg: 'warning', text: 'dark' },
  pending: { label: 'قيد المراجعة', bg: 'warning', text: 'dark' },
  cancelled: { label: 'ملغي', bg: 'danger' },
  completed: { label: 'مكتمل', bg: 'info', text: 'dark' },
};

export default function MyBookingsOffcanvas({
  show,
  bookings,
  onHide,
  onOpenSlotChat,
  onCancelBooking,
  onRefresh,
}) {
  const [copiedId, setCopiedId] = useState(null);

  const copyPhone = (id, phone) => {
    if (!phone) return;
    navigator.clipboard?.writeText(phone).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <Offcanvas
      show={show}
      onHide={onHide}
      placement="start"
      className="text-white"
      style={{
        background: 'linear-gradient(175deg, #061f11 0%, #0b331c 100%)',
        borderLeft: '2px solid rgba(74, 222, 128, 0.35)',
      }}
    >
      <Offcanvas.Header closeButton closeVariant="white" className="border-bottom border-secondary border-opacity-25">
        <Offcanvas.Title className="fw-bold d-flex align-items-center gap-2">
          <i className="bi bi-ticket-perforated-fill text-warning" />
          <span>حجوزاتي ({bookings.length})</span>
          {onRefresh && (
            <Button
              variant="outline-light"
              size="sm"
              className="py-0 px-2"
              onClick={onRefresh}
              title="تحديث الحجوزات"
            >
              <i className="bi bi-arrow-clockwise" />
            </Button>
          )}
        </Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body className="d-flex flex-column gap-3">
        {bookings.length === 0 ? (
          <div className="text-center text-white-50 my-auto py-5">
            <i className="bi bi-calendar-x display-5 d-block mb-3 text-secondary" />
            <p className="mb-1 fw-semibold text-white">لسه معندكش حجوزات</p>
            <p className="small mb-0">
              اختر اليوم والملعب والميعاد واضغط "تأكيد حجز الملعب" وهتلاقي تذكرتك هنا فوراً.
            </p>
          </div>
        ) : (
          bookings.map((booking) => {
            const statusCfg = STATUS_BADGE[booking.status] || STATUS_BADGE.confirmed;
            const isCancelled = booking.status === 'cancelled';

            return (
              <div
                key={booking.id}
                data-testid={`my-booking-${booking.slotId || booking.id}`}
                className="p-3 rounded-3"
                style={{
                  background: 'rgba(4, 18, 10, 0.85)',
                  border: isCancelled
                    ? '1.5px solid rgba(239, 68, 68, 0.45)'
                    : '1.5px solid rgba(34, 197, 94, 0.4)',
                }}
              >
                <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                  <Badge bg="dark" className="border border-light border-opacity-25">
                    #{booking.bookingCode || booking.id}
                  </Badge>
                  <Badge bg={statusCfg.bg} text={statusCfg.text}>
                    {statusCfg.label}
                  </Badge>
                </div>

                <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                  <h5 className="h6 fw-bold text-white mb-0">{booking.fieldName}</h5>
                  <span className="fw-bold text-warning text-nowrap">{booking.price} ج.م</span>
                </div>

                {booking.fieldWhere && (
                  <div className="small text-white-50 mb-2">
                    <i className="bi bi-geo-alt ms-1 text-success" />
                    {booking.fieldWhere}
                  </div>
                )}

                <div className="d-flex flex-wrap gap-1 mb-2 small">
                  <Badge bg="dark" className="border border-light border-opacity-25">
                    {booking.date}
                  </Badge>
                  <Badge bg="dark" className="border border-light border-opacity-25">
                    {booking.time}
                  </Badge>
                  <Badge bg="secondary">
                    {booking.paymentMethod === 'transfer' ? 'تحويل لصاحب الملعب' : 'كاش في الملعب'}
                  </Badge>
                  {booking.hasReferee && <Badge bg="info" text="dark">بحكم</Badge>}
                  {booking.isFilmed && <Badge bg="primary">متصور 🎥</Badge>}
                </div>

                {booking.ownerPhone && (
                  <div
                    className="p-2 rounded-2 mb-2 d-flex justify-content-between align-items-center small"
                    style={{
                      background: 'rgba(34, 197, 94, 0.12)',
                      border: '1px solid rgba(74, 222, 128, 0.25)',
                    }}
                  >
                    <div>
                      <span className="text-white-50">رقم التحويل: </span>
                      <strong dir="ltr" className="text-success">
                        {booking.ownerPhone}
                      </strong>
                    </div>
                    <Button
                      variant="outline-success"
                      size="sm"
                      className="py-0 px-2"
                      onClick={() => copyPhone(booking.id, booking.ownerPhone)}
                    >
                      {copiedId === booking.id ? 'تم ✓' : 'نسخ'}
                    </Button>
                  </div>
                )}

                <div className="d-flex gap-2 mt-2">
                  {booking.slotId && !isCancelled && (
                    <Button
                      variant="outline-success"
                      size="sm"
                      className="flex-fill"
                      onClick={() => {
                        onHide();
                        onOpenSlotChat(booking.slotId);
                      }}
                    >
                      <i className="bi bi-chat-dots ms-1" />
                      التفاصيل والشات
                    </Button>
                  )}
                  {!isCancelled && onCancelBooking && (
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => onCancelBooking(booking)}
                    >
                      إلغاء
                    </Button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </Offcanvas.Body>
    </Offcanvas>
  );
}
