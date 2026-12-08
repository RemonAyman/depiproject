import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

const USERS_KEY = "malabak_users";
const CURRENT_KEY = "malabak_current_user";

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function toSession(user) {
  const session = { ...user };
  delete session.password;
  return session;
}

// حساب صاحب الملعب بس هو اللي بيتزرع جاهز (الحساب بتاع صاحب المشروع).
// حساب اللاعب مش بيتزرع — أي زائر بيعمل حسابه بنفسه من صفحة التسجيل.
const OWNER_ACCOUNT = {
  name: "صاحب ملعب النصر",
  email: "owner@mal3ab.app",
  phone: "01000000000",
  password: "owner1234",
  role: "owner",
  fieldName: "ملعب النصر",
  city: "القاهرة",
  address: "مدينة نصر - شارع عباس العقاد",
};

// حسابات اللاعبين القديمة اللي اتزرعت في نسخ سابقة — بنشيلها لو لسه موجودة
const LEGACY_DEMO_EMAILS = ["player@mal3ab.app"];

function seedDemoUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      localStorage.setItem(USERS_KEY, JSON.stringify([OWNER_ACCOUNT]));
      return;
    }
    const users = JSON.parse(raw);
    if (!Array.isArray(users)) return;
    const cleaned = users.filter(
      (user) => !LEGACY_DEMO_EMAILS.includes((user.email || "").toLowerCase()),
    );
    const hasOwner = cleaned.some(
      (user) => (user.email || "").toLowerCase() === OWNER_ACCOUNT.email,
    );
    const next = hasOwner ? cleaned : [OWNER_ACCOUNT, ...cleaned];
    if (next.length !== users.length) {
      localStorage.setItem(USERS_KEY, JSON.stringify(next));
    }
  } catch {
    // التخزين مش متاح — المستخدم يقدر يعمل حساب بنفسه
  }
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    seedDemoUsers();
    return readJson(CURRENT_KEY, null);
  });

  function register(userData) {
    const users = readJson(USERS_KEY, []);
    const email = (userData.email || "").trim();

    const exists = users.some(
      (user) => (user.email || "").toLowerCase() === email.toLowerCase(),
    );
    if (exists) {
      return { success: false, message: "هذا البريد الإلكتروني مسجل بالفعل" };
    }

    const user = {
      name: (userData.name || "").trim(),
      email,
      phone: (userData.phone || "").trim(),
      password: (userData.password || '').trim(),
      role: userData.role,
      fieldName: (userData.fieldName || "").trim(),
      city: userData.city || "",
      address: (userData.address || "").trim(),
    };

    localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
    const session = toSession(user);
    localStorage.setItem(CURRENT_KEY, JSON.stringify(session));
    setCurrentUser(session);
    return { success: true, user: session };
  }

  function login(email, password) {
    const users = readJson(USERS_KEY, []);
    const found = users.find(
      (user) =>
        (user.email || "").toLowerCase() === (email || "").trim().toLowerCase() &&
        user.password === (password || '').trim(),
    );

    if (!found) {
      return {
        success: false,
        message: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
      };
    }

    const session = toSession(found);
    localStorage.setItem(CURRENT_KEY, JSON.stringify(session));
    setCurrentUser(session);
    return { success: true, user: session };
  }

  function logout() {
    localStorage.removeItem(CURRENT_KEY);
    setCurrentUser(null);
  }

  return (
    <AuthContext.Provider value={{ currentUser, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- useAuth is the public hook for this provider
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth يجب أن يُستخدم داخل AuthProvider");
  }
  return context;
}
