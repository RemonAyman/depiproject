import { useEffect, useState } from 'react';
import { THEME_KEY, getStoredTheme, applyTheme } from '../theme.js';

export default function ThemeToggle() {
  const [theme, setTheme] = useState(getStoredTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // لو الثيم اتغير في تاب تاني، نتابعه هنا
  useEffect(() => {
    function onStorage(event) {
      if (event.key === THEME_KEY && (event.newValue === 'light' || event.newValue === 'dark')) {
        setTheme(event.newValue);
      }
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const next = theme === 'dark' ? 'light' : 'dark';

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => setTheme(next)}
      aria-label={next === 'light' ? 'بدّل للوضع الفاتح' : 'بدّل للوضع الغامق'}
      title={next === 'light' ? 'الوضع الفاتح' : 'الوضع الغامق'}
    >
      <i className={theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon'} aria-hidden="true" />
      <span>{theme === 'dark' ? 'فاتح' : 'غامق'}</span>
    </button>
  );
}
