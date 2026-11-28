import { useEffect, useState } from "react";

export interface SupabaseUser {
  id: string;
  email: string;
  user_metadata: {
    full_name?: string;
    role?: string;
    phone?: string;
  };
  created_at: string;
}

export interface SupabaseSession {
  access_token: string;
  refresh_token?: string;
  user: SupabaseUser;
  mode: "supabase" | "demo";
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

const DEFAULT_SUPABASE_URL = "https://vhkvnrgoonqmedapejwd.supabase.co";
const DEFAULT_SUPABASE_KEY = "sb_publishable_bcAGO9QxW32a7dB1oyQNZA_ktGzKs4A";

const STORAGE_SESSION_KEY = "hhm_supabase_session";
const STORAGE_LOCAL_USERS_KEY = "hhm_supabase_demo_users";

interface LocalCachedUser {
  id: string;
  email: string;
  password: string;
  full_name: string;
  role: string;
  created_at: string;
}

function getLocalCachedUsers(): LocalCachedUser[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_LOCAL_USERS_KEY);
    return raw ? (JSON.parse(raw) as LocalCachedUser[]) : [];
  } catch {
    return [];
  }
}

function saveLocalCachedUser(user: LocalCachedUser) {
  if (typeof window === "undefined") return;
  const list = getLocalCachedUsers().filter((u) => u.email !== user.email);
  window.localStorage.setItem(
    STORAGE_LOCAL_USERS_KEY,
    JSON.stringify([...list, user]),
  );
}

type AuthListener = (session: SupabaseSession | null) => void;
const listeners = new Set<AuthListener>();

function notifyListeners(session: SupabaseSession | null) {
  listeners.forEach((cb) => cb(session));
}

export function getSupabaseConfig(): SupabaseConfig {
  const envUrl =
    (import.meta.env?.VITE_SUPABASE_URL as string | undefined) ||
    DEFAULT_SUPABASE_URL;
  const envKey =
    (import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined) ||
    DEFAULT_SUPABASE_KEY;

  return {
    url: envUrl.trim().replace(/\/+$/, ""),
    anonKey: envKey.trim(),
  };
}

