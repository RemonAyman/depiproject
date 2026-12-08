/**
 * بديل السيرفر الوهمي (json-server) — بيشتغل على localStorage
 * بنفس الشكل اللي الصفحات بتناديه بيه: get / post / patch / remove
 * عشان الموقع يشتغل على استضافة ستاتيك (Vercel) من غير npm run api.
 */
import seedData from './db.seed.json';
import { readSiteBookings } from '../../shell/siteStore.js';

const STORAGE_KEY = 'depiproject_split_db_v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function persist(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // التخزين ممتلئ أو مش متاح — البيانات تفضل في الذاكرة
  }
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // بنبدأ من نسخة جديدة
  }
  const fresh = clone(seedData);
  persist(fresh);
  return fresh;
}

/** حجوزات اللاعب من باقي الموقع، عشان تظهر هنا وتتقسم على أصحابه */
function siteBookings() {
  return readSiteBookings().map((booking) => ({
    id: booking.id,
    pitchName: booking.pitchName,
    date: booking.date,
    time: booking.timeLabel,
    total: booking.total,
    organizerId: 'u1',
    source: booking.source,
  }));
}

function allBookings(db) {
  const seeded = db.bookings || [];
  const known = new Set(seeded.map((booking) => String(booking.id)));
  return [...seeded, ...siteBookings().filter((booking) => !known.has(String(booking.id)))];
}

const wait = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));

function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function parsePath(path) {
  const [rawPath, rawQuery = ''] = String(path).split('?');
  return {
    segments: rawPath.split('/').filter(Boolean),
    query: Object.fromEntries(new URLSearchParams(rawQuery)),
  };
}

const COLLECTIONS = ['bookings', 'splits', 'payments', 'lobbies'];

function matches(item, query) {
  return Object.entries(query).every(([key, value]) => String(item[key]) === String(value));
}

function makeId() {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = '';
  for (let i = 0; i < 12; i += 1) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

function assertCollection(collection) {
  if (!COLLECTIONS.includes(collection)) throw fail(404, 'المسار ده مش موجود');
}

export async function get(path) {
  await wait();
  const db = load();
  const { segments, query } = parsePath(path);
  const [collection, id] = segments;
  assertCollection(collection);

  const list = collection === 'bookings' ? allBookings(db) : db[collection] || [];

  if (!id) {
    return clone(list.filter((item) => matches(item, query)));
  }

  const found = list.find((item) => String(item.id) === String(id));
  if (!found) throw fail(404, 'مش موجود');
  return clone(found);
}

export async function post(path, data) {
  await wait();
  const db = load();
  const { segments } = parsePath(path);
  const [collection] = segments;
  assertCollection(collection);
  if (collection === 'bookings') throw fail(400, 'الحجوزات بتتضاف من صفحة الحجز');

  const record = { ...data, id: data?.id || makeId() };
  db[collection] = [...(db[collection] || []), record];
  persist(db);
  return clone(record);
}

export async function patch(path, data) {
  await wait();
  const db = load();
  const { segments } = parsePath(path);
  const [collection, id] = segments;
  assertCollection(collection);

  const list = db[collection] || [];
  const index = list.findIndex((item) => String(item.id) === String(id));
  if (index === -1) throw fail(404, 'مش موجود');

  list[index] = { ...list[index], ...data };
  db[collection] = list;
  persist(db);
  return clone(list[index]);
}

export async function remove(path) {
  await wait();
  const db = load();
  const { segments } = parsePath(path);
  const [collection, id] = segments;
  assertCollection(collection);

  const list = db[collection] || [];
  const next = list.filter((item) => String(item.id) !== String(id));
  if (next.length === list.length) throw fail(404, 'مش موجود');

  db[collection] = next;
  persist(db);
}
