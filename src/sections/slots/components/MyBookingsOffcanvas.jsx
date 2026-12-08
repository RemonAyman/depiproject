import React from 'react';
import { Badge, Button, Offcanvas } from 'react-bootstrap';
import { FORMATS, PITCHES, formatHourLabel } from '../data/pitchesData';

export default function MyBookingsOffcanvas({
  show,
  bookings,
  onHide,
  onOpenSlotChat,
}) {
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
        <Offcanvas.Title className="fw-bold">
          <i className="bi bi-ticket-perforated-fill text-warning ms-2" />
          حجوزاتي ({bookings.length})
        </Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body className="d-flex flex-column gap-3">
        {bookings.length === 0 ? (
          <div className="text-center text-white-50 my-auto py-5">
            <i className="bi bi-calendar-x display-5 d-block mb-3 text-secondary" />
            <p className="mb-1 fw-semibold text-white">لسه معندكش حجوزات مؤكدة</p>
            <p className="small mb-0">
              اختر اليوم والملعب واضغط "تأكيد الحجز" وهتلاقي تذكرتك هنا فوراً.
            </p>
          </div>
        ) : (
          bookings.map((booking) => {
            const pitch = PITCHES.find((p) => p.id === booking.pitchId);
            const formatObj = FORMATS.find((f) => f.id === booking.format);
            return (
              <div
                key={booking.id}
                data-testid={`my-booking-${booking.slotId}`}
                className="p-3 rounded-3"
                style={{
                  background: 'rgba(4, 18, 10, 0.85)',
                  border: '1.5px solid rgba(34, 197, 94, 0.4)',
                }}
              >
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <Badge bg="success">تذكرة #{booking.id}</Badge>
                  <span className="fw-bold text-warning">{booking.totalPrice} ج.م</span>
                </div>

                <h5 className="h6 fw-bold text-white mb-1">{pitch?.name}</h5>
                <div className="small text-white-50 mb-2">
                  <i className="bi bi-geo-alt ms-1 text-success" />
                  {pitch?.governorate} — {pitch?.address}
                </div>

                <div className="d-flex flex-wrap gap-1 mb-2 small">
                  <Badge bg="dark" className="border border-light border-opacity-25">
                    {booking.dateStr}
                  </Badge>
                  <Badge bg="dark" className="border border-light border-opacity-25">
                    {formatHourLabel(booking.startHour)} - {formatHourLabel(booking.endHour)}
                  </Badge>
                  <Badge bg="secondary">{formatObj?.label}</Badge>
                  <Badge bg={booking.periodLabel === 'مسائي' ? 'warning' : 'info'} text="dark">
                    {booking.periodLabel}
                  </Badge>
                  {booking.hasReferee && <Badge bg="info" text="dark">بحكم</Badge>}
                  {booking.isFilmed && <Badge bg="primary">متصور 🎥</Badge>}
                </div>

                <Button
                  variant="outline-success"
                  size="sm"
                  className="w-100 mt-1"
                  onClick={() => {
                    onHide();
                    onOpenSlotChat(booking.slotId);
                  }}
                >
                  <i className="bi bi-chat-dots ms-1" />
                  فتح تفاصيل الماتش والشات
                </Button>
              </div>
            );
          })
        )}
      </Offcanvas.Body>
    </Offcanvas>
  );
}
