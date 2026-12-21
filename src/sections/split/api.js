import { API } from '../../lib/api.js';

// التوكن بيتحط في الهيدر بس لو موجود، عشان الطلبات من غير تسجيل دخول متبقاش «Bearer null»
function headers(extra) {
  const token = localStorage.getItem('malabak_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(url, { ...options, headers: headers(options.headers) });
  } catch {
    throw Object.assign(new Error('تعذر الاتصال بالخادم، اتأكد من الإنترنت وجرّب تاني'), {
      status: 0,
    });
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw Object.assign(new Error(data.message || 'حصل خطأ في الخادم'), {
      status: response.status,
    });
  }
  return data;
}

const clean = (path) => (String(path).startsWith('/') ? String(path).slice(1) : String(path));

// قسم قسّم الفاتورة بيخزّن بياناته في /api/data/:collection (كلها محتاجة تسجيل دخول)
export const get = (path) => request(`${API}/data/${clean(path)}`);
export const post = (path, data) =>
  request(`${API}/data/${clean(path)}`, { method: 'POST', body: JSON.stringify(data) });
export const patch = (path, data) =>
  request(`${API}/data/${clean(path)}`, { method: 'PATCH', body: JSON.stringify(data) });
export const remove = (path) => request(`${API}/data/${clean(path)}`, { method: 'DELETE' });

// مسارات السيرفر المخصصة (روابط الدفع واللوبيهات المشتركة)
export const api = {
  get: (path) => request(`${API}${path}`),
  post: (path, data) => request(`${API}${path}`, { method: 'POST', body: JSON.stringify(data) }),
};
