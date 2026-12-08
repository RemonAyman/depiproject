import React from 'react';
import { Alert, Badge, Form } from 'react-bootstrap';

export default function DaysBar({
  weekDays,
  yesterdayDay,
  selectedDate,
  todayStr,
  dateError,
  onSelectDate,
  onManualDateChange,
}) {
  return (
    <section className="turf-panel p-3 p-md-4 mb-4" aria-label="أيام الأسبوع">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <div>
          <h2 className="h5 fw-bold mb-1 text-white">
            <i className="bi bi-calendar-week text-success ms-2" />
            اختر يوم المباراة
          </h2>
          <p className="text-white-50 small mb-0">
            اضغط على أي يوم من أيام الأسبوع لعرض الملاعب والمواعيد المتاحة تحته فوراً
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <Form.Label htmlFor="custom-date-picker" className="small text-white-50 mb-0 text-nowrap">
            أو اختر تاريخ محدد:
          </Form.Label>
          <Form.Control
            id="custom-date-picker"
            type="date"
            size="sm"
            className="turf-input"
            value={selectedDate}
            min={todayStr}
            onChange={(e) => onManualDateChange(e.target.value)}
            aria-label="تاريخ الحجز"
          />
        </div>
      </div>

      {dateError && (
        <Alert variant="danger" className="py-2 px-3 mb-3 d-flex align-items-center gap-2" role="alert">
          <i className="bi bi-exclamation-octagon-fill" />
          <span>{dateError}</span>
        </Alert>
      )}

      <div className="d-flex gap-2 overflow-auto pb-2" role="tablist" aria-label="أيام الأسبوع المتاحة">
        {/* Past day shown disabled to demonstrate past-date rule clearly */}
        <button
          type="button"
          className="day-pill past-day flex-shrink-0"
          disabled
          title="تاريخ في الماضي ممنوع الحجز فيه"
          aria-disabled="true"
        >
          <div className="small text-secondary">{yesterdayDay.dayName}</div>
          <div className="fw-bold small">{yesterdayDay.formattedDate}</div>
          <Badge bg="secondary" className="mt-1" style={{ fontSize: '0.68rem' }}>
            ماضي (ممنوع)
          </Badge>
        </button>

        {weekDays.map((day) => {
          const isActive = selectedDate === day.dateStr;
          return (
            <button
              key={day.dateStr}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`day-pill flex-shrink-0 ${isActive ? 'active' : ''}`}
              onClick={() => onSelectDate(day.dateStr)}
            >
              <div className="fw-bold">{day.dayName}</div>
              <div className="small opacity-75">{day.formattedDate}</div>
              {day.isToday && (
                <Badge bg={isActive ? 'light' : 'success'} text={isActive ? 'dark' : 'light'} className="mt-1" style={{ fontSize: '0.68rem' }}>
                  اليوم
                </Badge>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