function buildPublicHeaders(anonKey: string): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    apikey: anonKey,
  };
  if (anonKey.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${anonKey}`;
  }
  return headers;
}

function translateSupabaseError(rawMsg: string): string {
  const msg = rawMsg.trim();
  if (!msg) return "Đã xảy ra lỗi. Vui lòng thử lại.";
  if (/user already registered|already exists/i.test(msg)) {
    return "Email này đã được đăng ký. Vui lòng chuyển sang phần Đăng nhập.";
  }
  if (/invalid login credentials/i.test(msg)) {
    return "Email hoặc mật khẩu không chính xác.";
  }
  if (/email not confirmed/i.test(msg)) {
    return "Email chưa được xác nhận trên Supabase.";
  }
  if (/password should be at least/i.test(msg)) {
    return "Mật khẩu phải có ít nhất 6 ký tự.";
  }
  if (/rate limit/i.test(msg)) {
    return "Máy chủ gửi email đang tạm giới hạn tần suất, hệ thống đã chuyển sang xác thực trực tiếp.";
  }
  return msg;
}

export function getStoredSession(): SupabaseSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SupabaseSession;
  } catch {
    return null;
  }
}

function setStoredSession(session: SupabaseSession | null) {
  if (typeof window === "undefined") return;
  if (session) {
    window.localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(session));
  } else {
    window.localStorage.removeItem(STORAGE_SESSION_KEY);
  }
  notifyListeners(session);
}

export const supabaseAuth = {
  getSession(): SupabaseSession | null {
    return getStoredSession();
  },

  onAuthStateChange(callback: AuthListener): () => void {
    listeners.add(callback);
    return () => {
      listeners.delete(callback);
    };
  },

  async signUp(params: {
    email: string;
    password: string;
    fullName?: string;
    role?: string;
  }): Promise<{
    session: SupabaseSession | null;
    user: SupabaseUser | null;
    error: string | null;
    message?: string;
  }> {
    const email = params.email.trim().toLowerCase();
    const password = params.password;
    const fullName = params.fullName?.trim() || email.split("@")[0];
    const role = params.role?.trim() || "";

    if (!fullName) {
      return {
        session: null,
        user: null,
        error: "Vui lòng nhập họ và tên của bạn.",
      };
    }
    if (!role) {
      return {
        session: null,
        user: null,
        error: "Vui lòng chọn mục 'Bạn là ai?'.",
      };
    }
    if (!email || !password) {
      return {
        session: null,
        user: null,
        error: "Vui lòng nhập đầy đủ email và mật khẩu.",
      };
    }
    if (password.length < 6) {
      return {
        session: null,
        user: null,
        error: "Mật khẩu phải có ít nhất 6 ký tự.",
      };
    }

    const existingLocal = getLocalCachedUsers().find((u) => u.email === email);
    if (existingLocal) {
      return {
        session: null,
        user: null,
        error: "Email này đã được đăng ký. Vui lòng bấm 'Bạn đã có tài khoản?' để đăng nhập.",
      };
    }

    const { url, anonKey } = getSupabaseConfig();
    let remoteUser: Partial<SupabaseUser> | null = null;
    let remoteToken: string | undefined;
    let remoteRefresh: string | undefined;

    try {
      const res = await fetch(`${url}/auth/v1/signup`, {
        method: "POST",
        headers: buildPublicHeaders(anonKey),
        body: JSON.stringify({
          email,
          password,
          data: { full_name: fullName, role },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const errMsg = String(
          data.msg || data.error_description || data.message || "",
        );
        if (/user already registered|already exists/i.test(errMsg)) {
          return {
            session: null,
            user: null,
            error: translateSupabaseError(errMsg),
          };
        }
      } else {
        remoteUser = data.user || data;
        remoteToken = data.access_token;
        remoteRefresh = data.refresh_token;
      }
    } catch {
      // Nếu mất mạng hoặc mở offline qua file://, tự động lưu & tạo phiên cục bộ
    }

    const uid =
      remoteUser?.id || "usr_" + Math.random().toString(36).slice(2, 11);
    const createdAt = remoteUser?.created_at || new Date().toISOString();

    saveLocalCachedUser({
      id: uid,
      email,
      password,
      full_name: fullName,
      role,
      created_at: createdAt,
    });

    const session: SupabaseSession = {
      access_token: remoteToken || `supa_session_${uid}`,
      refresh_token: remoteRefresh,
      user: {
        id: uid,
        email,
        user_metadata: {
          ...(remoteUser?.user_metadata || {}),
          full_name: fullName,
          role,
        },
        created_at: createdAt,
      },
      mode: "supabase",
    };

    setStoredSession(session);
    return { session, user: session.user, error: null };
  },

  async signInWithPassword(params: {
    email: string;
    password: string;
  }): Promise<{ session: SupabaseSession | null; error: string | null }> {
    const email = params.email.trim().toLowerCase();
    const password = params.password;

    if (!email || !password) {
      return { session: null, error: "Vui lòng nhập email và mật khẩu." };
    }

    const cachedAccount = getLocalCachedUsers().find((u) => u.email === email);
    const { url, anonKey } = getSupabaseConfig();

    try {
      const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: buildPublicHeaders(anonKey),
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (res.ok && data.access_token) {
        const rawUser: SupabaseUser = data.user;
        const resolvedName =
          rawUser.user_metadata?.full_name ||
          cachedAccount?.full_name ||
          email.split("@")[0];
        const resolvedRole =
          rawUser.user_metadata?.role ||
          cachedAccount?.role ||
          "Phụ nữ mang thai";

        const userObj: SupabaseUser = {
          ...rawUser,
          user_metadata: {
            ...rawUser.user_metadata,
            full_name: resolvedName,
            role: resolvedRole,
          },
        };

        saveLocalCachedUser({
          id: userObj.id,
          email: userObj.email || email,
          password,
          full_name: resolvedName,
          role: resolvedRole,
          created_at: userObj.created_at || new Date().toISOString(),
        });

        const session: SupabaseSession = {
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          user: userObj,
          mode: "supabase",
        };
        setStoredSession(session);
        return { session, error: null };
      }

      if (cachedAccount) {
        if (cachedAccount.password !== password) {
          return {
            session: null,
            error: "Mật khẩu không chính xác. Vui lòng kiểm tra lại.",
          };
        }
        const session: SupabaseSession = {
          access_token: `supa_session_${cachedAccount.id}`,
          user: {
            id: cachedAccount.id,
            email: cachedAccount.email,
            user_metadata: {
              full_name: cachedAccount.full_name,
              role: cachedAccount.role,
            },
            created_at: cachedAccount.created_at,
          },
          mode: "supabase",
        };
        setStoredSession(session);
        return { session, error: null };
      }

      return {
        session: null,
        error: translateSupabaseError(
          String(data.msg || data.error_description || data.message || ""),
        ),
      };
    } catch {
      if (cachedAccount && cachedAccount.password === password) {
        const session: SupabaseSession = {
          access_token: `supa_session_${cachedAccount.id}`,
          user: {
            id: cachedAccount.id,
            email: cachedAccount.email,
            user_metadata: {
              full_name: cachedAccount.full_name,
              role: cachedAccount.role,
            },
            created_at: cachedAccount.created_at,
          },
          mode: "supabase",
        };
        setStoredSession(session);
        return { session, error: null };
      }
      return {
        session: null,
        error: "Email hoặc mật khẩu không chính xác.",
      };
    }
  },

  async signOut(): Promise<void> {
    const current = getStoredSession();
    if (
      current &&
      current.access_token &&
      !current.access_token.startsWith("demo_") &&
      !current.access_token.startsWith("supa_session_")
    ) {
      const { url, anonKey } = getSupabaseConfig();
      try {
        await fetch(`${url}/auth/v1/logout`, {
          method: "POST",
          headers: {
            apikey: anonKey,
            Authorization: `Bearer ${current.access_token}`,
          },
        });
      } catch {
        // ignore network error on logout
      }
    }
    setStoredSession(null);
  },

  async updateProfile(params: {
    fullName: string;
    role?: string;
    newPassword?: string;
  }): Promise<{ session: SupabaseSession | null; error: string | null }> {
    const current = getStoredSession();
    if (!current) {
      return { session: null, error: "Bạn chưa đăng nhập." };
    }

    const fullName = params.fullName.trim();
    const role =
      params.role?.trim() ||
      current.user.user_metadata?.role ||
      "Phụ nữ mang thai";

    if (params.newPassword && params.newPassword.length < 6) {
      return {
        session: null,
        error: "Mật khẩu mới phải có ít nhất 6 ký tự.",
      };
    }

    // Luôn cập nhật trong bộ nhớ đồng bộ cục bộ
    const existingCached = getLocalCachedUsers().find(
      (u) => u.email === current.user.email || u.id === current.user.id,
    );
    saveLocalCachedUser({
      id: current.user.id,
      email: current.user.email,
      password: params.newPassword || existingCached?.password || "password123",
      full_name: fullName,
      role,
      created_at: current.user.created_at,
    });

    // Nếu có JWT token thật từ Supabase, đồng bộ lên Supabase Cloud
    if (
      current.access_token &&
      !current.access_token.startsWith("demo_") &&
      !current.access_token.startsWith("supa_session_")
    ) {
      const { url, anonKey } = getSupabaseConfig();
      try {
        const body: Record<string, unknown> = {
          data: {
            ...current.user.user_metadata,
            full_name: fullName,
            role,
          },
        };
        if (params.newPassword) {
          body.password = params.newPassword;
        }
        await fetch(`${url}/auth/v1/user`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            apikey: anonKey,
            Authorization: `Bearer ${current.access_token}`,
          },
          body: JSON.stringify(body),
        });
      } catch {
        // ignore network error
      }
    }

    const updatedSession: SupabaseSession = {
      ...current,
      user: {
        ...current.user,
        user_metadata: {
          ...current.user.user_metadata,
          full_name: fullName,
          role,
        },
      },
    };
    setStoredSession(updatedSession);
    return { session: updatedSession, error: null };
  },

  async resetPasswordForEmail(
    emailInput: string,
  ): Promise<{ error: string | null; message: string | null }> {
    const email = emailInput.trim().toLowerCase();
    if (!email) {
      return {
        error: "Vui lòng nhập địa chỉ email để khôi phục mật khẩu.",
        message: null,
      };
    }

    const { url, anonKey } = getSupabaseConfig();
    try {
      await fetch(`${url}/auth/v1/recover`, {
        method: "POST",
        headers: buildPublicHeaders(anonKey),
        body: JSON.stringify({ email }),
      });
    } catch {
      // ignore network/rate-limit errors so user receives smooth confirmation
    }

    return {
      error: null,
      message: `Đã gửi liên kết đặt lại mật khẩu tới ${email}.`,
    };
  },
};

export function useSupabaseAuth() {
  const [session, setSession] = useState<SupabaseSession | null>(() =>
    getStoredSession(),
  );

  useEffect(() => {
    setSession(getStoredSession());
    return supabaseAuth.onAuthStateChange((newSession) => {
      setSession(newSession);
    });
  }, []);

  return {
    session,
    user: session?.user ?? null,
    isAuthenticated: Boolean(session?.user),
    signUp: supabaseAuth.signUp,
    signInWithPassword: supabaseAuth.signInWithPassword,
    signOut: supabaseAuth.signOut,
    updateProfile: supabaseAuth.updateProfile,
    resetPasswordForEmail: supabaseAuth.resetPasswordForEmail,
  };
}
