import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="wrap cols">
        <div className="about">
          <Link to="/" className="logo white">
            <span className="mark" aria-hidden="true">
              <i className="fa-solid fa-futbol"></i>
            </span>
            <span className="brand">ملعبك</span>
          </Link>
          <p>منصة مصرية لحجز ملاعب كرة القدم. اختر الملعب، حدد الموعد، وابدأ المباراة.</p>
          <div className="social">
            <a href="#" aria-label="فيسبوك" onClick={(event) => event.preventDefault()}>
              <i className="fa-brands fa-facebook-f"></i>
            </a>
            <a href="#" aria-label="إنستجرام" onClick={(event) => event.preventDefault()}>
              <i className="fa-brands fa-instagram"></i>
            </a>
            <a href="#" aria-label="إكس" onClick={(event) => event.preventDefault()}>
              <i className="fa-brands fa-x-twitter"></i>
            </a>
            <a href="#" aria-label="واتساب" onClick={(event) => event.preventDefault()}>
              <i className="fa-brands fa-whatsapp"></i>
            </a>
          </div>
        </div>

        <nav className="col" aria-label="روابط سريعة">
          <h3>روابط سريعة</h3>
          <ul>
            <li>
              <Link to="/">الرئيسية</Link>
            </li>
            <li>
              <Link to="/search">ابحث عن ملعب</Link>
            </li>
            <li>
              <Link to="/explore">الملاعب على الخريطة</Link>
            </li>
            <li>
              <Link to="/slots">احجز ميعاد</Link>
            </li>
          </ul>
        </nav>

        <nav className="col" aria-label="أقسام الموقع">
          <h3>أقسام الموقع</h3>
          <ul>
            <li>
              <Link to="/split">قسّم الفاتورة</Link>
            </li>
            <li>
              <Link to="/split/lobbies">اللوبيهات المفتوحة</Link>
            </li>
            <li>
              <Link to="/owner">لوحة صاحب الملعب</Link>
            </li>
            <li>
              <Link to="/login">تسجيل الدخول</Link>
            </li>
          </ul>
        </nav>

        <div className="col">
          <h3>تواصل معنا</h3>
          <ul className="contact">
            <li>
              <i className="fa-solid fa-phone"></i>
              <span dir="ltr">+20 1000000000</span>
            </li>
            <li>
              <i className="fa-regular fa-envelope"></i>
              <span dir="ltr">info@example.com</span>
            </li>
            <li>
              <i className="fa-solid fa-location-dot"></i> القاهرة، مصر
            </li>
          </ul>
        </div>
      </div>
      <div className="bottom">
        <div className="wrap">
          <p>© {new Date().getFullYear()} ملعبك. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </footer>
  );
}
