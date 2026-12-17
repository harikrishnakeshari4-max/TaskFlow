import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CheckSquare, Eye, EyeOff } from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const { authenticate } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const endpoint = `/auth/${isRegister ? "register" : "login"}`;
      const { data } = await api.post(endpoint, form);
      authenticate(data);
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-3">
      <div className="card border-0 shadow-sm w-100" style={{ maxWidth: "380px" }}>
        <div className="card-body p-4">
          <div className="d-flex align-items-center gap-2 mb-3 fw-bold fs-5">
            <span className="brand-badge rounded-3 d-inline-flex align-items-center justify-content-center">
              <CheckSquare size={18} />
            </span>
            TaskFlow
          </div>

          <h1 className="h4 fw-bold mb-3">
            {isRegister ? "Create account" : "Sign in"}
          </h1>

          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <div className="mb-3">
                <label className="form-label small fw-semibold" htmlFor="auth-name">
                  Full name
                </label>
                <input
                  id="auth-name"
                  className="form-control"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  minLength="2"
                  maxLength="60"
                  placeholder="Your name"
                />
              </div>
            )}

            <div className="mb-3">
              <label className="form-label small fw-semibold" htmlFor="auth-email">
                Email
              </label>
              <input
                id="auth-email"
                className="form-control"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
              />
            </div>

            <div className="mb-4">
              <label className="form-label small fw-semibold" htmlFor="auth-password">
                Password
              </label>
              <div className="input-group">
                <input
                  id="auth-password"
                  className="form-control"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  minLength="8"
                  placeholder="Minimum 8 characters"
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={busy}
            >
              {busy && (
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                />
              )}
              {busy ? "Please wait…" : isRegister ? "Create account" : "Sign in"}
            </button>
          </form>

          <p className="text-center text-secondary small mt-3 mb-0">
            {isRegister ? "Already have an account?" : "New to TaskFlow?"}{" "}
            <Link
              className="fw-semibold text-decoration-none"
              to={isRegister ? "/login" : "/register"}
            >
              {isRegister ? "Sign in" : "Create account"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
