import React, { useState } from 'react';
import { Alert, Button, Form, Modal } from 'react-bootstrap';

export default function LoginModal({
  show,
  hasPendingBooking,
  onHide,
  onLoginSuccess,
}) {
  const [name, setName] = useState('محمد صلاح');
  const [phone, setPhone] = useState('01012345678');
  const [position, setPosition] = useState('مهاجم');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const cleanHandle =
      '@' +
      name
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '_')
        .replace(/[^\w\u0600-\u06FF]/g, '')
        .slice(0, 14);

    onLoginSuccess({
      id: `user-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      position,
      handle: cleanHandle || '@player',
    });
  };

  return (
    <Modal show={show} onHide={onHide} centered className="stadium-modal">
      <Modal.Header closeButton>
        <Modal.Title className="fs-5 fw-bold">
          <i className="bi bi-person-badge text-success ms-2" />
          تسجيل الدخول لحجز الملعب
        </Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {hasPendingBooking && (
            <Alert variant="info" className="small py-2">
              <i className="bi bi-arrow-return-left ms-1" />
              <strong>ملحوظة:</strong> بعد تسجيل الدخول هترجع فوراً لنفس الموعد اللي اخترته عشان تكمل حجزك.
            </Alert>
          )}

          <Form.Group className="mb-3">
            <Form.Label className="small text-white-50">اسم اللاعب</Form.Label>
            <Form.Control
              type="text"
              className="turf-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="مثال: محمد صلاح"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="small text-white-50">رقم الموبايل</Form.Label>
            <Form.Control
              type="tel"
              className="turf-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-2">
            <Form.Label className="small text-white-50">مركزك في الملعب</Form.Label>
            <Form.Select
              className="turf-select"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
            >
              <option value="حارس مرمى">حارس مرمى</option>
              <option value="مدافع">مدافع</option>
              <option value="وسط ملعب">وسط ملعب</option>
              <option value="جناح">جناح</option>
              <option value="مهاجم">مهاجم</option>
            </Form.Select>
          </Form.Group>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-light" onClick={onHide}>
            إلغاء
          </Button>
          <Button type="submit" variant="success" className="fw-bold">
            <i className="bi bi-box-arrow-in-left ms-1" />
            دخول والمتابعة
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
