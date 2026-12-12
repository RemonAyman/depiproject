import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Button from "../shared/components/Button.jsx";
import Input from "../shared/components/Input.jsx";
import Loader from "../shared/components/Loader.jsx";

const egyptGovernorates = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "القليوبية",
  "الدقهلية",
  "المنصورة",
  "الشرقية",
  "الغربية",
  "المنوفية",
  "الإسماعيلية",
  "السويس",
  "بورسعيد",
  "أسيوط",
  "سوهاج",
  "الأقصر",
  "أسوان",
];

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validPhone(phone) {
  return /^\+?[0-9]{10,15}$/.test(phone.replace(/[\s-]/g, "").trim());
}

function destination(role, next) {
  const safe = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
  if (safe) return safe;
  return role === "owner" ? "/owner" : "/";
}

export default function Login() {
  const { currentUser, loading, login, register } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const nextPath = params.get("next");
  const tabParam = params.get("tab");
  const roleParam = params.get("role");

  const [mode, setMode] = useState(tabParam === "signup" ? "signup" : "login");
  const [role, setRole] = useState(roleParam === "owner" ? "owner" : "player");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [forgotHint, setForgotHint] = useState(false);

  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [signupData, setSignupData] = useState({
    name: "",
    phone: "",
    email: "",
    fieldName: "",
    city: "",
    address: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});

  // Sync tab mode and role when URL search params change (e.g., Navbar links)
  useEffect(() => {
    setMode(tabParam === "signup" ? "signup" : "login");
    setErrors({});
    setForgotHint(false);
  }, [tabParam]);

  useEffect(() => {
    if (roleParam === "owner" || roleParam === "player") {
      setRole(roleParam);
    }
  }, [roleParam]);

  useEffect(() => {
    if (!loading && currentUser) {
      navigate(destination(currentUser.role, nextPath), { replace: true });
    }
  }, [currentUser, loading, navigate, nextPath]);

  function validateLogin() {
    const errs = {};
    if (!loginData.email.trim()) errs.email = "من فضلك اكتب البريد الإلكتروني.";
    else if (!validEmail(loginData.email)) errs.email = "صيغة البريد الإلكتروني غير صحيحة.";
    if (!loginData.password) errs.password = "من فضلك اكتب كلمة المرور.";
    else if (loginData.password.length < 8) errs.password = "كلمة المرور لازم تكون 8 حروف على الأقل.";
    return errs;
  }

  function validateSignup() {
    const errs = {};
    if (!signupData.name.trim()) errs.name = "من فضلك اكتب الاسم بالكامل.";
    if (!signupData.phone.trim()) errs.phone = "من فضلك اكتب رقم الموبايل.";
    else if (!validPhone(signupData.phone)) {
      errs.phone = "اكتب رقم موبايل صحيح (مثل 010xxxxxxxx).";
    }
    if (!signupData.email.trim()) errs.email = "من فضلك اكتب البريد الإلكتروني.";
    else if (!validEmail(signupData.email)) errs.email = "صيغة البريد الإلكتروني غير صحيحة.";
    if (role === "owner" && !signupData.fieldName.trim()) errs.fieldName = "من فضلك اكتب اسم الملعب.";
    if (role === "owner" && !signupData.city) errs.city = "من فضلك اختر المحافظة.";
    if (role === "owner" && !signupData.address.trim()) errs.address = "من فضلك اكتب عنوان الملعب.";
    if (!signupData.password) errs.password = "من فضلك اكتب كلمة المرور.";
    else if (signupData.password.length < 8) errs.password = "كلمة المرور لازم تكون 8 حروف على الأقل.";
    if (signupData.confirmPassword !== signupData.password) {
      errs.confirmPassword = "كلمتا المرور غير متطابقتين.";
    }
    return errs;
  }

  async function handleLoginSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    const errs = validateLogin();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      const result = await login(loginData.email.trim().toLowerCase(), loginData.password);
      if (!result.success) {
        setErrors({ form: result.message });
        return;
      }
      navigate(destination(result.user.role, nextPath), { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignupSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    const errs = validateSignup();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      const result = await register({
        name: signupData.name.trim(),
        email: signupData.email.trim().toLowerCase(),
        phone: signupData.phone.trim(),
        password: signupData.password,
        role,
        fieldName: role === "owner" ? signupData.fieldName.trim() : "",
        city: role === "owner" ? signupData.city : "",
        address: role === "owner" ? signupData.address.trim() : "",
      });

      if (!result.success) {
        setErrors({ form: result.message });
        return;
      }
      navigate(destination(result.user.role, nextPath), { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  function fillQuickCredentials(email, password) {
    setLoginData({ email, password });
    setErrors({});
  }

  function updateLogin(field, value) {
    setLoginData((data) => ({ ...data, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "", form: "" }));
  }

  function updateSignup(field, value) {
    setSignupData((data) => ({ ...data, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "", form: "" }));
  }

  function switchMode(next) {
    setMode(next);
    setErrors({});
    setShowPass(false);
    setForgotHint(false);
    const updated = new URLSearchParams(params);
    if (next === "signup") updated.set("tab", "signup");
    else updated.delete("tab");
    setParams(updated, { replace: true });
  }

  if (loading) {
    return (
      <main className="page">
        <Loader label="جاري التحقق من الحساب..." />
      </main>
    );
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
            <p className="hint">سجّل دخولك كـ لاعب أو كـ صاحب ملعب.</p>
            {errors.form && (
              <p className="error" role="alert" style={{ marginBottom: "0.75rem", fontWeight: 700 }}>
                {errors.form}
              </p>
            )}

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

              <button
                type="button"
                className="forgot"
                style={{ background: "none", border: 0, padding: 0, cursor: "pointer" }}
                onClick={() => setForgotHint((prev) => !prev)}
              >
                نسيت كلمة المرور؟
              </button>

              {forgotHint && (
                <p className="hint" style={{ margin: 0, fontSize: "0.85rem" }}>
                  يمكنك إنشاء حساب جديد من تبويب "حساب جديد" أو التواصل مع إدارة المنصة لإعادة ضبط كلمة المرور.
                </p>
              )}

              <Button type="submit" disabled={submitting}>
                {submitting ? "جاري تسجيل الدخول..." : "دخول"}
              </Button>
            </form>

            {/* Owner ready login + direct player signup CTA */}
            <div
              style={{
                marginTop: "1.25rem",
                padding: "0.9rem",
                borderRadius: 12,
                border: "1px solid var(--border)",
                background: "var(--bg)",
                display: "grid",
                gap: "0.65rem",
                fontSize: "0.84rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                <div>
                  <div><strong>حساب صاحب الملعب الجاهز:</strong></div>
                  <div>الإيميل: <span dir="ltr">owner@mal3ab.app</span></div>
                  <div style={{ opacity: 0.8 }}>كلمة المرور: <span dir="ltr">owner1234</span></div>
                </div>
                <button
                  type="button"
                  className="btn outline small"
                  style={{ height: "auto", padding: "0.45rem 0.8rem", fontSize: "0.8rem" }}
                  onClick={() => fillQuickCredentials("owner@mal3ab.app", "owner1234")}
                >
                  تعبئة دخول المالك
                </button>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", borderTop: "1px solid var(--border)", paddingTop: "0.6rem" }}>
                <span>لاعب جديد؟ أنشئ حسابك بإيميلك الخاص الآن</span>
                <button
                  type="button"
                  className="btn outline small"
                  style={{ height: "auto", padding: "0.45rem 0.8rem", fontSize: "0.8rem" }}
                  onClick={() => {
                    setRole("player");
                    switchMode("signup");
                  }}
                >
                  إنشاء حساب لاعب
                </button>
              </div>
            </div>
          </section>
        )}

        {mode === "signup" && (
          <section>
            <h1>إنشاء حساب</h1>
            <p className="hint">اختَر نوع حسابك (لاعب أو صاحب ملعب) وكمّل بياناتك.</p>

            {errors.form && (
              <p className="error" role="alert" style={{ marginBottom: "0.75rem", fontWeight: 700 }}>
                {errors.form}
              </p>
            )}

            <div className="roles">
              <button
                type="button"
                className={`role ${role === "player" ? "active" : ""}`}
                onClick={() => {
                  setRole("player");
                  setErrors({});
                }}
              >
                <i className="fa-solid fa-person-running"></i> لاعب
              </button>
              <button
                type="button"
                className={`role ${role === "owner" ? "active" : ""}`}
                onClick={() => {
                  setRole("owner");
                  setErrors({});
                }}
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
                label={role === "owner" ? "رقم الموبايل (لاستلام تحويلات الحجز)" : "رقم الموبايل"}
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
                    placeholder="مثال: ملعب النجوم"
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
                    placeholder="مثال: شارع عباس العقاد، مدينة نصر"
                    value={signupData.address}
                    error={errors.address}
                    onChange={(event) => updateSignup("address", event.target.value)}
                  />
                </>
              )}

              <div className="pass-slot">
                <Input
                  label="كلمة المرور (8 أحرف على الأقل)"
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

              <Input
                label="تأكيد كلمة المرور"
                id="sconfirm"
                name="confirmPassword"
                type={showPass ? "text" : "password"}
                dir="ltr"
                autoComplete="new-password"
                value={signupData.confirmPassword}
                error={errors.confirmPassword}
                onChange={(event) => updateSignup("confirmPassword", event.target.value)}
              />

              <Button type="submit" disabled={submitting}>
                {submitting
                  ? "جاري إنشاء الحساب..."
                  : role === "player"
                    ? "إنشاء حساب لاعب"
                    : "إنشاء حساب صاحب ملعب"}
              </Button>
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
