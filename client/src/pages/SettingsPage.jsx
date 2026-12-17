import { useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function SettingsPage() {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileMessage, setProfileMessage] = useState(null);

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState(null);

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setProfileBusy(true);
    setProfileMessage(null);

    try {
      const { data } = await api.patch("/auth/profile", { name });
      updateUser(data.user);
      setProfileMessage({ type: "success", text: "Profile updated successfully." });
    } catch (err) {
      setProfileMessage({
        type: "danger",
        text: err.response?.data?.message || "Could not update profile."
      });
    } finally {
      setProfileBusy(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    setPasswordMessage(null);

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordMessage({ type: "danger", text: "New passwords do not match." });
      return;
    }

    setPasswordBusy(true);
    try {
      await api.patch("/auth/password", {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword
      });
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordMessage({ type: "success", text: "Password changed successfully." });
    } catch (err) {
      setPasswordMessage({
        type: "danger",
        text: err.response?.data?.message || "Could not update password."
      });
    } finally {
      setPasswordBusy(false);
    }
  }

  return (
    <div>
      <div className="mb-4">
        <span className="text-uppercase text-secondary fw-semibold small">Account</span>
        <h1 className="h3 fw-bold mt-1 mb-1">Settings</h1>
        <p className="text-secondary small mb-0">
          Manage your profile details and account security.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <h5 className="card-title fw-bold mb-1">Profile details</h5>
              <p className="text-secondary small mb-4">
                Update your display name shown across your workspace.
              </p>

              {profileMessage && (
                <div className={`alert alert-${profileMessage.type} py-2 small`} role="alert">
                  {profileMessage.text}
                </div>
              )}

              <form onSubmit={handleProfileSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold" htmlFor="profile-name">
                    Full name
                  </label>
                  <input
                    id="profile-name"
                    className="form-control"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    minLength="2"
                    maxLength="60"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold" htmlFor="profile-email">
                    Email address
                  </label>
                  <input
                    id="profile-email"
                    className="form-control"
                    value={user?.email || ""}
                    disabled
                  />
                </div>

                <button type="submit" className="btn btn-primary" disabled={profileBusy}>
                  {profileBusy ? "Saving…" : "Save profile"}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <h5 className="card-title fw-bold mb-1">Change password</h5>
              <p className="text-secondary small mb-4">
                Choose a strong password with at least 8 characters.
              </p>

              {passwordMessage && (
                <div className={`alert alert-${passwordMessage.type} py-2 small`} role="alert">
                  {passwordMessage.text}
                </div>
              )}

              <form onSubmit={handlePasswordSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold" htmlFor="current-password">
                    Current password
                  </label>
                  <input
                    id="current-password"
                    type="password"
                    className="form-control"
                    value={passwords.currentPassword}
                    onChange={(event) =>
                      setPasswords((prev) => ({ ...prev, currentPassword: event.target.value }))
                    }
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold" htmlFor="new-password">
                    New password
                  </label>
                  <input
                    id="new-password"
                    type="password"
                    className="form-control"
                    value={passwords.newPassword}
                    onChange={(event) =>
                      setPasswords((prev) => ({ ...prev, newPassword: event.target.value }))
                    }
                    minLength="8"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold" htmlFor="confirm-password">
                    Confirm new password
                  </label>
                  <input
                    id="confirm-password"
                    type="password"
                    className="form-control"
                    value={passwords.confirmPassword}
                    onChange={(event) =>
                      setPasswords((prev) => ({ ...prev, confirmPassword: event.target.value }))
                    }
                    minLength="8"
                    required
                  />
                </div>

                <button type="submit" className="btn btn-outline-primary" disabled={passwordBusy}>
                  {passwordBusy ? "Updating…" : "Update password"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
