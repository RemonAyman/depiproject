// يتأكد إن نشر المواعيد والحجز شغالين على اليوم السابع (آخر الشريط)
const BASE = process.env.BASE_URL || 'https://depiproject-five.vercel.app';

const call = async (method, path, { token, body } = {}) => {
  const headers = { Accept: 'application/json' };
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* html */ }
  return { status: res.status, json };
};

const iso = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const stamp = Date.now().toString().slice(-6);
const day7 = iso(6);

const ownerLogin = await call('POST', '/api/auth/login', {
  body: { email: 'owner@mal3ab.app', password: 'Owner@123' },
});
const ownerToken = ownerLogin.json?.token;
console.log('owner login:', ownerLogin.status, Boolean(ownerToken));

const pitches = await call('GET', '/api/pitches/mine', { token: ownerToken });
const pitch = pitches.json?.[0];
console.log('owner pitches:', pitches.status, pitch?.name);

const created = await call('POST', '/api/slots', {
  token: ownerToken,
  body: { pitchId: pitch.id, dateStr: day7, hours: [19], price: 320 },
});
const slot = created.json?.created?.[0];
console.log(`publish slot on ${day7} (day 7):`, created.status, slot?.id || JSON.stringify(created.json).slice(0, 120));

const player = {
  name: `لاعب يوم ٧ ${stamp}`,
  email: `day7.${stamp}@test.local`,
  password: 'Test1234!',
  phone: '01000001234',
  role: 'player',
};
const reg = await call('POST', '/api/auth/register', { body: player });
const playerToken = reg.json?.token || (await call('POST', '/api/auth/login', { body: { email: player.email, password: player.password } })).json?.token;
console.log('player register:', reg.status, Boolean(playerToken));

const booking = await call('POST', '/api/bookings', { token: playerToken, body: { slotId: slot.id, paymentMethod: 'cash' } });
console.log(`book slot on ${day7}:`, booking.status, booking.json?.booking?.bookingCode || JSON.stringify(booking.json).slice(0, 120));

const past = iso(-1);
const pastRes = await call('POST', '/api/slots', {
  token: ownerToken,
  body: { pitchId: pitch.id, dateStr: past, hours: [19] },
});
console.log(`past day ${past} rejected:`, pastRes.status);

const days = Array.from({ length: 7 }, (_, i) => iso(i));
console.log('strip days:', days.join(', '));
