import React, { useState } from 'react';
import { Badge, Button, Col, Collapse, Form, Row } from 'react-bootstrap';
import {
  FILMING_FEE,
  FORMATS,
  GOVERNORATES,
  REFEREE_FEE,
  formatHourLabel,
} from '../data/pitchesData';

const START_HOURS = [8, 10, 12, 14, 16, 17, 18, 20, 22];
const END_HOURS = [11, 13, 15, 17, 19, 21, 23];

export default function FiltersBar({
  filters,
  onFilterChange,
  onResetFilters,
  resultCount,
  governorates = GOVERNORATES,
}) {
  const [showPricingGuide, setShowPricingGuide] = useState(false);

  return (
    <section className="turf-panel p-3 p-md-4 mb-4" aria-label="فلاتر البحث عن الملعب">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div className="d-flex align-items-center gap-2">
          <h2 className="h5 fw-bold mb-0 text-white">
            <i className="bi bi-sliders2 text-warning ms-2" />
            فلاتر الملعب والمباراة
          </h2>
          <Badge bg="success" pill>
            {resultCount} موعد متاح للعرض
          </Badge>
        </div>

        <div className="d-flex gap-2">
          <Button
            variant="outline-warning"
            size="sm"
            onClick={() => setShowPricingGuide((prev) => !prev)}
            aria-expanded={showPricingGuide}
          >
            <i className="bi bi-cash-coin ms-1" />
            {showPricingGuide ? 'إخفاء جدول الأسعار' : 'عرض جدول الأسعار (صباحي/مسائي)'}
          </Button>
          <Button variant="outline-light" size="sm" onClick={onResetFilters}>
            <i className="bi bi-arrow-counterclockwise ms-1" />
            إعادة ضبط
          </Button>
        </div>
      </div>

      {/* Pricing Transparency Table */}
      <Collapse in={showPricingGuide}>
        <div className="mb-3 p-3 rounded-3" style={{ background: 'rgba(3, 16, 9, 0.85)', border: '1px solid rgba(250, 204, 21, 0.35)' }}>
          <div className="fw-bold text-warning mb-2 small">
            <i className="bi bi-info-circle ms-1" />
            أسعار الحجز حسب نوع الملعب والفترة (الصباحي قبل 5 م — المسائي من 5 م بكشافات الاستاد):
          </div>
          <Row className="g-2 small">
            {FORMATS.map((fmt) => (
              <Col key={fmt.id} xs={6} md={3}>
                <div className="p-2 rounded-2 h-100" style={{ background: 'rgba(15, 50, 28, 0.7)', border: '1px solid rgba(255,255,255,0.12)' }}>
                  <div className="fw-bold text-white">{fmt.label}</div>
                  <div className="text-info">☀️ صباحي: {fmt.morningPrice} ج.م</div>
                  <div className="text-warning">🌙 مسائي: {fmt.eveningPrice} ج.م</div>
                </div>
              </Col>
            ))}
          </Row>
          <div className="mt-2 d-flex flex-wrap gap-3 small text-white-50">
            <span>
              <Badge bg="info" text="dark" className="ms-1">+{REFEREE_FEE} ج.م</Badge>
              إضافة حكم رسمي للمباراة
            </span>
            <span>
              <Badge bg="primary" className="ms-1">+{FILMING_FEE} ج.م</Badge>
              تصوير المباراة بالكامل + ملخص أهداف HD
            </span>
          </div>
        </div>
      </Collapse>

      <Row className="g-3">
        {/* Format Filter */}
        <Col xs={12} sm={6} lg={3}>
          <Form.Label htmlFor="filter-format" className="small text-white-50 fw-semibold">
            تقسيمة الملعب
          </Form.Label>
          <Form.Select
            id="filter-format"
            className="turf-select"
            value={filters.format}
            onChange={(e) => onFilterChange('format', e.target.value)}
          >
            <option value="all">كل التقسيمات (5 / 7 / 8 / 11)</option>
            {FORMATS.map((fmt) => (
              <option key={fmt.id} value={fmt.id}>
                {fmt.label} ({fmt.morningPrice}–{fmt.eveningPrice} ج.م)
              </option>
            ))}
          </Form.Select>
        </Col>

        {/* Governorate Filter */}
        <Col xs={12} sm={6} lg={2}>
          <Form.Label htmlFor="filter-governorate" className="small text-white-50 fw-semibold">
            المحافظة
          </Form.Label>
          <Form.Select
            id="filter-governorate"
            className="turf-select"
            value={filters.governorate}
            onChange={(e) => onFilterChange('governorate', e.target.value)}
          >
            {governorates.map((gov) => (
              <option key={gov} value={gov === 'الكل' ? 'all' : gov}>
                {gov}
              </option>
            ))}
          </Form.Select>
        </Col>

        {/* Referee Filter */}
        <Col xs={6} sm={4} lg={2}>
          <Form.Label htmlFor="filter-referee" className="small text-white-50 fw-semibold">
            وجود حكم (+{REFEREE_FEE} ج.م)
          </Form.Label>
          <Form.Select
            id="filter-referee"
            className="turf-select"
            value={filters.referee}
            onChange={(e) => onFilterChange('referee', e.target.value)}
          >
            <option value="all">الكل (بحكم أو بدون)</option>
            <option value="yes">بحكم فقط</option>
            <option value="no">بدون حكم</option>
          </Form.Select>
        </Col>

        {/* Filming Filter */}
        <Col xs={6} sm={4} lg={2}>
          <Form.Label htmlFor="filter-filmed" className="small text-white-50 fw-semibold">
            تصوير المباراة (+{FILMING_FEE} ج.م)
          </Form.Label>
          <Form.Select
            id="filter-filmed"
            className="turf-select"
            value={filters.filmed}
            onChange={(e) => onFilterChange('filmed', e.target.value)}
          >
            <option value="all">الكل (متصور أو لأ)</option>
            <option value="yes">متصور فقط 🎥</option>
            <option value="no">غير متصور</option>
          </Form.Select>
        </Col>

        {/* Time Range + Period Filter */}
        <Col xs={12} sm={4} lg={3}>
          <Form.Label className="small text-white-50 fw-semibold">
            الوقت (من الساعة كام للساعة كام)
          </Form.Label>
          <div className="d-flex gap-2">
            <Form.Select
              aria-label="من الساعة"
              className="turf-select"
              value={filters.startHour}
              onChange={(e) => onFilterChange('startHour', e.target.value)}
            >
              <option value="all">من: الكل</option>
              {START_HOURS.map((h) => (
                <option key={h} value={h}>
                  من {formatHourLabel(h)}
                </option>
              ))}
            </Form.Select>

            <Form.Select
              aria-label="إلى الساعة"
              className="turf-select"
              value={filters.endHour}
              onChange={(e) => onFilterChange('endHour', e.target.value)}
            >
              <option value="all">إلى: الكل</option>
              {END_HOURS.map((h) => (
                <option key={h} value={h}>
                  إلى {formatHourLabel(h)}
                </option>
              ))}
            </Form.Select>
          </div>
        </Col>
      </Row>

      {/* Quick Period & Availability Chips */}
      <div className="d-flex flex-wrap align-items-center gap-2 mt-3 pt-2 border-top border-secondary border-opacity-25">
        <span className="small text-white-50 ms-1">تصفية سريعة:</span>
        {[
          { id: 'all', label: 'كل الفترات' },
          { id: 'morning', label: '☀️ صباحي (أوفر)' },
          { id: 'evening', label: '🌙 مسائي (كشافات)' },
        ].map((p) => (
          <Button
            key={p.id}
            size="sm"
            variant={filters.period === p.id ? 'success' : 'outline-secondary'}
            className="text-white"
            onClick={() => onFilterChange('period', p.id)}
          >
            {p.label}
          </Button>
        ))}

        <Form.Check
          type="switch"
          id="filter-needs-players"
          className="me-auto text-warning fw-semibold small"
          label="مواعيد محتاجة لاعيبة بس (كمل التقسيمة)"
          checked={filters.onlyNeedsPlayers}
          onChange={(e) => onFilterChange('onlyNeedsPlayers', e.target.checked)}
        />
      </div>
    </section>
  );
}
