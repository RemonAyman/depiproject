/**
 * Format an amount in Egyptian Pounds (ج.م).
 */
export function formatEGP(amount) {
  const num = Number(amount) || 0;
  return `${num.toLocaleString('ar-EG')} ج.م`;
}

/**
 * Format an integer hour (8..25) into an Arabic 12-hour label.
 * Hours 24 and 25 represent 12:00 AM and 1:00 AM of the next day.
 */
export function formatHour(hour) {
  const normalized = hour >= 24 ? hour - 24 : hour;
  if (normalized === 0) return '12:00 ص';
  if (normalized < 12) return `${normalized}:00 ص`;
  if (normalized === 12) return '12:00 م';
  return `${normalized - 12}:00 م`;
}

/**
 * Format an hour range (e.g. "8:00 م - 9:00 م").
 */
export function formatHourRange(hour) {
  return `${formatHour(hour)} - ${formatHour(hour + 1)}`;
}

/**
 * Return an ISO YYYY-MM-DD date string relative to today.
 */
export function getRelativeDateISO(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Format an ISO date string to an Arabic friendly label.
 */
export function formatArabicDate(isoDate) {
  const today = getRelativeDateISO(0);
  const tomorrow = getRelativeDateISO(1);
  if (isoDate === today) return 'اليوم';
  if (isoDate === tomorrow) return 'غداً';

  const parsed = new Date(`${isoDate}T00:00:00`);
  return parsed.toLocaleDateString('ar-EG', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

/**
 * Export an array of objects to a UTF-8 BOM CSV file so Arabic renders cleanly in Excel.
 */
export function downloadCSV(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];

  // \uFEFF UTF-8 BOM ensures Arabic characters open properly in Microsoft Excel
  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
