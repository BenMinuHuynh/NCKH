import { createFileRoute } from "@tanstack/react-router";
import {
  CheckCircle2,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  ShieldCheck,
  User,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSupabaseAuth } from "@/lib/supabase";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "Tài khoản — Giám sát Độ rung Cơ thể" },
      {
        name: "description",
        content:
          "Đăng ký tài khoản, đăng nhập và quản lý hồ sơ người dùng.",
      },
      { property: "og:title", content: "Tài khoản — Giám sát Độ rung Cơ thể" },
    ],
  }),
  component: AccountPage,
});

type AuthTab = "login" | "register" | "forgot";

const ROLES = [
  "Phụ nữ mang thai",
  "Trẻ em gái",
] as const;

function AccountPage() {
  const {
    user,
    isAuthenticated,
    signInWithPassword,
    signUp,
    signOut,
    updateProfile,
    resetPasswordForEmail,
  } = useSupabaseAuth();

  const [activeTab, setActiveTab] = useState<AuthTab>("register");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Form states: Đăng nhập
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Form states: Tạo tài khoản
  const [regName, setRegName] = useState("");
  const [regRole, setRegRole] = useState<string>("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");

  // Form states: Quên mật khẩu
  const [forgotEmail, setForgotEmail] = useState("");

  // Form states: Cập nhật hồ sơ khi đã đăng nhập
  const [profileName, setProfileName] = useState(
    user?.user_metadata?.full_name || "",
  );
  const [profileRole, setProfileRole] = useState(
    user?.user_metadata?.role || "",
  );
  const [newPassword, setNewPassword] = useState("");

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setBusy(true);
    const res = await signInWithPassword({
      email: loginEmail,
      password: loginPassword,
    });
    setBusy(false);

    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }

    if (res.session) {
      setLoginPassword("");
      setProfileName(res.session.user.user_metadata?.full_name || "");
      setProfileRole(res.session.user.user_metadata?.role || ROLES[0]);
      setFeedback({
        type: "success",
        text: "Đăng nhập thành công!",
      });
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!regRole) {
      setFeedback({
        type: "error",
        text: "Vui lòng chọn mục 'Bạn là ai?'.",
      });
      return;
    }

    if (regPassword !== regConfirm) {
      setFeedback({
        type: "error",
        text: "Mật khẩu xác nhận không khớp.",
      });
      return;
    }

    setBusy(true);
    const res = await signUp({
      email: regEmail,
      password: regPassword,
      fullName: regName,
      role: regRole,
    });
    setBusy(false);

    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }

    if (res.session) {
      setRegPassword("");
      setRegConfirm("");
      setProfileName(res.session.user.user_metadata?.full_name || "");
      setProfileRole(res.session.user.user_metadata?.role || ROLES[0]);
    }

    setFeedback({
      type: "success",
      text:
        res.message ||
        "Tạo tài khoản và đăng nhập thành công!",
    });
  };

  const handleForgot = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setBusy(true);
    const res = await resetPasswordForEmail(forgotEmail);
    setBusy(false);

    if (res.error) {
      setFeedback({ type: "error", text: res.error });
    } else if (res.message) {
      setFeedback({ type: "success", text: res.message });
    }
  };

  const handleUpdateProfile = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setBusy(true);
    const res = await updateProfile({
      fullName: profileName || user?.user_metadata?.full_name || "",
      role: profileRole,
      newPassword: newPassword.trim() || undefined,
    });
    setBusy(false);

    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }

    setNewPassword("");
    setFeedback({
      type: "success",
      text: "Đã cập nhật thông tin tài khoản thành công!",
    });
  };

  const handleLogout = async () => {
    setBusy(true);
    await signOut();
    setBusy(false);
    setFeedback({
      type: "success",
      text: "Đã đăng xuất khỏi tài khoản.",
    });
  };

  const displayName =
    user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Người dùng";
  const displayRole = user?.user_metadata?.role || ROLES[0];
  const avatarInitial = displayName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-background px-4 py-8 md:px-8 md:py-12 animate-page-in">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Tài khoản Người dùng
              </h1>
              <p className="text-sm text-muted-foreground">
                Quản lý đăng ký, đăng nhập và hồ sơ cá nhân của bạn
              </p>
            </div>
          </div>
        </header>

        {feedback && (
          <div
            role="alert"
            className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium ${
              feedback.type === "success"
                ? "border-safe/30 bg-safe/10 text-safe"
                : "border-danger/30 bg-danger/10 text-danger"
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        {isAuthenticated && user ? (
          <div className="grid gap-6 md:grid-cols-2">
            {/* Thông tin tài khoản hiện tại */}
            <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-safe/10 px-3 py-1 text-xs font-semibold text-safe">
                    <UserCheck className="h-3.5 w-3.5" />
                    Đang đăng nhập
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-xl font-bold text-primary-foreground">
                    {avatarInitial}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-card-foreground">
                      {displayName}
                    </h2>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    <p className="mt-1 inline-block rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                      {displayRole}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 rounded-xl border border-border bg-background p-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Mã người dùng (UID):</span>
                    <span className="font-mono text-card-foreground">{user.id}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Email xác thực:</span>
                    <span className="font-medium text-card-foreground">{user.email}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Ngày tạo tài khoản:</span>
                    <span className="text-card-foreground">
                      {new Date(user.created_at).toLocaleDateString("vi-VN")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-border">
                <Button
                  type="button"
                  variant="destructive"
                  className="w-full gap-2"
                  onClick={handleLogout}
                  disabled={busy}
                >
                  <LogOut className="h-4 w-4" />
                  Đăng xuất tài khoản
                </Button>
              </div>
            </div>

            {/* Cập nhật hồ sơ & mật khẩu */}
            <div className="rounded-2xl border border-border bg-card p-6">
              <h2 className="text-lg font-semibold text-card-foreground">
                Cập nhật Hồ sơ &amp; Bảo mật
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Thay đổi thông tin hiển thị hoặc cập nhật mật khẩu mới
              </p>

              <form className="mt-5 space-y-4" onSubmit={handleUpdateProfile}>
                <div className="space-y-1.5">
                  <Label htmlFor="profileName">Họ và tên</Label>
                  <Input
                    id="profileName"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder={displayName}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="profileRole">Bạn là ai?</Label>
                  <select
                    id="profileRole"
                    value={profileRole}
                    onChange={(e) => setProfileRole(e.target.value)}
                    required
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-xs outline-none focus-visible:border-ring"
                  >
                    <option value="" disabled></option>
                    {ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="newPassword">
                    Mật khẩu mới (để trống nếu không đổi)
                  </Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự..."
                  />
                </div>

                <Button type="submit" className="w-full gap-2" disabled={busy}>
                  <ShieldCheck className="h-4 w-4" />
                  Lưu thay đổi hồ sơ
                </Button>
              </form>
            </div>
          </div>
        ) : (
          /* Giao diện Tạo tài khoản -> Đăng nhập -> Quên mật khẩu */
          <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
            {activeTab === "register" && (
              <form className="max-w-md space-y-4" onSubmit={handleRegister}>
                <div>
                  <h2 className="text-lg font-semibold text-card-foreground">
                    Tạo tài khoản mới
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Đăng ký tài khoản người dùng mới trên hệ thống
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="regName">Họ và tên</Label>
                  <Input
                    id="regName"
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="regRole">Bạn là ai?</Label>
                  <select
                    id="regRole"
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value)}
                    required
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-xs outline-none focus-visible:border-ring"
                  >
                    <option value="" disabled></option>
                    {ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="regEmail">Địa chỉ Email</Label>
                  <Input
                    id="regEmail"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="nguyenvana@example.com"
                    required
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="regPassword">Mật khẩu</Label>
                    <Input
                      id="regPassword"
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Tối thiểu 6 ký tự"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="regConfirm">Nhập lại mật khẩu</Label>
                    <Input
                      id="regConfirm"
                      type="password"
                      value={regConfirm}
                      onChange={(e) => setRegConfirm(e.target.value)}
                      placeholder="Xác nhận mật khẩu"
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full gap-2" disabled={busy}>
                  <UserPlus className="h-4 w-4" />
                  {busy ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
                </Button>

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("login");
                      setFeedback(null);
                    }}
                    className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Bạn đã có tài khoản?
                  </button>
                </div>
              </form>
            )}

            {activeTab === "login" && (
              <form className="max-w-md space-y-4" onSubmit={handleLogin}>
                <div>
                  <h2 className="text-lg font-semibold text-card-foreground">
                    Đăng nhập tài khoản
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Sử dụng tài khoản của bạn để đồng bộ dữ liệu theo dõi độ rung
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="loginEmail">Địa chỉ Email</Label>
                  <Input
                    id="loginEmail"
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="tenban@example.com"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="loginPassword">Mật khẩu</Label>
                  <Input
                    id="loginPassword"
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Nhập mật khẩu..."
                    required
                  />
                  <div className="pt-1 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("forgot");
                        setFeedback(null);
                      }}
                      className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    >
                      Bạn quên mật khẩu?
                    </button>
                  </div>
                </div>

                <Button type="submit" className="w-full gap-2" disabled={busy}>
                  <LogIn className="h-4 w-4" />
                  {busy ? "Đang xử lý..." : "Đăng nhập"}
                </Button>

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("register");
                      setFeedback(null);
                    }}
                    className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Bạn chưa có tài khoản?
                  </button>
                </div>
              </form>
            )}

            {activeTab === "forgot" && (
              <form className="max-w-md space-y-4" onSubmit={handleForgot}>
                <div>
                  <h2 className="text-lg font-semibold text-card-foreground">
                    Quên mật khẩu
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Nhập địa chỉ email đã đăng ký để nhận liên kết đặt lại mật khẩu
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="forgotEmail">Địa chỉ Email</Label>
                  <Input
                    id="forgotEmail"
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="tenban@example.com"
                    required
                  />
                </div>

                <Button type="submit" className="w-full gap-2" disabled={busy}>
                  <Mail className="h-4 w-4" />
                  Gửi yêu cầu đặt lại mật khẩu
                </Button>

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("login");
                      setFeedback(null);
                    }}
                    className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Quay lại đăng nhập
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
