import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  CheckSquare,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  Settings
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/tasks", label: "My tasks", icon: ListTodo, end: false },
  { to: "/settings", label: "Settings", icon: Settings, end: false }
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleSignOut() {
    logout();
    navigate("/login");
  }

  const userInitial = user?.name?.[0]?.toUpperCase() || "U";

  return (
    <div className="d-flex flex-column flex-lg-row min-vh-100 bg-light">
      {/* Mobile top navigation */}
      <nav className="navbar navbar-dark bg-dark d-lg-none px-3">
        <span className="navbar-brand d-flex align-items-center gap-2 fw-bold mb-0">
          <span className="brand-badge rounded-3 d-inline-flex align-items-center justify-content-center">
            <CheckSquare size={18} />
          </span>
          TaskFlow
        </span>

        <button
          type="button"
          className="btn btn-outline-light btn-sm"
          aria-label="Toggle navigation"
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          <Menu size={18} />
        </button>

        {mobileMenuOpen && (
          <div className="w-100 pt-3 pb-2 border-top border-secondary mt-2">
            <div className="nav flex-column gap-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `nav-link d-flex align-items-center gap-2 rounded px-3 py-2 ${
                      isActive ? "bg-primary text-white" : "text-light"
                    }`
                  }
                >
                  <Icon size={17} /> {label}
                </NavLink>
              ))}
            </div>

            <div className="d-flex align-items-center justify-content-between border-top border-secondary mt-3 pt-3 text-light">
              <div className="small text-truncate me-2">
                <div className="fw-semibold">{user?.name}</div>
                <div className="text-secondary">{user?.email}</div>
              </div>
              <button className="btn btn-outline-light btn-sm" onClick={handleSignOut}>
                <LogOut size={15} className="me-1" /> Sign out
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Desktop sidebar */}
      <aside className="app-sidebar d-none d-lg-flex flex-column bg-dark text-white p-3">
        <div className="d-flex align-items-center gap-2 px-2 py-2 mb-4">
          <span className="brand-badge rounded-3 d-inline-flex align-items-center justify-content-center">
            <CheckSquare size={19} />
          </span>
          <span className="fs-5 fw-bold tracking-tight">TaskFlow</span>
        </div>

        <div className="text-uppercase text-secondary fw-semibold px-2 mb-2 sidebar-heading">
          Workspace
        </div>

        <nav className="nav flex-column gap-1 mb-auto">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `nav-link d-flex align-items-center gap-2 rounded-2 px-3 py-2 ${
                  isActive ? "bg-primary text-white fw-semibold" : "text-white-50 sidebar-link"
                }`
              }
            >
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-top border-secondary pt-3 mt-3">
          <div className="d-flex align-items-center gap-2 px-1 mb-3">
            <div className="user-avatar rounded-circle bg-primary text-white fw-bold d-flex align-items-center justify-content-center flex-shrink-0">
              {userInitial}
            </div>
            <div className="min-w-0">
              <div className="small fw-semibold text-truncate">{user?.name}</div>
              <div className="text-secondary text-truncate user-email">{user?.email}</div>
            </div>
          </div>

          <button
            className="btn btn-outline-secondary text-light w-100 d-flex align-items-center justify-content-center gap-2 btn-sm"
            onClick={handleSignOut}
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main workspace area */}
      <main className="app-main flex-grow-1 d-flex flex-column min-w-0">
        <header className="bg-white border-bottom px-4 py-3 d-none d-lg-flex align-items-center justify-content-between">
          <span className="text-secondary small">Personal workspace</span>
          <span className="badge rounded-pill text-bg-success-subtle text-success border border-success-subtle">
            ● Workspace active
          </span>
        </header>

        <div className="container-fluid p-3 p-md-4 app-container">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
