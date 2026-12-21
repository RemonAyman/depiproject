import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Button from "../shared/components/Button.jsx";
import Input from "../shared/components/Input.jsx";
import Loader from "../shared/components/Loader.jsx";
import Toast from "../shared/components/Toast.jsx";
import { API } from "../../../lib/api.js";

const ROLE_LABEL = { player: "لاعب", owner: "صاحب ملعب", admin: "إدارة المنصة" };

function validPhone(phone) {
  return /^\+?[0-9]{10,15}$/.test(String(phone).replace(/[\s-]/g, "").trim());
}

export default function Account() {
  const { currentUser, loading, refresh, logout, token } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: currentUser?.name || "",
    phone: currentUser?.phone || "",
  });
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [deletePassword, setDeletePassword] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  function showToast(message) {
    setToast(message);
    window.setTimeout(() => setToast(""), 3200);
  }

  async function call(path, options) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token()}`,
        ...(options?.headers || {}),
      },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "تعذر تنفيذ الطلب");
    return data;
  }

  async function saveProfile(event) {
    event.preventDefault();
    setError("");
    if (!profile.name.trim() || profile.name.trim().length < 2) {
      setError("اكتب اسمك بالكامل");
      return;
    }
    if (!validPhone(profile.phone)) {
      setError("اكتب رقم موبايل صحيح (مثل 010xxxxxxxx)");
      return;
    }
    setBusy("profile");
    try {
      await call("/auth/me", {
        method: "PATCH",
        body: JSON.stringify({ name: profile.name.trim(), phone: profile.phone.trim() }),
      });
      await refresh();
      showToast("تم حفظ بيانات حسابك");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    setError("");
    if (passwords.next.length < 8) {
      setError("كلمة المرور الجديدة لازم تكون 8 أحرف على الأقل");
      return;
    }
    if (passwords.next !== passwords.confirm) {
      setError("كلمتا المرور الجديدتان غير متطابقتين");
      return;
    }
    setBusy("password");
    try {
      await call("/auth/password", {
        method: "PATCH",
        body: JSON.stringify({ currentPassword: passwords.current, newPassword: passwords.next }),
      });
      setPasswords({ current: "", next: "", confirm: "" });
      showToast("تم تغيير كلمة المرور");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  async function deleteAccount() {
    setError("");
    if (!deletePassword) {
      setError("اكتب كلمة المرور لتأكيد مسح الحساب");
      return;
    }
    const sure = window.confirm(
      "متأكد؟ الحساب هيتشال نهائيًا مع كل حجوزاتك وملاعبك، ومفيش رجوع بعد كده."
    );
    if (!sure) return;
    setBusy("delete");
    try {
      await call("/auth/me", {
        method: "DELETE",
        body: JSON.stringify({ password: deletePassword }),
      });
      logout();
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  if (loading) {
    return (
      <main className="page">
        <Loader label="جاري التحقق من الحساب..." />
      </main>
    );
  }
  if (!currentUser) return null;

  const homeLink =
    currentUser.role === "owner"
      ? { to: "/owner", label: "لوحة صاحب الملعب" }
      : currentUser.role === "admin"
        ? { to: "/admin", label: "لوحة إدارة المنصة" }
        : { to: "/my-bookings", label: "حجوزاتي" };

  return (
    <main className="page account-page">
      <h1 className="title" style={{ textAlign: "center", marginBottom: "0.5rem" }}>
        حسابي
      </h1>
      <p className="hint" style={{ textAlign: "center", marginBottom: "1.5rem" }}>
        {ROLE_LABEL[currentUser.role] || currentUser.role} · {currentUser.email}
      </p>

      {error ? (
        <p className="error" role="alert" style={{ marginBottom: "1rem", fontWeight: 700 }}>
          {error}
        </p>
      ) : null}

      <div className="card">
        <h2 style={{ marginTop: 0 }}>بيانات الحساب</h2>
        <form className="field" onSubmit={saveProfile} noValidate>
          <Input
            label="الاسم بالكامل"
            id="acc-name"
            name="name"
            value={profile.name}
            onChange={(event) => setProfile((p) => ({ ...p, name: event.target.value }))}
          />
          <Input
            label="رقم الموبايل"
            id="acc-phone"
            name="phone"
            type="tel"
            dir="ltr"
            placeholder="01xxxxxxxxx"
            value={profile.phone}
            onChange={(event) => setProfile((p) => ({ ...p, phone: event.target.value }))}
          />
          <Input
            label="البريد الإلكتروني (مش بيتغير)"
            id="acc-email"
            name="email"
            type="email"
            dir="ltr"
            value={currentUser.email}
            disabled
            onChange={() => {}}
          />
          <Button type="submit" disabled={busy === "profile"}>
            {busy === "profile" ? "جاري الحفظ..." : "حفظ البيانات"}
          </Button>
        </form>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>تغيير كلمة المرور</h2>
        <form className="field" onSubmit={changePassword} noValidate>
          <Input
            label="كلمة المرور الحالية"
            id="acc-current"
            name="currentPassword"
            type="password"
            dir="ltr"
            autoComplete="current-password"
            value={passwords.current}
            onChange={(event) => setPasswords((p) => ({ ...p, current: event.target.value }))}
          />
          <Input
            label="كلمة المرور الجديدة (8 أحرف على الأقل)"
            id="acc-next"
            name="newPassword"
            type="password"
            dir="ltr"
            autoComplete="new-password"
            value={passwords.next}
            onChange={(event) => setPasswords((p) => ({ ...p, next: event.target.value }))}
          />
          <Input
            label="تأكيد كلمة المرور الجديدة"
            id="acc-confirm"
            name="confirmPassword"
            type="password"
            dir="ltr"
            autoComplete="new-password"
            value={passwords.confirm}
            onChange={(event) => setPasswords((p) => ({ ...p, confirm: event.target.value }))}
          />
          <Button type="submit" disabled={busy === "password"}>
            {busy === "password" ? "جاري التغيير..." : "تغيير كلمة المرور"}
          </Button>
        </form>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>روابط سريعة</h2>
        <p style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", margin: 0 }}>
          <Link to={homeLink.to} className="btn primary">
            {homeLink.label}
          </Link>
          <Link to="/slots" className="btn outline">
            احجز ميعاد
          </Link>
        </p>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0, color: "#b91c1c" }}>مسح الحساب</h2>
        <p className="hint" style={{ marginTop: 0 }}>
          بيمسح حسابك نهائيًا مع كل حجوزاتك، ولو انت صاحب ملعب بتتشال ملاعبك ومواعيدك كمان.
        </p>
        <div className="field">
          <Input
            label="كلمة المرور للتأكيد"
            id="acc-delete"
            name="deletePassword"
            type="password"
            dir="ltr"
            value={deletePassword}
            onChange={(event) => setDeletePassword(event.target.value)}
          />
          <Button type="button" variant="ghost" onClick={deleteAccount} disabled={busy === "delete"}>
            {busy === "delete" ? "جاري المسح..." : "امسح حسابي نهائيًا"}
          </Button>
        </div>
      </div>

      <Toast open={Boolean(toast)} message={toast} />
    </main>
  );
}
