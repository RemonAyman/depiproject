/**
 * عنوان الـ API في مكان واحد.
 * - في التطوير: بيرجع لوكال هوست 5000 لو VITE_API_URL مش متظبط.
 * - في الإنتاج: بيرجع مسار نسبي /api، ولازم VITE_API_URL يكون متظبط على عنوان السيرفر المنشور.
 */
const rawBase = import.meta.env.VITE_API_URL;

export const API =
  (rawBase && String(rawBase).replace(/\/+$/, '')) ||
  (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');

export default API;
