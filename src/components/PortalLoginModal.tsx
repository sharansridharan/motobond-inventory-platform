import { useState } from "react";
import { Lock, LogIn, ShieldCheck, UserCheck } from "lucide-react";
import { authApi, type AuthUser } from "../services/api";

interface PortalLoginModalProps {
  targetPortal: "employee" | "admin";
  onSuccess: (user: AuthUser, portal: "employee" | "admin") => void;
  onClose: () => void;
}

export function PortalLoginModal({
  targetPortal,
  onSuccess,
  onClose,
}: PortalLoginModalProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isAdmin = targetPortal === "admin";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await authApi.login({
        email: email.trim(),
        password,
        portal: targetPortal,
      });
      onSuccess(result.user, targetPortal);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Authentication failed. Check your credentials and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="portal-login-title">
      <div className="modal" style={{ maxWidth: 440, textAlign: "left" }}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close sign in">
          ✕
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <span
            className="icon-box"
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              background: "#fff0ec",
              color: "#fd3706",
              display: "grid",
              placeItems: "center",
            }}
          >
            {isAdmin ? <ShieldCheck size={20} /> : <UserCheck size={20} />}
          </span>
          <div>
            <span className="eyebrow" style={{ marginBottom: 2 }}>
              <span /> {isAdmin ? "ADMINISTRATOR ACCESS" : "OPERATIONS ACCESS"}
            </span>
            <h3 id="portal-login-title" style={{ margin: 0, fontSize: 20 }}>
              Sign in to {isAdmin ? "Admin Portal" : "Employee Portal"}
            </h3>
          </div>
        </div>

        <p style={{ fontSize: 13, color: "#66626c", marginBottom: 18, lineHeight: 1.5 }}>
          {isAdmin
            ? "Sign in with your Motobond Administrator credentials (Sharan) to manage products, vendors, purchasing, and stock."
            : "Sign in with your Warehouse Operator credentials to manage inventory, receive stock, and log tape cuts."}
        </p>

        <form onSubmit={handleSubmit}>
          <label>
            Work Email
            <input
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={
                isAdmin ? "sharan@motobondindustries.com" : "operator@motobondindustries.com"
              }
            />
          </label>

          <label>
            Password
            <div style={{ position: "relative" }}>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                style={{ width: "100%", paddingRight: 36 }}
              />
              <Lock
                size={15}
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#8f8b94",
                  pointerEvents: "none",
                }}
              />
            </div>
          </label>

          {error && (
            <div
              role="alert"
              style={{
                background: "#fef2f2",
                border: "1px solid #fecaca",
                color: "#b91c1c",
                borderRadius: 8,
                padding: "9px 12px",
                fontSize: 12.5,
                fontWeight: 600,
                marginBottom: 14,
              }}
            >
              {error}
            </div>
          )}

          <div className="modal-actions" style={{ justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="button button--secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="button" disabled={loading}>
              <LogIn size={15} /> {loading ? "Signing in..." : "Sign in"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PortalLoginModal;
