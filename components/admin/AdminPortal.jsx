"use client";

import { useCallback, useEffect, useState } from "react";

// Talks to the Python scraper backend directly — the frontend is a static
// export with no server of its own. Auth is a signed session token issued by
// POST /admin/login and kept in sessionStorage, sent back as X-Admin-Session.
const BACKEND_BASE = "https://api.theinstaviewer.com/api/v2";
const SESSION_KEY = "tiv_admin_session";

const getToken = () =>
  typeof window === "undefined" ? "" : window.sessionStorage.getItem(SESSION_KEY) || "";
const setToken = (token) => window.sessionStorage.setItem(SESSION_KEY, token);
const clearToken = () => window.sessionStorage.removeItem(SESSION_KEY);

const adminFetch = (path, options = {}) =>
  fetch(`${BACKEND_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-Admin-Session": getToken(),
      ...(options.headers || {}),
    },
  });

const STATUS_CONFIG = {
  active:          { cls: "success", label: "Active" },
  failed:          { cls: "danger",  label: "Failed" },
  pending:         { cls: "warning", label: "Pending" },
  session_expired: { cls: "warning", label: "Session Expired" },
};

function StatusBadge({ status }) {
  const { cls, label } = STATUS_CONFIG[status] || { cls: "secondary", label: status };
  return <span className={`badge text-bg-${cls}`}>{label}</span>;
}

function LoginTypeBadge({ loginType }) {
  return loginType === "sessionid"
    ? <span className="badge text-bg-info">Session ID</span>
    : <span className="badge text-bg-secondary">Password</span>;
}

function parseProxyHost(proxy) {
  if (!proxy) return null;
  try {
    const atMatch = proxy.match(/@([^:@/]+)/);
    if (atMatch) return atMatch[1];
    return new URL(proxy).hostname;
  } catch {
    return proxy.split("@").pop().split(":")[0] || null;
  }
}

function IpBadge({ proxy }) {
  if (!proxy) {
    return <span className="badge text-bg-secondary">🖥️ Contabo IP</span>;
  }
  const host = parseProxyHost(proxy);
  return (
    <span className="badge text-bg-info text-dark" title={proxy}>
      🔗 {host || "Proxy"}
    </span>
  );
}

function LoginForm({ onSuccess }) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${BACKEND_BASE}/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        setError(data.error || "Login failed");
        return;
      }
      setToken(data.token);
      onSuccess();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card shadow-sm border-0">
      <div className="card-body p-4">
        <h1 className="h4 mb-1">Admin Login</h1>
        <p className="text-muted small mb-4">
          Sign in to manage Instagram scraper accounts for the Python backend.
        </p>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <form onSubmit={submit}>
          <div className="mb-3">
            <label htmlFor="adminPassword" className="form-label">
              Admin password
            </label>
            <input
              id="adminPassword"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              disabled={loading}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary w-100" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}

function AddAccountForm({ onAdded }) {
  const [username, setUsername] = useState("");
  const [sessionid, setSessionid] = useState("");
  const [proxy, setProxy] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [emailAppPassword, setEmailAppPassword] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!sessionid.trim() && !password.trim()) {
      setError("Provide either a Session ID or a Password.");
      return;
    }
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await adminFetch("/admin/accounts", {
        method: "POST",
        body: JSON.stringify({
          username: username.trim(),
          sessionid: sessionid.trim() || null,
          password: password.trim() || null,
          proxy: proxy.trim() || null,
          email: email.trim() || null,
          email_app_password: emailAppPassword.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add account");
        return;
      }

      setUsername("");
      setSessionid("");
      setProxy("");
      setPassword("");
      setEmail("");
      setEmailAppPassword("");
      setSuccess(`@${data.account?.username || username} added and logged in.`);
      onAdded();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card shadow-sm border-0 h-100">
      <div className="card-body p-4">
        <h2 className="h5 mb-1">Add Instagram account</h2>
        <p className="text-muted small mb-3">
          Paste the <strong>sessionid</strong> cookie from a logged-in browser — no password
          needed, no checkpoint triggered.
        </p>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        {success && <div className="alert alert-success py-2">{success}</div>}
        <form onSubmit={submit}>
          <div className="mb-3">
            <label htmlFor="igUsername" className="form-label fw-semibold">
              Instagram username
            </label>
            <input
              id="igUsername"
              type="text"
              className="form-control"
              placeholder="e.g. myaccount"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="off"
              disabled={loading}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="igSessionId" className="form-label fw-semibold">
              Session ID <span className="badge text-bg-info ms-1">Recommended</span>
            </label>
            <textarea
              id="igSessionId"
              className="form-control font-monospace"
              rows={3}
              placeholder="Paste sessionid cookie value here…"
              value={sessionid}
              onChange={(e) => setSessionid(e.target.value)}
              autoComplete="off"
              disabled={loading}
              style={{ fontSize: "0.78rem" }}
            />
            <div className="form-text">
              In Chrome: Instagram → F12 → Application → Cookies → <code>sessionid</code>
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="igProxy" className="form-label">
              Proxy <span className="text-muted">(optional)</span>
            </label>
            <input
              id="igProxy"
              type="text"
              className="form-control"
              placeholder="http://user:pass@host:port"
              value={proxy}
              onChange={(e) => setProxy(e.target.value)}
              disabled={loading}
            />
            <div className="form-text">Leave blank to use Contabo server IP directly.</div>
          </div>

          <button
            type="button"
            className="btn btn-sm btn-link text-muted px-0 mb-3"
            onClick={() => setShowAdvanced((v) => !v)}
          >
            {showAdvanced ? "▲ Hide advanced options" : "▼ Advanced options (password / email challenge)"}
          </button>

          {showAdvanced && (
            <>
              <div className="mb-3">
                <label htmlFor="igPassword" className="form-label">
                  Password <span className="text-muted">(alternative to Session ID)</span>
                </label>
                <input
                  id="igPassword"
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  disabled={loading}
                />
              </div>
              <hr className="my-2" />
              <p className="small text-muted mb-2">
                Email auto-resolve — if Instagram emails a verification code, the backend
                fetches it automatically.
              </p>
              <div className="mb-3">
                <label htmlFor="igRecoveryEmail" className="form-label">
                  Recovery Gmail address
                </label>
                <input
                  id="igRecoveryEmail"
                  type="email"
                  className="form-control"
                  placeholder="name@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="off"
                  disabled={loading}
                />
              </div>
              <div className="mb-3">
                <label htmlFor="igEmailAppPassword" className="form-label">
                  Gmail App Password
                </label>
                <input
                  id="igEmailAppPassword"
                  type="text"
                  className="form-control"
                  placeholder="abcd efgh ijkl mnop"
                  value={emailAppPassword}
                  onChange={(e) => setEmailAppPassword(e.target.value)}
                  autoComplete="off"
                  disabled={loading}
                />
                <div className="form-text">
                  16-char code from Google Account → Security → App passwords.
                </div>
              </div>
            </>
          )}

          <button type="submit" className="btn btn-success w-100" disabled={loading}>
            {loading ? "Adding & logging in…" : "Add account"}
          </button>
        </form>
      </div>
    </div>
  );
}

function EmailChallengeCell({ account, onChanged }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [appPassword, setAppPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const configured = Boolean(account.email_challenge_configured);

  const save = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await adminFetch(
        `/admin/accounts/${encodeURIComponent(account.username)}/email-challenge`,
        {
          method: "PUT",
          body: JSON.stringify({ email, app_password: appPassword }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save");
        return;
      }
      setAppPassword("");
      setOpen(false);
      onChanged();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const clear = async () => {
    if (!window.confirm(`Stop auto-resolving email codes for @${account.username}?`)) return;

    setLoading(true);
    setError("");
    try {
      const res = await adminFetch(
        `/admin/accounts/${encodeURIComponent(account.username)}/email-challenge`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to clear");
        return;
      }
      setOpen(false);
      onChanged();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <div className="d-flex align-items-center gap-2">
        <span className={`badge text-bg-${configured ? "success" : "secondary"}`}>
          {configured ? "Auto-code on" : "Not set"}
        </span>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={() => {
            setEmail("");
            setAppPassword("");
            setError("");
            setOpen(true);
          }}
        >
          {configured ? "Edit" : "Set up"}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={save} className="border rounded p-2 bg-white" style={{ minWidth: 260 }}>
      {error && <div className="alert alert-danger py-1 px-2 small mb-2">{error}</div>}
      <div className="mb-2">
        <label className="form-label small mb-1">Recovery Gmail</label>
        <input
          type="email"
          className="form-control form-control-sm"
          placeholder="name@gmail.com"
          value={email}
          onChange={(ev) => setEmail(ev.target.value)}
          autoComplete="off"
          disabled={loading}
          required
        />
      </div>
      <div className="mb-2">
        <label className="form-label small mb-1">Gmail App Password</label>
        <input
          type="text"
          className="form-control form-control-sm"
          placeholder="abcd efgh ijkl mnop"
          value={appPassword}
          onChange={(ev) => setAppPassword(ev.target.value)}
          autoComplete="off"
          disabled={loading}
          required
        />
        <div className="form-text">16-char code from Google App passwords — not the regular password.</div>
      </div>
      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-sm btn-success" disabled={loading}>
          {loading ? "Saving…" : "Save & retry login"}
        </button>
        {configured && (
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={clear}
            disabled={loading}
          >
            Clear
          </button>
        )}
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={() => setOpen(false)}
          disabled={loading}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function ProxyCell({ account, onChanged }) {
  const [open, setOpen] = useState(false);
  const [proxy, setProxy] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const save = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await adminFetch(
        `/admin/accounts/${encodeURIComponent(account.username)}/proxy`,
        {
          method: "PUT",
          body: JSON.stringify({ proxy: proxy.trim() || null }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save");
        return;
      }
      if (!data.ok) {
        setError("Saved, but relogin through the new proxy failed — check the account status.");
        return;
      }
      setOpen(false);
      onChanged();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <div className="d-flex align-items-center gap-2">
        <span className="small text-muted">{account.proxy || "—"}</span>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={() => {
            setProxy(account.proxy || "");
            setError("");
            setOpen(true);
          }}
        >
          Edit
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={save} className="border rounded p-2 bg-white" style={{ minWidth: 260 }}>
      {error && <div className="alert alert-danger py-1 px-2 small mb-2">{error}</div>}
      <div className="mb-2">
        <label className="form-label small mb-1">Proxy URL</label>
        <input
          type="text"
          className="form-control form-control-sm"
          placeholder="http://user:pass@host:port (blank to clear)"
          value={proxy}
          onChange={(ev) => setProxy(ev.target.value)}
          autoComplete="off"
          disabled={loading}
        />
        <div className="form-text">
          Saving forces an immediate relogin through the new proxy (the cached session is dropped
          first, since reusing one across IPs can trip Instagram's anomaly detection).
        </div>
      </div>
      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-sm btn-success" disabled={loading}>
          {loading ? "Saving & relogging in…" : "Save & relogin"}
        </button>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={() => setOpen(false)}
          disabled={loading}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function AccountList({ accounts, loading, onRefresh, onRemove }) {
  const [removing, setRemoving] = useState(null);

  // Refresh every 2 min so expired sessions appear without manual click
  useEffect(() => {
    const id = setInterval(onRefresh, 120_000);
    return () => clearInterval(id);
  }, [onRefresh]);

  const remove = async (username) => {
    if (!window.confirm(`Remove @${username} from the scraper pool?`)) return;

    setRemoving(username);
    try {
      const res = await adminFetch(`/admin/accounts/${encodeURIComponent(username)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        window.alert(data.error || "Failed to remove account");
        return;
      }
      onRemove();
    } catch {
      window.alert("Network error. Please try again.");
    } finally {
      setRemoving(null);
    }
  };

  return (
    <div className="card shadow-sm border-0">
      <div className="card-body p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h5 mb-0">Scraper accounts</h2>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={onRefresh}
            disabled={loading}
          >
            Refresh
          </button>
        </div>

        {loading && !accounts.length ? (
          <div className="text-center py-4 text-muted">Loading accounts…</div>
        ) : !accounts.length ? (
          <div className="text-center py-4 text-muted">
            No accounts yet. Add one using the form.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Login</th>
                  <th>Status</th>
                  <th>Connection</th>
                  <th>Proxy</th>
                  <th>Email auto-code</th>
                  <th>Added</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {accounts.map((account) => (
                  <tr key={account.username}>
                    <td className="fw-semibold">@{account.username}</td>
                    <td>
                      <LoginTypeBadge loginType={account.login_type} />
                    </td>
                    <td>
                      <StatusBadge status={account.status} />
                      {account.reason && (
                        <div className="small text-danger mt-1" style={{ maxWidth: 200 }}>
                          {account.reason}
                        </div>
                      )}
                    </td>
                    <td>
                      <IpBadge proxy={account.proxy} />
                    </td>
                    <td>
                      <ProxyCell account={account} onChanged={onRefresh} />
                    </td>
                    <td>
                      <EmailChallengeCell account={account} onChanged={onRefresh} />
                    </td>
                    <td className="small text-muted">
                      {account.added_at
                        ? new Date(account.added_at).toLocaleString()
                        : "—"}
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => remove(account.username)}
                        disabled={removing === account.username}
                      >
                        {removing === account.username ? "Removing…" : "Remove"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminPortal() {
  const [authenticated, setAuthenticated] = useState(false);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [configError, setConfigError] = useState("");

  const loadAccounts = useCallback(async () => {
    if (!getToken()) {
      setAuthenticated(false);
      setAccounts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setConfigError("");

    try {
      const res = await adminFetch("/admin/accounts");
      const data = await res.json();

      if (res.status === 401) {
        clearToken();
        setAuthenticated(false);
        setAccounts([]);
        return;
      }

      if (!res.ok) {
        setConfigError(data.error || "Failed to load accounts.");
        return;
      }

      setAuthenticated(true);
      setAccounts(data.accounts || []);
    } catch {
      setConfigError("Failed to reach the scraper backend.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const logout = () => {
    clearToken();
    setAuthenticated(false);
    setAccounts([]);
  };

  return (
    <div className="admin-portal min-vh-100 bg-light">
      <nav className="navbar navbar-dark bg-dark mb-4">
        <div className="container">
          <span className="navbar-brand mb-0 h1">TheInstaViewer Admin</span>
          {authenticated && (
            <button type="button" className="btn btn-outline-light btn-sm" onClick={logout}>
              Log out
            </button>
          )}
        </div>
      </nav>

      <div className="container pb-5">
        {configError && <div className="alert alert-danger">{configError}</div>}
        {!authenticated ? (
          <div className="row justify-content-center">
            <div className="col-md-5">
              <LoginForm onSuccess={loadAccounts} />
            </div>
          </div>
        ) : (
          <div className="row g-4">
            <div className="col-lg-4">
              <AddAccountForm onAdded={loadAccounts} />
            </div>
            <div className="col-lg-8">
              <AccountList
                accounts={accounts}
                loading={loading}
                onRefresh={loadAccounts}
                onRemove={loadAccounts}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
