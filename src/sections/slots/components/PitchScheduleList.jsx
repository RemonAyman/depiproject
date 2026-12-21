import React from 'react';
import { Badge, Col, Row } from 'react-bootstrap';
import { formatHourLabel } from '../data/pitchesData';
import { calculateBookingPrice, isPastSlot } from '../utils/bookingEngine';

export default function PitchScheduleList({
  pitches,
  slots,
  myBookingSlotIds,
  onSelectSlot,
}) {
  if (pitches.length === 0) {
    return (
      <div className="turf-panel p-5 text-center">
        <i className="bi bi-emoji-frown display-5 text-warning d-block mb-3" />
        <h3 className="h5 fw-bold text-white">مفيش ملاعب مطابقة للفلاتر دي حالياً</h3>
        <p className="text-white-50 mb-0">
          جرّب تغير المحافظة أو الوقت أو تضغط على "إعادة ضبط" لعرض كل المواعيد.
        </p>
      </div>
    );
  }

  return (
    <section aria-label="الملاعب والمواعيد المتاحة">
      <div className="d-flex flex-column gap-4">
        {pitches.map((pitch) => {
          const pitchSlots = slots.filter((s) => s.pitchId === pitch.id);
          if (pitchSlots.length === 0) return null;

          return (
            <article key={pitch.id} className="turf-card p-3 p-md-4">
              {/* Pitch Header */}
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-3 mb-3 border-bottom border-secondary border-opacity-25">
                <div>
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                    <h3 className="h5 fw-bold text-white mb-0">
                      <i className="bi bi-geo-alt-fill text-success ms-1" />
                      {pitch.name}
                    </h3>
                    <Badge bg="success" className="bg-opacity-75">
                      {pitch.governorate}
                    </Badge>
                    <Badge bg="warning" text="dark">
                      <i className="bi bi-star-fill ms-1" />
                      {pitch.rating}
                    </Badge>
                  </div>
                  <div className="text-white-50 small mb-2">{pitch.address}</div>
                  <div className="d-flex flex-wrap gap-2 small">
                    <Badge bg="dark" className="border border-secondary border-opacity-50">
                      <i className="bi bi-layers ms-1 text-success" />
                      {pitch.surface}
                    </Badge>
                    <Badge bg="dark" className="border border-secondary border-opacity-50">
                      <i className="bi bi-lightbulb ms-1 text-warning" />
                      {pitch.floodlights}
                    </Badge>
                    {pitch.ownerPhone && (
                      <Badge bg="success" className="bg-opacity-75" data-testid={`pitch-phone-${pitch.id}`}>
                        <i className="bi bi-telephone-fill ms-1" />
                        رقم التحويل: <span dir="ltr">{pitch.ownerPhone}</span>
                      </Badge>
                    )}
                    {(pitch.amenities || []).map((a) => (
                      <Badge
                        key={a}
                        bg="dark"
                        className="border border-success border-opacity-25 text-white-50"
                      >
                        {a}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {/* Slots Grid for Selected Day */}
              <Row className="g-3">
                {pitchSlots.map((slot) => {
                  const isBooked = slot.status === 'booked';
                  const isNeedsPlayers = slot.status === 'needs_players';
                  const isMine = myBookingSlotIds.has(slot.id);
                  // الموعد اللي ساعته عدّت مايتعرضش كإنه متاح — بيتقفل ويتقرأ «انتهى»
                  const isPast = slot.isPast === true || isPastSlot(slot.dateStr, slot.startHour);
                  const isLocked = isBooked || isPast;
                  const remainingPlayers = Math.max(
                    0,
                    slot.totalCapacity - slot.joinedPlayers.length
                  );
                  const pricing = calculateBookingPrice({
                    format: slot.format,
                    startHour: slot.startHour,
                    hasReferee: slot.hasReferee,
                    isFilmed: slot.isFilmed,
                    // سعر الساعة من السيرفر (سعر الملعب + قواعد التسعير بتاعة صاحب الملعب)
                    customBasePrice: slot.hourlyPrice ?? slot.price,
                  });
                  const slotPhone = slot.ownerPhone || pitch.ownerPhone || '';

                  const slotClass = isBooked
                    ? 'slot-booked'
                    : isPast
                    ? 'slot-past'
                    : isNeedsPlayers
                    ? 'slot-needs-players'
                    : 'slot-available';

                  return (
                    <Col key={slot.id} xs={12} md={6} xl={4}>
                      <button
                        type="button"
                        disabled={isLocked}
                        aria-disabled={isLocked}
                        data-testid={`slot-card-${slot.id}`}
                        className={`slot-btn ${slotClass}`}
                        onClick={() => {
                          if (!isLocked) onSelectSlot(slot);
                        }}
                      >
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="fw-bold fs-6 text-white">
                            <i className="bi bi-clock ms-1 text-success" />
                            {formatHourLabel(slot.startHour)} - {formatHourLabel(slot.endHour)}
                          </span>

                          {isBooked ? (
                            <Badge bg="danger">
                              {isMine ? 'حجزك (مقفل) ✓' : 'محجوز'}
                            </Badge>
                          ) : isPast ? (
                            <Badge bg="secondary">انتهى</Badge>
                          ) : isNeedsPlayers ? (
                            <Badge bg="warning" text="dark" className="pulse-needed">
                              فاضل {remainingPlayers} لاعيبة
                            </Badge>
                          ) : (
                            <Badge bg="success">متاح</Badge>
                          )}
                        </div>

                        <div className="d-flex flex-wrap align-items-center gap-1 mb-2 small">
                          <Badge bg="dark" className="border border-light border-opacity-25">
                            {pricing.formatLabel}
                          </Badge>
                          <Badge
                            bg={pricing.period === 'evening' ? 'warning' : 'info'}
                            text="dark"
                          >
                            {pricing.period === 'evening' ? '🌙 مسائي' : '☀️ صباحي'}
                          </Badge>
                          {slot.hasReferee && (
                            <Badge bg="info" text="dark">
                              <i className="bi bi-whistle ms-1" />
                              بحكم
                            </Badge>
                          )}
                          {slot.isFilmed && (
                            <Badge bg="primary">
                              <i className="bi bi-camera-video ms-1" />
                              متصور
                            </Badge>
                          )}
                        </div>

                        {slotPhone && (
                          <div
                            className="d-flex align-items-center gap-1 small text-info mb-2"
                            data-testid={`slot-phone-${slot.id}`}
                          >
                            <i className="bi bi-telephone-forward-fill" />
                            <span>تحويل الحجز:</span>
                            <strong dir="ltr">{slotPhone}</strong>
                          </div>
                        )}

                        <div className="d-flex justify-content-between align-items-center pt-2 border-top border-light border-opacity-10">
                          <div className="price-scoreboard">
                            <span className="fw-bold text-success">{pricing.totalPrice} ج.م</span>
                            <span className="text-white-50" style={{ fontSize: '0.75rem' }}>
                              ({pricing.perPlayerPrice} ج.م/فرد)
                            </span>
                          </div>

                          <span className="small fw-semibold">
                            {isBooked ? (
                              <span className="text-secondary">
                                <i className="bi bi-lock-fill ms-1" />
                                غير قابل للاختيار
                              </span>
                            ) : isPast ? (
                              <span className="text-secondary">
                                <i className="bi bi-clock-history ms-1" />
                                الموعد عدّى
                              </span>
                            ) : isNeedsPlayers ? (
                              <span className="text-warning">
                                اضغط للتفاصيل والشات <i className="bi bi-arrow-left" />
                              </span>
                            ) : (
                              <span className="text-success">
                                احجز وتخصيص <i className="bi bi-arrow-left" />
                              </span>
                            )}
                          </span>
                        </div>
                      </button>
                    </Col>
                  );
                })}
              </Row>
            </article>
          );
        })}
      </div>
    </section>
  );
}
