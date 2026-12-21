import React, { useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Col,
  Form,
  InputGroup,
  Modal,
  Row,
  Spinner,
} from 'react-bootstrap';
import {
  FILMING_FEE,
  REFEREE_FEE,
  formatHourLabel,
} from '../data/pitchesData';
import { calculateBookingPrice } from '../utils/bookingEngine';
import TacticalPitchView from './TacticalPitchView';

function shrinkImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة الصورة'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('الملف ليس صورة صالحة'));
      img.onload = () => {
        const maxSide = 1000;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        let dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        if (dataUrl.length > 800000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.45);
        }
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function BookingDetailsModal({
  container,
  show,
  slot,
  pitch,
  user,
  initialOptions,
  isSubmitting,
  bookingError,
  onHide,
  onConfirmBooking,
  onSendMessage,
  onRequireLoginForChat,
}) {
  const [hasReferee, setHasReferee] = useState(false);
  const [isFilmed, setIsFilmed] = useState(false);
  const [bookingType, setBookingType] = useState('full');
  const [paymentMethod, setPaymentMethod] = useState('transfer');
  const [proof, setProof] = useState(null);
  const [proofBusy, setProofBusy] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  useEffect(() => {
    if (slot) {
      setHasReferee(
        initialOptions?.hasReferee !== undefined
          ? initialOptions.hasReferee
          : slot.hasReferee
      );
      setIsFilmed(
        initialOptions?.isFilmed !== undefined
          ? initialOptions.isFilmed
          : slot.isFilmed
      );
      setBookingType(
        initialOptions?.bookingType ||
          (slot.status === 'needs_players' ? 'join_spot' : 'full')
      );
      setPaymentMethod(initialOptions?.paymentMethod || 'transfer');
      setProof(null);
      setCopiedPhone(false);
      setSelectedPlayer(null);
    }
  }, [slot, initialOptions]);

  if (!slot || !pitch) return null;

  const isBooked = slot.status === 'booked';
  const ownerPhone = slot.ownerPhone || pitch.ownerPhone || '';
  // انضمام لتقسيمة مفتوحة: الحكم والتصوير بيتقفلوا على اختيارات صاحب الحجز
  const extrasLocked = bookingType === 'join_spot' && slot.status === 'needs_players';
  const remainingPlayers = Math.max(0, slot.totalCapacity - (slot.joinedPlayers?.length || 0));
  // السعر جاي من السيرفر (سعر الملعب بعد قواعد التسعير الديناميكي بتاعة صاحب الملعب)
  const pricing = calculateBookingPrice({
    format: slot.format,
    startHour: slot.startHour,
    hasReferee,
    isFilmed,
    customBasePrice: slot.hourlyPrice ?? slot.price,
  });

  // لينك خرائط حقيقي: mapUrl، أو الإحداثيات، أو اسم الملعب وعنوانه
  const mapsUrl = (() => {
    const direct = String(pitch.mapUrl || '').trim();
    if (/^https?:\/\//i.test(direct)) return direct;
    const lat = Number(pitch.coordinates?.lat);
    const lng = Number(pitch.coordinates?.lng);
    if (Number.isFinite(lat) && Number.isFinite(lng) && (lat || lng)) {
      return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    }
    const query = [pitch.name, pitch.address, pitch.governorate].filter(Boolean).join(' ');
    return query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : '';
  })();

  const proofMissing = paymentMethod === 'transfer' && !isBooked && !proof;

  const handleCopyPhone = () => {
    if (!ownerPhone) return;
    navigator.clipboard?.writeText(ownerPhone).catch(() => {});
    setCopiedPhone(true);
    window.setTimeout(() => setCopiedPhone(false), 2500);
  };

  const handleProofFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProofBusy(true);
    try {
      const dataUrl = await shrinkImage(file);
      setProof({ dataUrl, name: file.name });
    } catch {
      setProof(null);
    } finally {
      setProofBusy(false);
    }
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    if (!user) {
      onRequireLoginForChat({ slotId: slot.id, hasReferee, isFilmed, bookingType });
      return;
    }
    onSendMessage(slot.id, trimmed);
    setChatInput('');
  };

  return (
    <Modal
      container={container}
      show={show}
      onHide={onHide}
      size="xl"
      centered
      className="stadium-modal"
      aria-labelledby="booking-details-title"
    >
      <Modal.Header closeButton>
        <Modal.Title id="booking-details-title" className="d-flex flex-wrap align-items-center gap-2 fs-5">
          <i className="bi bi-trophy-fill text-warning" />
          <span>{pitch.name}</span>
          <Badge bg="success">{pricing.formatLabel}</Badge>
          <Badge bg={pricing.period === 'evening' ? 'warning' : 'info'} text="dark">
            {pricing.period === 'evening' ? '🌙 مسائي' : '☀️ صباحي'}
          </Badge>
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-3 p-md-4">
        {bookingError && (
          <Alert variant="danger" className="d-flex align-items-center gap-2 fw-bold" role="alert">
            <i className="bi bi-exclamation-triangle-fill fs-5" />
            <span>{bookingError}</span>
          </Alert>
        )}

        <Row className="g-4">
          {/* Right Column in RTL: Location, Tactical Pitch, Players Accounts, Match Chat */}
          <Col lg={7} className="d-flex flex-column gap-3">
            {/* Location Box */}
            <div className="p-3 rounded-3" style={{ background: 'rgba(4, 18, 10, 0.78)', border: '1px solid rgba(255,255,255,0.14)' }}>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <div className="fw-bold text-white">
                  <i className="bi bi-geo-alt-fill text-danger ms-2" />
                  لوكيشن الملعب
                </div>
                {mapsUrl ? (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm btn-outline-success"
                  >
                    <i className="bi bi-map ms-1" />
                    فتح على Google Maps
                  </a>
                ) : null}
              </div>
              <div className="text-white-50 small">
                {pitch.governorate} — {pitch.address}
              </div>
              <div className="d-flex flex-wrap gap-3 mt-2 small text-info">
                <span>
                  <i className="bi bi-calendar-event ms-1" />
                  التاريخ: {slot.dateStr}
                </span>
                <span>
                  <i className="bi bi-clock ms-1" />
                  من {formatHourLabel(slot.startHour)} إلى {formatHourLabel(slot.endHour)}
                </span>
              </div>
            </div>

            {/* Tactical Pitch + Needed Players Count */}
            <TacticalPitchView
              totalCapacity={slot.totalCapacity}
              joinedPlayers={slot.joinedPlayers}
            />

            {/* Joined Player Accounts */}
            <div className="p-3 rounded-3" style={{ background: 'rgba(4, 18, 10, 0.78)', border: '1px solid rgba(255,255,255,0.14)' }}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h4 className="h6 fw-bold text-white mb-0">
                  <i className="bi bi-people-fill text-success ms-2" />
                  أكونتات الأفراد في الحجز ({slot.joinedPlayers.length})
                </h4>
                {remainingPlayers > 0 && (
                  <Badge bg="warning" text="dark">
                    محتاجين {remainingPlayers} فرد
                  </Badge>
                )}
              </div>

              {slot.joinedPlayers.length === 0 ? (
                <div className="text-white-50 small py-2">
                  لسه مفيش لاعيبة منضمين — احجز الموعد وكن أول من يفتح التقسيمة!
                </div>
              ) : (
                <div className="d-flex flex-wrap gap-2">
                  {slot.joinedPlayers.map((player) => (
                    <button
                      type="button"
                      key={player.id}
                      className="player-chip d-flex align-items-center gap-2 text-end border-0 text-white"
                      onClick={() => setSelectedPlayer(player)}
                    >
                      <span
                        className="avatar-circle text-white"
                        style={{ backgroundColor: player.avatarBg || '#16a34a' }}
                      >
                        {player.name.slice(0, 2)}
                      </span>
                      <div>
                        <div className="fw-bold small lh-sm">{player.name}</div>
                        <div className="text-info" style={{ fontSize: '0.72rem' }}>
                          {player.handle} · {player.position}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {selectedPlayer && (
                <Alert variant="dark" className="mt-2 mb-0 py-2 px-3 small bg-black bg-opacity-50 text-white border-success border-opacity-50 d-flex justify-content-between align-items-center">
                  <div>
                    <strong className="text-success">{selectedPlayer.name}</strong> ({selectedPlayer.handle}) — المركز: {selectedPlayer.position} · التقييم: ⭐ {selectedPlayer.rating} · لعب {selectedPlayer.matchesPlayed} ماتش
                  </div>
                  <Button
                    variant="link"
                    size="sm"
                    className="text-white-50 p-0 text-decoration-none"
                    onClick={() => setSelectedPlayer(null)}
                  >
                    إغلاق
                  </Button>
                </Alert>
              )}
            </div>

            {/* Live Match Group Chat */}
            <div className="p-3 rounded-3" style={{ background: 'rgba(4, 18, 10, 0.78)', border: '1px solid rgba(255,255,255,0.14)' }}>
              <h4 className="h6 fw-bold text-white mb-2">
                <i className="bi bi-chat-dots-fill text-warning ms-2" />
                شات لعيبة الحجز (تنظيم التيشيرتات والماتش)
              </h4>

              <div className="match-chat-scroll d-flex flex-column gap-2 mb-2" data-testid="match-chat-messages">
                {slot.chatMessages.map((msg) => {
                  const isMe = user && msg.senderHandle === user.handle;
                  return (
                    <div
                      key={msg.id}
                      className={`chat-bubble ${isMe ? 'chat-bubble-me' : 'chat-bubble-other'}`}
                    >
                      <div className="d-flex justify-content-between align-items-center gap-3 mb-1">
                        <span className="fw-bold" style={{ fontSize: '0.78rem' }}>
                          {msg.senderName}{' '}
                          <span className="opacity-75">{msg.senderHandle}</span>
                        </span>
                        <span className="opacity-75" style={{ fontSize: '0.7rem' }}>
                          {msg.time}
                        </span>
                      </div>
                      <div>{msg.text}</div>
                    </div>
                  );
                })}
              </div>

              <Form onSubmit={handleChatSubmit}>
                <InputGroup size="sm">
                  <Form.Control
                    type="text"
                    className="turf-input"
                    placeholder={
                      user
                        ? 'اكتب رسالة لكل الأفراد في الحجز...'
                        : 'اكتب رسالتك (هتحتاج تسجل دخولك)...'
                    }
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    aria-label="رسالة الشات"
                  />
                  <Button type="submit" variant="success">
                    <i className="bi bi-send-fill ms-1" />
                    إرسال
                  </Button>
                </InputGroup>
              </Form>
            </div>
          </Col>

          {/* Left Column in RTL: Options, Referee, Filming, Detailed Price Breakdown & Confirm */}
          <Col lg={5} className="d-flex flex-column gap-3">
            <div className="p-3 rounded-3 h-100 d-flex flex-column justify-content-between" style={{ background: 'rgba(6, 26, 15, 0.92)', border: '1.5px solid rgba(74, 222, 128, 0.3)' }}>
              <div>
                <h4 className="h6 fw-bold text-white mb-3 pb-2 border-bottom border-secondary border-opacity-25">
                  <i className="bi bi-receipt-cutoff text-success ms-2" />
                  تفاصيل الحجز والتسعير
                </h4>

                {/* Booking Type if slot already needs players */}
                {slot.status === 'needs_players' && (
                  <div className="mb-3 p-2 rounded-2" style={{ background: 'rgba(250, 204, 21, 0.08)', border: '1px solid rgba(250, 204, 21, 0.3)' }}>
                    <div className="small fw-bold text-warning mb-2">طريقة الحجز:</div>
                    <Form.Check
                      type="radio"
                      id="mode-join-spot"
                      name="bookingType"
                      label={`انضمام كلاعب واحد (${pricing.perPlayerPrice} ج.م نصيب الفرد)`}
                      checked={bookingType === 'join_spot'}
                      onChange={() => {
                        setBookingType('join_spot');
                        // الانضمام بيمشي على اختيارات صاحب الحجز: حكم وتصوير زي ما هما
                        setHasReferee(Boolean(slot.hasReferee));
                        setIsFilmed(Boolean(slot.isFilmed));
                      }}
                      className="small mb-1"
                    />
                    <Form.Check
                      type="radio"
                      id="mode-full-lock"
                      name="bookingType"
                      label={`حجز وقفل الموعد بالكامل (${pricing.totalPrice} ج.م)`}
                      checked={bookingType === 'full'}
                      onChange={() => setBookingType('full')}
                      className="small"
                    />
                  </div>
                )}

                {/* Paid Add-ons */}
                <div className="d-flex flex-column gap-2 mb-3">
                  <div className="p-2 rounded-2 d-flex justify-content-between align-items-center" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <Form.Check
                      type="switch"
                      id="modal-referee-switch"
                      label={
                        <span>
                          <strong>طالبين حكم رسمي</strong>
                          <span className="d-block small text-white-50">حكم ساحة معتمد لإدارة المباراة</span>
                        </span>
                      }
                      checked={hasReferee}
                      disabled={isBooked || extrasLocked}
                      onChange={(e) => setHasReferee(e.target.checked)}
                    />
                    <Badge bg={hasReferee ? 'info' : 'secondary'} text={hasReferee ? 'dark' : 'light'}>
                      +{REFEREE_FEE} ج.م
                    </Badge>
                  </div>

                  <div className="p-2 rounded-2 d-flex justify-content-between align-items-center" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <Form.Check
                      type="switch"
                      id="modal-filmed-switch"
                      label={
                        <span>
                          <strong>الحجز ده متصور 🎥</strong>
                          <span className="d-block small text-white-50">تصوير كامل + مونتاج ملخص أهداف</span>
                        </span>
                      }
                      checked={isFilmed}
                      disabled={isBooked || extrasLocked}
                      onChange={(e) => setIsFilmed(e.target.checked)}
                    />
                    <Badge bg={isFilmed ? 'primary' : 'secondary'}>
                      +{FILMING_FEE} ج.م
                    </Badge>
                  </div>
                </div>

                {/* Owner Transfer Phone & Payment Method */}
                <div
                  className="p-3 rounded-3 mb-3"
                  style={{
                    background: 'rgba(16, 185, 129, 0.1)',
                    border: '1.5px solid rgba(52, 211, 153, 0.45)',
                  }}
                >
                  <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                    <span className="small fw-bold text-success">
                      <i className="bi bi-phone-vibrate-fill ms-1" />
                      رقم هاتف صاحب الملعب لتحويل الحجز
                    </span>
                    {ownerPhone && (
                      <Button
                        type="button"
                        size="sm"
                        variant={copiedPhone ? 'success' : 'outline-success'}
                        onClick={handleCopyPhone}
                      >
                        {copiedPhone ? 'تم النسخ ✓' : 'نسخ الرقم'}
                      </Button>
                    )}
                  </div>
                  <div
                    className="fs-5 fw-black text-white my-1"
                    dir="ltr"
                    data-testid="modal-owner-phone"
                    style={{ letterSpacing: '0.5px' }}
                  >
                    {ownerPhone || 'غير مسجل'}
                  </div>
                  <div className="small text-white-50 mb-2">
                    حوّل قيمة الحجز (فودافون كاش / إنستاباي) على الرقم الموضح أعلاه ثم أكمل تأكيد الحجز.
                  </div>

                  <div className="d-flex flex-wrap gap-3 small mt-2 pt-2 border-top border-secondary border-opacity-25">
                    <Form.Check
                      type="radio"
                      id="pay-transfer"
                      name="paymentMethod"
                      label="تحويل على رقم صاحب الملعب"
                      checked={paymentMethod === 'transfer'}
                      disabled={isBooked}
                      onChange={() => setPaymentMethod('transfer')}
                    />
                    <Form.Check
                      type="radio"
                      id="pay-cash"
                      name="paymentMethod"
                      label="كاش في الملعب"
                      checked={paymentMethod === 'cash'}
                      disabled={isBooked}
                      onChange={() => setPaymentMethod('cash')}
                    />
                  </div>

                  {paymentMethod === 'transfer' && !isBooked && (
                    <div className="mt-2">
                      <Form.Label htmlFor="slot-transfer-proof" className="small text-white-50 mb-1">
                        إيصال التحويل (مطلوب):
                      </Form.Label>
                      <Form.Control
                        id="slot-transfer-proof"
                        type="file"
                        size="sm"
                        accept="image/*"
                        className="turf-input"
                        disabled={proofBusy}
                        onChange={handleProofFile}
                      />
                      {proof && (
                        <div className="d-flex align-items-center gap-2 mt-2 small text-success">
                          <img
                            src={proof.dataUrl}
                            alt="إيصال التحويل"
                            style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 8 }}
                          />
                          <span>{proof.name}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Detailed Breakdown */}
                <div className="p-3 rounded-3 mb-3" style={{ background: 'rgba(2, 12, 6, 0.85)', border: '1px solid rgba(255,255,255,0.12)' }}>
                  <div className="d-flex justify-content-between small mb-2">
                    <span className="text-white-50">
                      سعر ملعب {pricing.formatLabel} ({pricing.periodLabel}):
                    </span>
                    <span className="fw-bold">{pricing.basePrice} ج.م</span>
                  </div>
                  <div className="d-flex justify-content-between small mb-2">
                    <span className="text-white-50">حكم المباراة:</span>
                    <span className={hasReferee ? 'text-info fw-bold' : 'text-white-50'}>
                      {hasReferee ? `+${pricing.refereeFee} ج.م` : 'بدون حكم (0 ج.م)'}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between small mb-2">
                    <span className="text-white-50">تصوير المباراة:</span>
                    <span className={isFilmed ? 'text-primary fw-bold' : 'text-white-50'}>
                      {isFilmed ? `+${pricing.filmingFee} ج.م` : 'بدون تصوير (0 ج.م)'}
                    </span>
                  </div>
                  <hr className="border-secondary border-opacity-50 my-2" />
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="fw-bold fs-6">إجمالي الماتش:</span>
                    <span className="fw-black fs-4 text-success" data-testid="modal-total-price">
                      {pricing.totalPrice} ج.م
                    </span>
                  </div>
                  <div className="d-flex justify-content-between small text-warning mt-1">
                    <span>حاسبة القطة (للفرد الواحد من {pricing.totalPlayers}):</span>
                    <span className="fw-bold">{pricing.perPlayerPrice} ج.م / فرد</span>
                  </div>
                </div>
              </div>

              <div className="d-flex flex-column gap-2">
                {!user && (
                  <Alert variant="warning" className="py-2 px-3 small mb-1">
                    <i className="bi bi-person-lock ms-1" />
                    مش مسجل دخول؟ اضغط تأكيد الحجز وهنحولك للـ Login ونرجعك لنفس الموعد تلقائياً.
                  </Alert>
                )}

                {proofMissing && (
                  <Alert variant="warning" className="py-2 px-3 small mb-1">
                    <i className="bi bi-receipt ms-1" />
                    ارفع صورة إيصال التحويل الأول، أو اختار «كاش في الملعب».
                  </Alert>
                )}

                <Button
                  variant={isBooked ? 'secondary' : 'success'}
                  size="lg"
                  className="fw-bold w-100"
                  disabled={isSubmitting || isBooked || proofMissing}
                  data-testid="confirm-booking-btn"
                  onClick={() => {
                    if (paymentMethod === 'transfer' && !proof) return;
                    onConfirmBooking({
                      slotId: slot.id,
                      hasReferee,
                      isFilmed,
                      bookingType,
                      paymentMethod,
                      proofImage: paymentMethod === 'transfer' ? proof?.dataUrl || '' : '',
                      proofName: paymentMethod === 'transfer' ? proof?.name || '' : '',
                    });
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <Spinner size="sm" animation="border" className="ms-2" />
                      جاري تأكيد الحجز...
                    </>
                  ) : isBooked ? (
                    'الموعد اتحجز ومقفل'
                  ) : bookingType === 'join_spot' && slot.status === 'needs_players' ? (
                    `تأكيد الانضمام (${pricing.perPlayerPrice} ج.م)`
                  ) : (
                    `تأكيد حجز الملعب (${pricing.totalPrice} ج.م)`
                  )}
                </Button>
              </div>
            </div>
          </Col>
        </Row>
      </Modal.Body>
    </Modal>
  );
}
