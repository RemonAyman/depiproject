import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Button from "../shared/components/Button.jsx";
import Input from "../shared/components/Input.jsx";
import "../styles/Login.css";

const egyptGovernorates = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "المنصورة",
  "الدقهلية",
  "الشرقية",
  "الغربية",
];

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validPhone(phone) {
  return /^01[0125][0-9]{8}$/.test(phone);
}

function destination(role, next) {
  // لو اللاعب جاي من صفحة معينة، نرجّعه لها بعد الدخول (حتى لو صاحب ملعب)
  const safe = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
  if (safe) return safe;
  return role === "owner" ? "/owner" : "/";
}

export default function Login() {
  const { currentUser, login, register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const nextPath = params.get("next");

  const [mode, setMode] = useState(params.get("tab") === "signup" ? "signup" : "login");
  const [role, setRole] = useState("player");
  const [showPass, setShowPass] = useState(false);
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [signupData, setSignupData] = useState({
    name: "",
    phone: "",
    email: "",
    fieldName: "",
    city: "",
    address: "",
    password: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (currentUser) {
      navigate(destination(currentUser.role, nextPath), { replace: true });
    }
  }, [currentUser, navigate]);

  function validateLogin() {
    const errs = {};
    if (!loginData.email) errs.email = "من فضلك اكتب البريد الإلكتروني.";
    else if (!validEmail(loginData.email)) errs.email = "صيغة البريد الإلكتروني غير صحيحة.";
    if (!loginData.password) errs.password = "من فضلك اكتب كلمة المرور.";
    else if (loginData.password.length < 8) errs.password = "كلمة المرور لازم تكون 8 حروف على الأقل.";
    return errs;
  }

  function validateSignup() {
    const errs = {};
    if (!signupData.name.trim()) errs.name = "من فضلك اكتب الاسم بالكامل.";
    if (!signupData.phone) errs.phone = "من فضلك اكتب رقم الموبايل.";
    else if (!validPhone(signupData.phone)) errs.phone = "اكتب رقم موبايل مصري مكوّن من 11 رقم، ويبدأ بـ 010 أو 011 أو 012 أو 015.";
    if (!signupData.email) errs.email = "من فضلك اكتب البريد الإلكتروني.";
    else if (!validEmail(signupData.email)) errs.email = "صيغة البريد الإلكتروني غير صحيحة.";
    if (role === "owner" && !signupData.fieldName.trim()) errs.fieldName = "من فضلك اكتب اسم الملعب.";
    if (role === "owner" && !signupData.city) errs.city = "من فضلك اختر المحافظة.";
    if (role === "owner" && !signupData.address.trim()) errs.address = "من فضلك اكتب عنوان الملعب.";
    if (!signupData.password) errs.password = "من فضلك اكتب كلمة المرور.";
    else if (signupData.password.length < 8) errs.password = "كلمة المرور لازم تكون 8 حروف على الأقل.";
    return errs;
  }

  function handleLoginSubmit(event) {
    event.preventDefault();
    const errs = validateLogin();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    const result = login(loginData.email, loginData.password);
    if (!result.success) {
      setErrors({ form: result.message });
      return;
    }
    navigate(destination(result.user.role, nextPath), { replace: true });
  }

  function handleSignupSubmit(event) {
    event.preventDefault();
    const errs = validateSignup();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    const result = register({
      name: signupData.name,
      email: signupData.email,
      phone: signupData.phone,
      password: signupData.password,
      role,
      fieldName: role === "owner" ? signupData.fieldName : "",
      city: role === "owner" ? signupData.city : "",
      address: role === "owner" ? signupData.address : "",
    });

    if (!result.success) {
      setErrors({ email: result.message });
      return;
    }
    navigate(destination(result.user.role, nextPath), { replace: true });
  }

  function updateLogin(field, value) {
    setLoginData((data) => ({ ...data, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "", form: "" }));
  }

  function updateSignup(field, value) {
    setSignupData((data) => ({ ...data, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  }

  function switchMode(next) {
    setMode(next);
    setErrors({});
    setShowPass(false);
  }

  return (
    <main className="page">
      <Link to="/" className="login-logo">
        <span className="mark">
          <i className="fa-solid fa-futbol"></i>
        </span>
        ملعبك
      </Link>

      <div className="card">
        <div className="tabs">
          <button
            type="button"
            className={`tab ${mode === "login" ? "active" : ""}`}
            onClick={() => switchMode("login")}
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            className={`tab ${mode === "signup" ? "active" : ""}`}
            onClick={() => switchMode("signup")}
          >
            حساب جديد
          </button>
        </div>

        {mode === "login" && (
          <section>
            <h1>أهلاً بعودتك</h1>
            <p className="hint">سجّل دخولك عشان تكمّل حجوزاتك.</p>
            {errors.form && <p className="error">{errors.form}</p>}

            <form className="field" noValidate onSubmit={handleLoginSubmit}>
              <Input
                label="البريد الإلكتروني"
                id="lemail"
                name="email"
                type="email"
                dir="ltr"
                placeholder="name@example.com"
                autoComplete="email"
                value={loginData.email}
                error={errors.email}
                onChange={(event) => updateLogin("email", event.target.value)}
              />

              <div className="pass-slot">
                <Input
                  label="كلمة المرور"
                  id="lpass"
                  name="password"
                  type={showPass ? "text" : "password"}
                  dir="ltr"
                  autoComplete="current-password"
                  value={loginData.password}
                  error={errors.password}
                  onChange={(event) => updateLogin("password", event.target.value)}
                />
                <button
                  type="button"
                  className="eye"
                  aria-label={showPass ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  onClick={() => setShowPass((shown) => !shown)}
                >
                  <i className={showPass ? "fa-regular fa-eye-slash" : "fa-regular fa-eye"}></i>
                </button>
              </div>

              <a href="#" className="forgot" onClick={(event) => event.preventDefault()}>
                نسيت كلمة المرور؟
              </a>
              <Button type="submit">دخول</Button>
            </form>
          </section>
        )}

        {mode === "signup" && (
          <section>
            <h1>إنشاء حساب</h1>
            <p className="hint">اختَر نوع حسابك وكمّل بياناتك.</p>

            <div className="roles">
              <button
                type="button"
                className={`role ${role === "player" ? "active" : ""}`}
                onClick={() => setRole("player")}
              >
                <i className="fa-solid fa-person-running"></i> لاعب
              </button>
              <button
                type="button"
                className={`role ${role === "owner" ? "active" : ""}`}
                onClick={() => setRole("owner")}
              >
                <i className="fa-solid fa-store"></i> صاحب ملعب
              </button>
            </div>

            <form className="field" noValidate onSubmit={handleSignupSubmit}>
              <Input
                label="الاسم بالكامل"
                id="sname"
                name="name"
                autoComplete="name"
                value={signupData.name}
                error={errors.name}
                onChange={(event) => updateSignup("name", event.target.value)}
              />
              <Input
                label="رقم الموبايل"
                id="sphone"
                name="phone"
                type="tel"
                dir="ltr"
                placeholder="01xxxxxxxxx"
                autoComplete="tel"
                value={signupData.phone}
                error={errors.phone}
                onChange={(event) => updateSignup("phone", event.target.value)}
              />
              <Input
                label="البريد الإلكتروني"
                id="semail"
                name="email"
                type="email"
                dir="ltr"
                placeholder="name@example.com"
                autoComplete="email"
                value={signupData.email}
                error={errors.email}
                onChange={(event) => updateSignup("email", event.target.value)}
              />

              {role === "owner" && (
                <>
                  <Input
                    label="اسم الملعب"
                    id="ofield"
                    name="field_name"
                    value={signupData.fieldName}
                    error={errors.fieldName}
                    onChange={(event) => updateSignup("fieldName", event.target.value)}
                  />
                  <div>
                    <label htmlFor="ocity">المحافظة</label>
                    <select
                      id="ocity"
                      name="city"
                      className={errors.city ? "invalid" : undefined}
                      value={signupData.city}
                      onChange={(event) => updateSignup("city", event.target.value)}
                    >
                      <option value="">اختر المحافظة</option>
                      {egyptGovernorates.map((gov) => (
                        <option key={gov} value={gov}>
                          {gov}
                        </option>
                      ))}
                    </select>
                    {errors.city && <p className="error">{errors.city}</p>}
                  </div>
                  <Input
                    label="عنوان الملعب"
                    id="oaddress"
                    name="address"
                    value={signupData.address}
                    error={errors.address}
                    onChange={(event) => updateSignup("address", event.target.value)}
                  />
                </>
              )}

              <div className="pass-slot">
                <Input
                  label="كلمة المرور"
                  id="spass"
                  name="password"
                  type={showPass ? "text" : "password"}
                  dir="ltr"
                  autoComplete="new-password"
                  value={signupData.password}
                  error={errors.password}
                  onChange={(event) => updateSignup("password", event.target.value)}
                />
                <button
                  type="button"
                  className="eye"
                  aria-label={showPass ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  onClick={() => setShowPass((shown) => !shown)}
                >
                  <i className={showPass ? "fa-regular fa-eye-slash" : "fa-regular fa-eye"}></i>
                </button>
              </div>

              <Button type="submit">{role === "player" ? "إنشاء حساب لاعب" : "إنشاء حساب صاحب ملعب"}</Button>
            </form>
          </section>
        )}
      </div>

      <Link to="/" className="back">
        <i className="fa-solid fa-arrow-right"></i> الرجوع للرئيسية
      </Link>
    </main>
  );
}
