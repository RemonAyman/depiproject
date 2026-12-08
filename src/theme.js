// ثيم واحد للموقع كله: مخزّن في localStorage وبيتطبق على <html> قبل أول رسم
export const THEME_KEY = 'malabak_theme';
export const THEME_EVENT = 'malabak-theme-change';

export function getStoredTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // التخزين مش متاح — بنكمل بالافتراضي
  }
  return 'dark';
}

export function applyTheme(theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // التخزين مش متاح — الثيم بيفضل مطبق على الصفحة الحالية
  }
  try {
    document.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: theme }));
  } catch {
    // مش مشكلة لو الحدث مش مدعوم
  }
}

export function initTheme() {
  applyTheme(getStoredTheme());
}
