"use client";

import { useCallback, useEffect, useState } from "react";
import s from "./Admin.module.css";

const BACKEND_BASE = "https://api.theinstaviewer.com/api/v2";
const SESSION_KEY  = "tiv_admin_session";

const getToken   = () => (typeof window === "undefined" ? "" : window.sessionStorage.getItem(SESSION_KEY) || "");
const setToken   = (t) => window.sessionStorage.setItem(SESSION_KEY, t);
const clearToken = ()  => window.sessionStorage.removeItem(SESSION_KEY);

const adminFetch = (path, opts = {}) =>
  fetch(`${BACKEND_BASE}${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", "X-Admin-Session": getToken(), ...(opts.headers || {}) },
  });

// Proxies that are datacenter (skip for Instagram accounts)
const DATACENTER_IPS = new Set(["104.252.75.101", "31.98.14.111"]);

// ── Icons (inline SVG) ────────────────────────────────────────────────────────

function IconAccounts() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>;
}
function IconProxy() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/><path d="m4.93 4.93 2.12 2.12m9.9 9.9 2.12 2.12M4.93 19.07l2.12-2.12m9.9-9.9 2.12-2.12"/></svg>;
}
function IconLogout() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
}
function IconCopy() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>;
}
function IconTrash() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>;
}
function IconSearch() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>;
}
function IconRefresh() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M3 22v-6h6"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/></svg>;
}
function IconCheck() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
}
function IconPlus() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
}
function IconChrome() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><line x1="21.17" y1="8" x2="12" y2="8"/><line x1="3.95" y1="6.06" x2="8.54" y2="14"/><line x1="10.88" y1="21.94" x2="15.46" y2="14"/></svg>;
}
function IconDownload() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>;
}
function IconSources() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>;
}
function IconTracker() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="M7 16l4-4 4 4 5-6"/></svg>;
}
function IconCache() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v6c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 11v6c0 1.7 4 3 9 3s9-1.3 9-3v-6"/></svg>;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function CopyBtn({ text, label = "Copy", small = false }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); } catch { /* ignore */ }
    setDone(true);
    setTimeout(() => setDone(false), 2000);
  };
  const cls = small ? s.btnSmOutline : s.btnOutline;
  return (
    <button type="button" className={cls} onClick={copy} style={done ? { borderColor: "#86efac", color: "#16a34a" } : {}}>
      {done ? <IconCheck /> : <IconCopy />}
      {done ? "Copied!" : label}
    </button>
  );
}

function parseProxyHost(proxy) {
  if (!proxy) return null;
  try {
    const m = proxy.match(/@([^:@/]+)/);
    if (m) return m[1];
    return new URL(proxy).hostname;
  } catch { return proxy.split("@").pop()?.split(":")[0] || null; }
}

function chromeCmd(ip, port) {
  return `Start-Process "chrome.exe" "--proxy-server=\`"http://${ip}:${port}\`" --proxy-bypass-list=\`"<-loopback>\`" --user-data-dir=\`"C:\\Temp\\chrome-proxy-${ip.replace(/\./g, "-")}\`""`;
}

// ── Login ─────────────────────────────────────────────────────────────────────

function LoginPage({ onSuccess }) {
  const [pw, setPw]     = useState("");
  const [err, setErr]   = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const res  = await fetch(`${BACKEND_BASE}/admin/login`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) { setErr(data.error || "Invalid password"); return; }
      setToken(data.token);
      onSuccess();
    } catch { setErr("Network error — check connection."); }
    finally   { setBusy(false); }
  };

  return (
    <div className={s.loginWrap}>
      <div className={s.loginCard}>
        <div className={s.loginBrand}>
          <img
            src="/assets/images/TheInstaViewer-logo.webp"
            alt="TheInstaViewer"
            style={{ width: 38, height: 38, borderRadius: 10, objectFit: "cover", flexShrink: 0 }}
          />
          <div>
            <div style={{ fontSize: "0.9rem", fontWeight: 700, color: "#0f172a", lineHeight: 1.2 }}>TheInstaViewer</div>
            <div style={{ fontSize: "0.7rem", color: "#94a3b8" }}>Admin Panel</div>
          </div>
        </div>
        <h1 className={s.loginTitle}>Sign in</h1>
        <p className={s.loginSub}>Enter your admin password to continue.</p>
        {err && <div className={s.alertDanger}>{err}</div>}
        <form onSubmit={submit}>
          <div className={s.formGroup}>
            <label className={s.label} htmlFor="pw">Password</label>
            <input id="pw" type="password" className={s.input}
              value={pw} onChange={(e) => setPw(e.target.value)}
              autoComplete="current-password" disabled={busy} required />
          </div>
          <button type="submit" className={s.btnPrimary} style={{ width: "100%", justifyContent: "center" }} disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ── Badges ────────────────────────────────────────────────────────────────────

const STATUS_MAP = {
  active:          { cls: s.badgeGreen,  label: "Active" },
  failed:          { cls: s.badgeRed,    label: "Failed" },
  pending:         { cls: s.badgeAmber,  label: "Pending" },
  session_expired: { cls: s.badgeAmber,  label: "Session Expired" },
};

function StatusBadge({ status }) {
  const { cls, label } = STATUS_MAP[status] || { cls: s.badgeGray, label: status };
  return <span className={`${s.badge} ${cls}`}>{label}</span>;
}

function ProxyBadge({ proxy }) {
  if (!proxy) return <span className={`${s.badge} ${s.badgeGray}`}>Contabo IP</span>;
  const host = parseProxyHost(proxy);
  return <span className={`${s.badge} ${s.badgePurple}`} title={proxy}>{host || "Proxy"}</span>;
}

// ── Email Challenge cell ───────────────────────────────────────────────────────

function EmailChallengeCell({ account, onChanged }) {
  const [open, setOpen]   = useState(false);
  const [email, setEmail] = useState("");
  const [pw, setPw]       = useState("");
  const [busy, setBusy]   = useState(false);
  const [err, setErr]     = useState("");
  const configured = Boolean(account.email_challenge_configured);

  const save = async (e) => {
    e.preventDefault(); setBusy(true); setErr("");
    try {
      const res = await adminFetch(`/admin/accounts/${encodeURIComponent(account.username)}/email-challenge`, {
        method: "PUT", body: JSON.stringify({ email, app_password: pw }),
      });
      const d = await res.json();
      if (!res.ok) { setErr(d.error || "Failed"); return; }
      setOpen(false); onChanged();
    } catch { setErr("Network error."); }
    finally   { setBusy(false); }
  };

  const clear = async () => {
    if (!confirm(`Remove email auto-code for @${account.username}?`)) return;
    setBusy(true);
    try {
      await adminFetch(`/admin/accounts/${encodeURIComponent(account.username)}/email-challenge`, { method: "DELETE" });
      setOpen(false); onChanged();
    } catch { /* ignore */ }
    finally { setBusy(false); }
  };

  if (!open) return (
    <div className={s.row}>
      <span className={`${s.badge} ${configured ? s.badgeGreen : s.badgeGray}`}>
        {configured ? "On" : "Off"}
      </span>
      <button className={s.btnSmOutline} onClick={() => { setEmail(""); setPw(""); setErr(""); setOpen(true); }}>
        {configured ? "Edit" : "Set up"}
      </button>
    </div>
  );

  return (
    <form onSubmit={save} className={s.inlineForm} style={{ minWidth: 240 }}>
      {err && <div className={s.alertDanger}>{err}</div>}
      <div className={s.formGroup}>
        <label className={s.label}>Recovery Gmail</label>
        <input type="email" className={s.input} placeholder="name@gmail.com"
          value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} required />
      </div>
      <div className={s.formGroup}>
        <label className={s.label}>App Password</label>
        <input type="text" className={s.input} placeholder="abcd efgh ijkl mnop"
          value={pw} onChange={(e) => setPw(e.target.value)} disabled={busy} required />
      </div>
      <div className={s.row}>
        <button type="submit" className={s.btnSmPurple} disabled={busy}>{busy ? "Saving…" : "Save"}</button>
        {configured && <button type="button" className={s.btnDanger} onClick={clear} disabled={busy}>Clear</button>}
        <button type="button" className={s.btnSmOutline} onClick={() => setOpen(false)} disabled={busy}>Cancel</button>
      </div>
    </form>
  );
}

// ── Proxy cell (inline edit per-account) ─────────────────────────────────────

function ProxyCell({ account, savedProxies, onChanged }) {
  const [open, setOpen]     = useState(false);
  const [mode, setMode]     = useState("saved");
  const [sel, setSel]       = useState("");
  const [custom, setCustom] = useState("");
  const [busy, setBusy]     = useState(false);
  const [err, setErr]       = useState("");

  const save = async (e) => {
    e.preventDefault(); setBusy(true); setErr("");
    const url = mode === "custom" ? custom.trim() || null
      : mode === "none" ? null
      : (savedProxies.find((p) => p.id === sel)?.url || null);
    try {
      const res = await adminFetch(`/admin/accounts/${encodeURIComponent(account.username)}/proxy`, {
        method: "PUT", body: JSON.stringify({ proxy: url }),
      });
      const d = await res.json();
      if (!res.ok) { setErr(d.error || "Failed"); return; }
      setOpen(false); onChanged();
    } catch { setErr("Network error."); }
    finally   { setBusy(false); }
  };

  if (!open) return (
    <div className={s.row}>
      <ProxyBadge proxy={account.proxy} />
      <button className={s.btnSmOutline}
        onClick={() => { setSel(""); setCustom(account.proxy || ""); setErr(""); setOpen(true); }}>Edit</button>
    </div>
  );

  return (
    <form onSubmit={save} className={s.inlineForm} style={{ minWidth: 240 }}>
      {err && <div className={s.alertDanger}>{err}</div>}
      <div className={s.formGroup}>
        <label className={s.label}>Proxy</label>
        <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
          {["saved","custom","none"].map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)}
              className={`${s.toggleBtn} ${mode === m ? s.toggleBtnActive : ""}`}
              style={{ borderRadius: 6, padding: "4px 10px", fontSize: "0.78rem", border: "1px solid #e2e8f0" }}>
              {m === "saved" ? "Saved" : m === "custom" ? "Custom" : "None"}
            </button>
          ))}
        </div>
        {mode === "saved" && (
          savedProxies.length ? (
            <select className={s.select} value={sel} onChange={(e) => setSel(e.target.value)} disabled={busy}>
              <option value="">— Select proxy —</option>
              {savedProxies.map((p) => <option key={p.id} value={p.id}>{p.ip}:{p.port}</option>)}
            </select>
          ) : <p className={s.muted} style={{ fontSize: "0.8rem" }}>No saved proxies yet.</p>
        )}
        {mode === "custom" && (
          <input type="text" className={s.input} placeholder="http://user:pass@host:port"
            value={custom} onChange={(e) => setCustom(e.target.value)} disabled={busy} />
        )}
        {mode === "none" && <p className={s.muted} style={{ fontSize: "0.8rem" }}>⚠ Contabo IP will be used.</p>}
      </div>
      <div className={s.row}>
        <button type="submit" className={s.btnSmPurple} disabled={busy}>{busy ? "Saving…" : "Save & relogin"}</button>
        <button type="button" className={s.btnSmOutline} onClick={() => setOpen(false)} disabled={busy}>Cancel</button>
      </div>
    </form>
  );
}

// ── Chrome Launch Button (per account) ───────────────────────────────────────

function ChromeLaunchBtn({ account }) {
  const [copied, setCopied] = useState(false);

  const getCmd = () => {
    if (!account.proxy) return null;
    const m = account.proxy.match(/@([^:@/]+):(\d+)/);
    if (!m) return null;
    return chromeCmd(m[1], m[2]);
  };

  const downloadBat = () => {
    const cmd = getCmd();
    if (!cmd) return;
    const bat = `@echo off\npowershell -Command "${cmd.replace(/"/g, '\\"')}"\n`;
    const blob = new Blob([bat], { type: "text/plain" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `chrome-${account.username}.bat`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyCmd2 = async () => {
    const cmd = getCmd();
    if (!cmd) return;
    try { await navigator.clipboard.writeText(cmd); } catch { /* ignore */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!account.proxy) {
    return <span className={s.muted} style={{ fontSize: "0.75rem" }}>—</span>;
  }

  return (
    <div style={{ display: "flex", gap: 4 }}>
      <button
        type="button"
        className={s.btnSmPurple}
        onClick={downloadBat}
        title="Download .bat — double-click karo Chrome khulega"
      >
        <IconChrome /> .bat
      </button>
      <button
        type="button"
        className={s.btnSmOutline}
        onClick={copyCmd2}
        title="PowerShell command copy karo"
        style={copied ? { borderColor: "#86efac", color: "#16a34a" } : {}}
      >
        {copied ? <IconCheck /> : <IconCopy />}
      </button>
    </div>
  );
}

// ── Add Account Form ──────────────────────────────────────────────────────────

function AddAccountForm({ savedProxies, onAdded }) {
  const [sessionid,   setSessionid]   = useState("");
  const [username,    setUsername]    = useState("");
  const [proxyMode,   setProxyMode]   = useState("saved");
  const [selProxy,    setSelProxy]    = useState("");
  const [customProxy, setCustomProxy] = useState("");
  const [password,    setPassword]    = useState("");
  const [email,       setEmail]       = useState("");
  const [emailPw,     setEmailPw]     = useState("");
  const [adv,         setAdv]         = useState(false);
  const [busy,        setBusy]        = useState(false);
  const [err,         setErr]         = useState("");
  const [ok,          setOk]          = useState("");

  const proxyUrl = () => {
    if (proxyMode === "none")   return null;
    if (proxyMode === "custom") return customProxy.trim() || null;
    return savedProxies.find((p) => p.id === selProxy)?.url || null;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!username.trim()) { setErr("Auto-detect username first."); return; }
    if (!sessionid.trim() && !password.trim()) { setErr("Provide session ID or password."); return; }
    setBusy(true); setErr(""); setOk("");
    try {
      const res = await adminFetch("/admin/accounts", {
        method: "POST",
        body: JSON.stringify({
          username:          username.trim(),
          sessionid:         sessionid.trim() || null,
          password:          password.trim()  || null,
          proxy:             proxyUrl(),
          email:             email.trim()   || null,
          email_app_password:emailPw.trim() || null,
        }),
      });
      const d = await res.json();
      if (!res.ok) { setErr(d.error || "Failed"); return; }
      setSessionid(""); setUsername(""); setSelProxy(""); setCustomProxy("");
      setPassword(""); setEmail(""); setEmailPw("");
      setOk(`@${d.account?.username || username} added ✓`);
      onAdded();
    } catch { setErr("Network error."); }
    finally   { setBusy(false); }
  };

  return (
    <div className={s.card}>
      <div className={s.cardBody}>
        <div className={s.cardHeader}>
          <div>
            <h2 className={s.cardTitle}>Add Account</h2>
            <p className={s.cardSubtitle}>Session ID → auto-detect username</p>
          </div>
        </div>

        {err && <div className={s.alertDanger}>{err}</div>}
        {ok  && <div className={s.alertSuccess}>{ok}</div>}

        <form onSubmit={submit}>
          <div className={s.formGroup}>
            <label className={s.label}>Instagram Username</label>
            <input type="text" className={s.input}
              placeholder="username (without @)"
              value={username}
              onChange={(e) => setUsername(e.target.value.replace("@", "").trim())}
              disabled={busy} />
          </div>

          <div className={s.formGroup}>
            <label className={s.label}>Session ID</label>
            <textarea className={s.textarea} rows={3}
              placeholder="Paste sessionid cookie value…"
              value={sessionid}
              onChange={(e) => setSessionid(e.target.value)}
              disabled={busy} />
            <p className={s.helpText}>F12 → Application → Cookies → <code>sessionid</code></p>
          </div>

          <div className={s.formGroup}>
            <label className={s.label}>Proxy</label>
            <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
              {["saved","custom","none"].map((m) => (
                <button key={m} type="button" onClick={() => setProxyMode(m)}
                  className={`${s.toggleBtn} ${proxyMode === m ? s.toggleBtnActive : ""}`}
                  style={{ borderRadius: 6, padding: "4px 12px", fontSize: "0.78rem", border: "1px solid #e2e8f0" }}>
                  {m === "saved" ? "Saved" : m === "custom" ? "Custom" : "None"}
                </button>
              ))}
            </div>
            {proxyMode === "saved" && (
              savedProxies.length ? (
                <select className={s.select} value={selProxy} onChange={(e) => setSelProxy(e.target.value)} disabled={busy}>
                  <option value="">— Select proxy —</option>
                  {savedProxies.filter((p) => !DATACENTER_IPS.has(p.ip)).map((p) => (
                    <option key={p.id} value={p.id}>{p.ip}:{p.port}</option>
                  ))}
                  {savedProxies.filter((p) => DATACENTER_IPS.has(p.ip)).map((p) => (
                    <option key={p.id} value={p.id}>{p.ip}:{p.port} (datacenter)</option>
                  ))}
                </select>
              ) : <p className={s.muted} style={{ fontSize: "0.8rem" }}>No saved proxies — go to Proxies tab first.</p>
            )}
            {proxyMode === "custom" && (
              <input type="text" className={s.input} placeholder="http://user:pass@host:port"
                value={customProxy} onChange={(e) => setCustomProxy(e.target.value)} disabled={busy} />
            )}
            {proxyMode === "none" && (
              <p className={s.muted} style={{ fontSize: "0.8rem" }}>⚠ Contabo IP — sessions may expire quickly.</p>
            )}
          </div>

          <button type="button" className={s.advToggle} onClick={() => setAdv((v) => !v)}>
            {adv ? "▲ Hide advanced" : "▼ Advanced (password / email)"}
          </button>

          {adv && (
            <>
              <div className={s.formGroup}>
                <label className={s.label}>Password <span className={s.muted}>(alt. to session ID)</span></label>
                <input type="password" className={s.input}
                  value={password} onChange={(e) => setPassword(e.target.value)} disabled={busy} />
              </div>
              <hr className={s.divider} />
              <p className={s.helpText} style={{ marginBottom: 10 }}>Gmail auto-resolve for email challenge codes.</p>
              <div className={s.formGroup}>
                <label className={s.label}>Recovery Gmail</label>
                <input type="email" className={s.input} placeholder="name@gmail.com"
                  value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} />
              </div>
              <div className={s.formGroup}>
                <label className={s.label}>Gmail App Password</label>
                <input type="text" className={s.input} placeholder="abcd efgh ijkl mnop"
                  value={emailPw} onChange={(e) => setEmailPw(e.target.value)} disabled={busy} />
              </div>
            </>
          )}

          <button type="submit" className={s.btnPrimary}
            style={{ width: "100%", justifyContent: "center" }}
            disabled={busy || !username.trim()}>
            <IconPlus />
            {busy ? "Adding & logging in…" : "Add Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ── Accounts Tab ──────────────────────────────────────────────────────────────

function DownloadAccountsBtn() {
  const [busy, setBusy] = useState(false);

  const download = async () => {
    setBusy(true);
    try {
      const res = await fetch(`${BACKEND_BASE}/admin/accounts/export`, {
        headers: { "X-Admin-Session": getToken() },
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        alert(d.error || "Export failed");
        return;
      }
      const blob = await res.blob();
      const cd = res.headers.get("Content-Disposition") || "";
      const match = cd.match(/filename="?([^"]+)"?/);
      const filename = match ? match[1] : "theinstaviewer-accounts.xlsx";
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("Network error.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      className={s.btnOutline}
      onClick={download}
      disabled={busy}
      title="Download Excel — username, password, session ID, email, app password, proxy"
    >
      <IconDownload />
      {busy ? "Exporting…" : "Excel"}
    </button>
  );
}

function AccountsTab({ accounts, loading, onRefresh, savedProxies }) {
  const [removing, setRemoving] = useState(null);

  useEffect(() => {
    const id = setInterval(onRefresh, 120_000);
    return () => clearInterval(id);
  }, [onRefresh]);

  const remove = async (username) => {
    if (!confirm(`Remove @${username}?`)) return;
    setRemoving(username);
    try {
      const res = await adminFetch(`/admin/accounts/${encodeURIComponent(username)}`, { method: "DELETE" });
      const d = await res.json();
      if (!res.ok) { alert(d.error || "Failed"); return; }
      onRefresh();
    } catch { alert("Network error."); }
    finally   { setRemoving(null); }
  };

  return (
    <div className={s.grid2} style={{ gridTemplateColumns: "300px 1fr", alignItems: "start" }}>
      <div style={{ alignSelf: "start" }}>
        <AddAccountForm savedProxies={savedProxies} onAdded={onRefresh} />
      </div>

      <div className={s.card}>
        <div className={s.cardBody} style={{ paddingBottom: 0 }}>
          <div className={s.cardHeader}>
            <div>
              <h2 className={s.cardTitle}>
                Accounts <span className={s.muted} style={{ fontWeight: 400, fontSize: "0.85rem" }}>({accounts.length})</span>
              </h2>
              <p className={s.cardSubtitle}>Active Instagram scraper sessions</p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <DownloadAccountsBtn />
              <button className={s.btnOutline} onClick={onRefresh} disabled={loading}>
                <IconRefresh /> Refresh
              </button>
            </div>
          </div>
        </div>

        {loading && !accounts.length ? (
          <div className={s.empty}><span className={s.emptyIcon}>⏳</span> Loading accounts…</div>
        ) : !accounts.length ? (
          <div className={s.empty}><span className={s.emptyIcon}>👤</span> No accounts yet — add one.</div>
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Status</th>
                  <th>Proxy / IP</th>
                  <th>Chrome</th>
                  <th>Email code</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((acc) => (
                  <tr key={acc.username}>
                    <td className={s.mono} style={{ fontWeight: 600 }}>@{acc.username}</td>
                    <td>
                      <StatusBadge status={acc.status} />
                      {acc.reason && (
                        <div style={{ fontSize: "0.72rem", color: "#dc2626", marginTop: 2, maxWidth: 160 }}>
                          {acc.reason}
                        </div>
                      )}
                    </td>
                    <td><ProxyCell account={acc} savedProxies={savedProxies} onChanged={onRefresh} /></td>
                    <td><ChromeLaunchBtn account={acc} /></td>
                    <td><EmailChallengeCell account={acc} onChanged={onRefresh} /></td>
                    <td className={s.textEnd}>
                      <button className={s.btnDanger} onClick={() => remove(acc.username)}
                        disabled={removing === acc.username}>
                        <IconTrash />
                        {removing === acc.username ? "…" : ""}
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

// ── Per-proxy inline account adder ───────────────────────────────────────────

function ProxyAccountForm({ proxy, onAdded, onClose }) {
  const [sessionid, setSessionid] = useState("");
  const [username,  setUsername]  = useState("");
  const [busy,      setBusy]      = useState(false);
  const [err,       setErr]       = useState("");
  const [ok,        setOk]        = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!username.trim()) { setErr("Pehle username detect karo."); return; }
    setBusy(true); setErr(""); setOk("");
    try {
      const res = await adminFetch("/admin/accounts", {
        method: "POST",
        body: JSON.stringify({
          username:  username.trim(),
          sessionid: sessionid.trim(),
          proxy:     proxy.url,
        }),
      });
      const d = await res.json();
      if (!res.ok) { setErr(d.error || "Failed"); return; }
      setOk(`@${d.account?.username || username} added ✓`);
      onAdded();
      setTimeout(onClose, 1500);
    } catch { setErr("Network error."); }
    finally   { setBusy(false); }
  };

  return (
    <div className={s.proxySessionForm}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "#1e293b" }}>
          Add account via <span style={{ color: "#835bd8" }}>{proxy.ip}:{proxy.port}</span>
        </span>
        <button type="button" onClick={onClose}
          style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", fontSize: "1rem", lineHeight: 1 }}>✕</button>
      </div>

      {err && <div className={s.alertDanger}>{err}</div>}
      {ok  && <div className={s.alertSuccess}>{ok}</div>}

      <form onSubmit={submit}>
        <div className={s.formGroup}>
          <label className={s.label}>Instagram Username</label>
          <input type="text" className={s.input}
            placeholder="username (without @)"
            value={username}
            onChange={(e) => setUsername(e.target.value.replace("@", "").trim())}
            disabled={busy} style={{ fontSize: "0.78rem" }} />
        </div>

        <div className={s.formGroup}>
          <label className={s.label}>Session ID</label>
          <textarea className={s.textarea} rows={2}
            placeholder="Paste sessionid cookie value…"
            value={sessionid}
            onChange={(e) => setSessionid(e.target.value)}
            disabled={busy} style={{ fontSize: "0.75rem" }} />
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" className={s.btnPrimary}
            style={{ flex: 1, justifyContent: "center" }}
            disabled={busy || !username.trim()}>
            <IconPlus />
            {busy ? "Adding…" : "Add Account"}
          </button>
          <button type="button" className={s.btnOutline} onClick={onClose} disabled={busy}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

// ── Country flag image (flagcdn.com — works on Windows) ──────────────────────
function FlagImg({ code }) {
  if (!code) return <span style={{ fontSize: "1rem" }}>🌐</span>;
  return (
    <img
      src={`https://flagcdn.com/20x15/${code.toLowerCase()}.png`}
      alt={code}
      style={{ width: 20, height: 15, borderRadius: 2, objectFit: "cover", flexShrink: 0 }}
    />
  );
}

const TYPE_LABELS = {
  residential: { cls: s.typeResidential, label: "Residential ✓" },
  datacenter:  { cls: s.typeDatacenter,  label: "Datacenter ⚠"  },
  mobile:      { cls: s.typeMobile,      label: "Mobile"         },
};

// ── Single proxy card with 3-step flow ───────────────────────────────────────

function ProxyCard({ proxy, index, onRemove, onEdited, onAdded, accounts = [], verifyInfo = null, onVerified }) {
  const isPrimary = Number(proxy.priority) === 1;
  const [showForm,  setShowForm]  = useState(false);
  const [showEdit,  setShowEdit]  = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifyErr, setVerifyErr] = useState("");

  // Email note — stored in localStorage per proxy
  const noteKey = `proxy-note-${proxy.id}`;
  const [note,     setNote]     = useState(() => (typeof window !== "undefined" ? localStorage.getItem(noteKey) || "" : ""));
  const [editNote, setEditNote] = useState(false);
  const [noteDraft,setNoteDraft]= useState("");

  // Edit state
  const [eIp,   setEIp]   = useState(proxy.ip);
  const [ePort, setEPort] = useState(String(proxy.port));
  const [eUser, setEUser] = useState(proxy.username);
  const [ePass, setEPass] = useState(proxy.password);
  const [saving, setSaving] = useState(false);

  const cmd = chromeCmd(proxy.ip, proxy.port);

  const copyCmd = async () => {
    try { await navigator.clipboard.writeText(cmd); } catch { /* ignore */ }
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2500);
  };

  const verify = async () => {
    setVerifying(true); setVerifyErr("");
    try {
      const res = await adminFetch(`/admin/proxies/${proxy.id}/verify`);
      const d   = await res.json();
      if (!res.ok) { setVerifyErr(d.error || "Verify failed"); return; }
      onVerified(d);
    } catch { setVerifyErr("Network error."); }
    finally   { setVerifying(false); }
  };

  const saveNote = () => {
    localStorage.setItem(noteKey, noteDraft.trim());
    setNote(noteDraft.trim());
    setEditNote(false);
  };

  const saveEdit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const res = await adminFetch(`/admin/proxies/${proxy.id}`, {
        method: "PUT",
        body: JSON.stringify({ ip: eIp, port: parseInt(ePort), username: eUser, password: ePass }),
      });
      if (res.ok) { setShowEdit(false); onEdited(); }
    } catch { /* ignore */ }
    finally { setSaving(false); }
  };

  const typeInfo = TYPE_LABELS[verifyInfo?.type] || null;

  const linkedAccounts = accounts.filter((a) => {
    if (!a.proxy) return false;
    try {
      const u = new URL(a.proxy);
      return u.hostname === proxy.ip && u.port === String(proxy.port);
    } catch {
      return a.proxy.includes(`@${proxy.ip}:${proxy.port}`);
    }
  });

  return (
    <div className={s.proxyCard}>
      {/* ── Header ── */}
      <div className={s.proxyCardHeader}>
        <div className={s.proxyNum}>{index + 1}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className={s.proxyIp}>
            {proxy.ip}:{proxy.port}
            {isPrimary ? (
              <span className={`${s.badge} ${s.badgeGreen}`} style={{ marginLeft: 8, fontSize: "0.68rem" }}>Primary</span>
            ) : (
              <span className={`${s.badge} ${s.badgeGray}`} style={{ marginLeft: 8, fontSize: "0.68rem" }}>Fallback</span>
            )}
          </div>
          <div className={s.proxyCreds}>
            {proxy.username
              ? `${proxy.username} / ${proxy.password}`
              : (proxy.scheme || "http").toUpperCase() + " · no auth"}
          </div>
        </div>
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <button type="button" className={s.btnSmOutline}
            onClick={() => { setShowEdit(v => !v); setShowForm(false); }}
            style={showEdit ? { borderColor: "#835bd8", color: "#835bd8" } : {}}>
            ✏
          </button>
          {!isPrimary && (
            <button type="button" className={s.btnDanger} onClick={() => onRemove(proxy.id)}
              style={{ padding: "4px 8px" }}>
              <IconTrash />
            </button>
          )}
        </div>
      </div>

      {/* ── Accounts strip ── */}
      <div className={s.proxyAccountsStrip}>
        <span className={s.proxyAccountsLabel}>Accounts:</span>
        {linkedAccounts.length === 0 ? (
          <span className={s.proxyNoAccounts}>koi account nahi</span>
        ) : (
          linkedAccounts.map((a) => {
            const bad = a.status === "session_expired" || a.status === "failed";
            return (
              <span key={a.username}
                className={s.proxyAccountChip}
                style={bad ? { background: "#fee2e2", color: "#dc2626" } : {}}>
                @{a.username}{bad ? " ⚠" : ""}
              </span>
            );
          })
        )}
      </div>

      {/* ── Verify strip — always visible ── */}
      <div className={s.verifyStrip}>
        {verifyInfo ? (
          <>
            <FlagImg code={verifyInfo.countryCode} />
            <span className={s.verifyCountry}>{verifyInfo.country}</span>
            <span className={s.verifyIsp}>· {verifyInfo.city} · {verifyInfo.isp}</span>
            {typeInfo && <span className={`${s.verifyTypeBadge} ${typeInfo.cls}`}>{typeInfo.label}</span>}
            <button type="button" className={s.btnSmOutline} onClick={verify} disabled={verifying}
              style={{ marginLeft: "auto", borderColor: "#86efac", color: "#16a34a", fontSize: "0.68rem", padding: "2px 8px" }}>
              {verifying ? "…" : "↺"}
            </button>
          </>
        ) : verifyErr ? (
          <>
            <span style={{ fontSize: "0.72rem", color: "#dc2626" }}>⚠ {verifyErr}</span>
            <button type="button" className={s.btnSmOutline} onClick={verify} disabled={verifying}
              style={{ marginLeft: 4 }}>Retry</button>
          </>
        ) : (
          <>
            <FlagImg code={null} />
            <span className={s.proxyNoAccounts}>Not verified yet</span>
            <button type="button" className={s.btnSmOutline} onClick={verify} disabled={verifying}
              style={{ marginLeft: 4 }}>
              {verifying ? "Checking…" : "🔍 Verify"}
            </button>
          </>
        )}
      </div>

      {/* ── Email note strip ── */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", background: "#fffbeb", borderTop: "1px solid #fef3c7", minHeight: 32 }}>
        <span style={{ fontSize: "0.68rem", fontWeight: 700, color: "#d97706", textTransform: "uppercase", letterSpacing: "0.05em", flexShrink: 0 }}>Gmail:</span>
        {editNote ? (
          <>
            <input
              type="text"
              value={noteDraft}
              onChange={e => setNoteDraft(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") saveNote(); if (e.key === "Escape") setEditNote(false); }}
              placeholder="email@gmail.com"
              autoFocus
              style={{ flex: 1, fontSize: "0.75rem", border: "1px solid #fde68a", borderRadius: 5, padding: "2px 7px", background: "#fff", minWidth: 0 }}
            />
            <button type="button" className={s.btnSmPurple} onClick={saveNote} style={{ padding: "2px 8px", fontSize: "0.7rem" }}>Save</button>
            <button type="button" className={s.btnSmOutline} onClick={() => setEditNote(false)} style={{ padding: "2px 8px", fontSize: "0.7rem" }}>✕</button>
          </>
        ) : (
          <>
            <span style={{ flex: 1, fontSize: "0.75rem", color: note ? "#92400e" : "#94a3b8", fontStyle: note ? "normal" : "italic" }}>
              {note || "not set"}
            </span>
            <button type="button" className={s.btnSmOutline}
              onClick={() => { setNoteDraft(note); setEditNote(true); }}
              style={{ padding: "2px 8px", fontSize: "0.68rem" }}>
              {note ? "Edit" : "+ Add"}
            </button>
          </>
        )}
      </div>

      {/* ── Edit form ── */}
      {showEdit && (
        <form onSubmit={saveEdit} className={s.proxyEditForm}>
          <div>
            <label className={s.label} style={{ fontSize: "0.7rem" }}>IP</label>
            <input className={s.input} value={eIp} onChange={e => setEIp(e.target.value)} disabled={saving} style={{ fontSize: "0.78rem", padding: "5px 8px" }} />
          </div>
          <div>
            <label className={s.label} style={{ fontSize: "0.7rem" }}>Port</label>
            <input className={s.input} value={ePort} onChange={e => setEPort(e.target.value)} disabled={saving} style={{ fontSize: "0.78rem", padding: "5px 8px" }} />
          </div>
          <div>
            <label className={s.label} style={{ fontSize: "0.7rem" }}>Username</label>
            <input className={s.input} value={eUser} onChange={e => setEUser(e.target.value)} disabled={saving} style={{ fontSize: "0.78rem", padding: "5px 8px" }} />
          </div>
          <div>
            <label className={s.label} style={{ fontSize: "0.7rem" }}>Password</label>
            <input className={s.input} value={ePass} onChange={e => setEPass(e.target.value)} disabled={saving} style={{ fontSize: "0.78rem", padding: "5px 8px" }} />
          </div>
          <div style={{ gridColumn: "1/-1", display: "flex", gap: 8 }}>
            <button type="submit" className={s.btnSmPurple} disabled={saving}>{saving ? "Saving…" : "Save"}</button>
            <button type="button" className={s.btnSmOutline} onClick={() => setShowEdit(false)}>Cancel</button>
          </div>
        </form>
      )}

      {/* ── 3-step bar ── */}
      <div className={s.proxySteps}>
        {/* Step 1 */}
        <div className={s.proxyStep}>
          <div className={s.stepNum}>Step 1</div>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#334155", marginBottom: 6 }}>Open Chrome</div>
          <button type="button" className={s.btnSmPurple} onClick={copyCmd}
            style={copiedCmd ? { background: "#16a34a" } : {}}>
            {copiedCmd ? <><IconCheck /> Copied!</> : <><IconCopy /> Copy Cmd</>}
          </button>
          <div style={{ fontSize: "0.68rem", color: "#94a3b8", marginTop: 4 }}>Paste in PowerShell</div>
        </div>

        {/* Step 2 */}
        <div className={s.proxyStep}>
          <div className={s.stepNum}>Step 2</div>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#334155", marginBottom: 6 }}>Verify Proxy</div>
          <div style={{ fontSize: "0.78rem" }}>
            {verifyInfo
              ? <span style={{ color: "#16a34a", fontWeight: 600 }}><IconCheck /> Done</span>
              : <span style={{ color: "#94a3b8" }}>See above ↑</span>}
          </div>
          <div style={{ fontSize: "0.68rem", color: "#94a3b8", marginTop: 4 }}>Country + type</div>
        </div>

        {/* Step 3 */}
        <div className={s.proxyStep}>
          <div className={s.stepNum}>Step 3</div>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#334155", marginBottom: 6 }}>Add Account</div>
          <button type="button"
            className={showForm ? s.btnSmPurple : s.btnSmOutline}
            onClick={() => { setShowForm(v => !v); setShowEdit(false); }}
            style={showForm ? { background: "#6d3ec0" } : {}}>
            <IconPlus />
            {showForm ? "Close" : "Add Session"}
          </button>
          <div style={{ fontSize: "0.68rem", color: "#94a3b8", marginTop: 4 }}>Login Instagram → sessionid</div>
        </div>
      </div>

      {/* ── Inline session form ── */}
      {showForm && (
        <ProxyAccountForm proxy={proxy} onAdded={onAdded} onClose={() => setShowForm(false)} />
      )}
    </div>
  );
}

// ── Proxies Tab ───────────────────────────────────────────────────────────────

function ProxiesTab({ proxies, loading, onRefresh, onAccountAdded, accounts = [] }) {
  const primaryCount = proxies.filter((p) => Number(p.priority) === 1).length;
  const fallbackCount = proxies.length - primaryCount;
  const sortedProxies = [...proxies].sort((a, b) => Number(a.priority || 2) - Number(b.priority || 2));
  const [bulk,        setBulk]        = useState("");
  const [adding,      setAdding]      = useState(false);
  const [addErr,      setAddErr]      = useState("");
  const [addOk,       setAddOk]       = useState("");
  const [showAdd,     setShowAdd]     = useState(false);
  const [verifyCache, setVerifyCache] = useState({});

  const handleVerified = (proxyId, info) =>
    setVerifyCache(prev => ({ ...prev, [proxyId]: info }));

  const addBulk = async (e) => {
    e.preventDefault();
    const lines = bulk.trim();
    if (!lines) return;
    setAdding(true); setAddErr(""); setAddOk("");
    try {
      const res = await adminFetch("/admin/proxies/bulk", {
        method: "POST",
        body: JSON.stringify({ lines }),
      });
      const d = await res.json();
      if (!res.ok) {
        setAddErr(d.error || "Bulk import failed.");
        return;
      }
      const parts = [`✓ ${d.added || 0} added`];
      if (d.skipped) parts.push(`${d.skipped} skipped (duplicate)`);
      if (d.failed) parts.push(`${d.failed} invalid`);
      parts.push(`total ${d.total || 0}`);
      setAddOk(parts.join(" · "));
      setBulk("");
      onRefresh();
    } catch {
      setAddErr("Network error.");
    } finally {
      setAdding(false);
    }
  };

  const removeProxy = async (id) => {
    if (!confirm("Remove this proxy?")) return;
    const res = await adminFetch(`/admin/proxies/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      alert(d.error || "Could not remove proxy.");
      return;
    }
    onRefresh();
  };

  const [pruning, setPruning] = useState(false);
  const pruneFallback = async () => {
    if (!confirm(
      `Remove all ${fallbackCount} fallback (non-residential) proxies? `
      + `The ${primaryCount} residential proxies will be kept.`
    )) return;
    setPruning(true);
    try {
      const res = await adminFetch("/admin/proxies/fallback", { method: "DELETE" });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(d.error || "Could not remove fallback proxies.");
        return;
      }
      alert(`✓ Removed ${d.removed || 0} fallback proxies · ${d.remaining || 0} residential kept.`);
      onRefresh();
    } catch {
      alert("Network error.");
    } finally {
      setPruning(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Top bar: add proxies */}
      <div className={s.card}>
        <div className={s.cardBody} style={{ paddingBottom: showAdd ? 0 : undefined }}>
          <div className={s.cardHeader} style={{ marginBottom: 0 }}>
            <div>
              <h2 className={s.cardTitle}>Proxy List
                <span className={s.muted} style={{ fontWeight: 400, fontSize: "0.82rem", marginLeft: 6 }}>
                  ({proxies.length} · {primaryCount} primary · {fallbackCount} fallback)
                </span>
              </h2>
              <p className={s.cardSubtitle}>
                Primary residential proxies are used first. Public proxies are fallback only.
              </p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className={s.btnOutline} onClick={onRefresh} disabled={loading}>
                <IconRefresh /> Refresh
              </button>
              {fallbackCount > 0 && (
                <button className={s.btnOutline}
                  onClick={pruneFallback} disabled={pruning}
                  style={{ color: "#b91c1c", borderColor: "#fecaca" }}
                  title="Delete all non-residential proxies, keep only the residential pool">
                  {pruning ? "Removing…" : `Remove ${fallbackCount} fallback`}
                </button>
              )}
              <button className={s.btnPrimary}
                onClick={() => setShowAdd((v) => !v)}>
                <IconPlus /> {showAdd ? "Hide" : "Add Proxies"}
              </button>
            </div>
          </div>
        </div>

        {showAdd && (
          <div style={{ padding: "0 20px 20px", borderTop: "1px solid #f1f5f9", marginTop: 16 }}>
            {addErr && <div className={s.alertWarn} style={{ marginTop: 12 }}>{addErr}</div>}
            {addOk  && <div className={s.alertSuccess} style={{ marginTop: 12 }}>{addOk}</div>}

            <div style={{ display: "flex", gap: 12, marginTop: 14, alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <label className={s.label}>Paste proxies (one per line)</label>
                <textarea className={s.textarea} rows={6}
                  placeholder={"socks5://152.53.144.223:1080\nhttp://176.111.37.5:39811\n9.249.20.31:6665:user:pass"}
                  value={bulk} onChange={(e) => setBulk(e.target.value)} disabled={adding} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 20 }}>
                <button type="button" className={s.btnPrimary}
                  onClick={addBulk} disabled={adding || !bulk.trim()} style={{ whiteSpace: "nowrap" }}>
                  <IconPlus /> {adding ? "Adding…" : "Add Proxies"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Proxy cards grid */}
      {loading && !proxies.length ? (
        <div className={s.empty} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12 }}>
          <span className={s.emptyIcon}>⏳</span> Loading proxies…
        </div>
      ) : !proxies.length ? (
        <div className={s.empty} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 40 }}>
          <span className={s.emptyIcon}>🔗</span>
          No proxies yet — click "+ Add Proxies" above.
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(480px, 1fr))", gap: 12 }}>
          {sortedProxies.map((p, i) => (
            <ProxyCard
              key={p.id}
              proxy={p}
              index={i}
              accounts={accounts}
              verifyInfo={verifyCache[p.id] || null}
              onVerified={(info) => handleVerified(p.id, info)}
              onRemove={removeProxy}
              onEdited={onRefresh}
              onAdded={() => { onRefresh(); onAccountAdded(); }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Free Sources Tab ──────────────────────────────────────────────────────────

function timeAgo(ts) {
  if (!ts) return "never";
  const secs = Math.floor(Date.now() / 1000 - ts);
  if (secs < 10)  return "just now";
  if (secs < 60)  return `${secs}s ago`;
  const mins = Math.floor(secs / 60);
  if (mins < 60)  return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ago`;
}

const STATUS_BADGE = {
  online:       { cls: "badgeGreen",  label: "Online"       },
  offline:      { cls: "badgeRed",    label: "Offline"      },
  blocked:      { cls: "badgeAmber",  label: "Blocked (403)" },
  rate_limited: { cls: "badgeAmber",  label: "Rate Limited" },
  unknown:      { cls: "badgeGray",   label: "Unknown"      },
};

function SourceCard({ source }) {
  const badge = STATUS_BADGE[source.status] || STATUS_BADGE.unknown;
  return (
    <div className={s.sourceCard}>
      <div className={s.sourceCardHeader}>
        <div className={s.sourceNameRow}>
          <span className={s.sourceName}>{source.name}</span>
          <a href={source.url} target="_blank" rel="noopener noreferrer" className={s.sourceUrl}>
            {source.url.replace(/^https?:\/\//, "")}
          </a>
        </div>
        <span className={`${s.badge} ${s[badge.cls]}`}>{badge.label}</span>
      </div>

      <div className={s.sourceTypesRow}>
        {source.types.map((t) => (
          <span key={t} className={s.sourceTypeChip}>{t}</span>
        ))}
      </div>

      <div className={s.sourceFooter}>
        <span>Checked: {timeAgo(source.checked_at)}</span>
        {source.latency_ms != null && (
          <span className={s.sourceLatency}>{source.latency_ms} ms</span>
        )}
      </div>
    </div>
  );
}

function AltFetcherCard({ altStatus }) {
  if (!altStatus) return null;
  const ready = altStatus.ready;
  const gdl = altStatus.gallery_dl || {};
  const sids = altStatus.sessionid_accounts || 0;
  return (
    <div className={s.card} style={{ borderLeft: `4px solid ${ready ? "#22c55e" : "#f59e0b"}` }}>
      <div className={s.cardBody}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <h3 style={{ margin: "0 0 4px", fontWeight: 700, fontSize: "0.95rem", color: "#1e293b" }}>
              Alt Fetcher (gallery-dl)
              <span style={{
                marginLeft: 8, fontSize: "0.72rem", fontWeight: 600, padding: "2px 8px", borderRadius: 999,
                background: ready ? "#dcfce7" : "#fef3c7",
                color: ready ? "#15803d" : "#b45309",
              }}>
                {ready ? "Ready" : "Not Ready"}
              </span>
            </h3>
            <p style={{ margin: 0, fontSize: "0.8rem", color: "#64748b" }}>
              gallery-dl {gdl.available ? `v${gdl.version}` : "not installed"} · {sids} account{sids !== 1 ? "s" : ""} with sessionid
            </p>
          </div>
        </div>
        <p style={{ margin: "10px 0 0", fontSize: "0.78rem", color: "#475569", lineHeight: 1.5 }}>
          Alternative Instagram fetcher using <strong>gallery-dl</strong> — a completely separate HTTP client and API
          path from instagrapi. Uses the same Instagram sessionids but different endpoints (separate rate-limit bucket).
          Endpoint: <code style={{ background: "#f1f5f9", padding: "1px 4px", borderRadius: 3 }}>GET /alt/fetch?target=username&amp;type=posts|reels|stories|highlights</code>
        </p>
        {!ready && (
          <p style={{ margin: "8px 0 0", fontSize: "0.78rem", color: "#b45309" }}>
            {!gdl.available ? "Install gallery-dl: pip install gallery-dl" : "Add a fresh Instagram sessionid in the Accounts tab to enable."}
          </p>
        )}
      </div>
    </div>
  );
}

function SourcesTab({ sources, loading, onRefresh, checking, altStatus }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div className={s.card}>
        <div className={s.cardBody}>
          <div className={s.cardHeader} style={{ marginBottom: 0 }}>
            <div>
              <h2 className={s.cardTitle}>Free Sources
                <span className={s.muted} style={{ fontWeight: 400, fontSize: "0.82rem", marginLeft: 6 }}>
                  ({sources.length})
                </span>
              </h2>
              <p className={s.cardSubtitle}>
                Third-party Instagram viewer sites — connectivity status checked via Webshare proxies.
              </p>
            </div>
            <button className={s.btnPrimary} onClick={onRefresh} disabled={checking || loading}>
              <IconRefresh /> {checking ? "Checking…" : "Refresh All"}
            </button>
          </div>
        </div>
      </div>

      <AltFetcherCard altStatus={altStatus} />

      {loading ? (
        <div className={s.empty}>Loading sources…</div>
      ) : sources.length === 0 ? (
        <div className={s.empty}>No sources configured.</div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 12 }}>
          {sources.map((src) => (
            <SourceCard key={src.name} source={src} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Request Tracker Tab ─────────────────────────────────────────────────────

function formatTs(ts) {
  if (!ts) return "—";
  const d = new Date(ts * 1000);
  return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function shortTarget(target) {
  if (!target) return "—";
  if (target.length <= 48) return target;
  return `${target.slice(0, 24)}…${target.slice(-16)}`;
}

function StatPill({ label, value, tone = "default" }) {
  const colors = {
    default: { bg: "#f1f5f9", color: "#334155" },
    green:   { bg: "#dcfce7", color: "#15803d" },
    red:     { bg: "#fee2e2", color: "#b91c1c" },
    purple:  { bg: "#ede9fe", color: "#6d28d9" },
  };
  const c = colors[tone] || colors.default;
  return (
    <div style={{ background: c.bg, color: c.color, borderRadius: 10, padding: "10px 14px", minWidth: 110 }}>
      <div style={{ fontSize: "0.68rem", fontWeight: 600, opacity: 0.85, textTransform: "uppercase", letterSpacing: ".04em" }}>{label}</div>
      <div style={{ fontSize: "1.25rem", fontWeight: 800, marginTop: 2 }}>{value}</div>
    </div>
  );
}

function chipLabel(chip) {
  const t = chip.type || "?";
  const n = chip.count;
  const isEmpty = chip.empty || (chip.success && n === 0);
  if (isEmpty) {
    if (t === "stories") return "No stories";
    if (t === "posts") return "No posts";
    if (t === "reels") return "No reels";
    if (t === "highlights") return "No highlights";
  }
  if (n != null && n !== undefined && n > 0) {
    const name = t === "posts" ? "posts" : t === "stories" ? "stories" : t === "reels" ? "reels" : t;
    if (t === "profile") return "Profile";
    if (t === "url") return "Media";
    return `${n} ${name}`;
  }
  const labels = { profile: "Profile", posts: "Posts", stories: "Stories", reels: "Reels", highlights: "Highlights", url: "Media" };
  return labels[t] || t;
}

function chipStatus(chip) {
  if (!chip.success && !chip.empty) return { cls: s.badgeRed, label: "Fail" };
  if (chip.empty || (chip.success && (chip.count === 0 || chip.count == null))) {
    return { cls: s.badgeAmber, label: "No data" };
  }
  return { cls: s.badgeGreen, label: "OK" };
}

function countryLabel(row) {
  if (row.country && row.country !== "Unknown") {
    const cc = (row.country_code || "").toUpperCase();
    return cc ? `${row.country} (${cc})` : row.country;
  }
  if (row.ip === "127.0.0.1") return "Server/local";
  return row.country || "—";
}

function RequestDetailsModal({ session, onClose }) {
  if (!session) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 9999,
        background: "rgba(15,23,42,0.55)", display: "flex",
        alignItems: "center", justifyContent: "center", padding: 20,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff", borderRadius: 14, width: "min(640px, 100%)",
          maxHeight: "85vh", overflow: "auto", boxShadow: "0 20px 50px rgba(0,0,0,0.2)",
        }}
      >
        <div style={{ padding: "18px 20px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: "1.05rem" }}>Request details</div>
            <div style={{ fontSize: "0.8rem", color: "#64748b", marginTop: 2 }}>
              @{session.target} · {formatTs(session.ts)}
            </div>
          </div>
          <button type="button" className={s.btnOutline} onClick={onClose} style={{ padding: "6px 12px" }}>Close</button>
        </div>

        <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "120px 1fr", gap: "8px 12px", fontSize: "0.82rem" }}>
            <span style={{ color: "#64748b", fontWeight: 600 }}>Status</span>
            <span>{session.success ? "Passed" : "Failed"}</span>
            <span style={{ color: "#64748b", fontWeight: 600 }}>Source</span>
            <span style={{ wordBreak: "break-all" }}>{session.source || "—"}</span>
            <span style={{ color: "#64748b", fontWeight: 600 }}>From</span>
            <span style={{ wordBreak: "break-all" }}>{session.referer_host || "—"}</span>
            <span style={{ color: "#64748b", fontWeight: 600 }}>Referer</span>
            <span style={{ wordBreak: "break-all" }}>{session.referer || "—"}</span>
            <span style={{ color: "#64748b", fontWeight: 600 }}>ms</span>
            <span>{session.duration_ms != null ? session.duration_ms : "—"}</span>
            <span style={{ color: "#64748b", fontWeight: 600 }}>IP</span>
            <span>{session.ip || "—"}</span>
            <span style={{ color: "#64748b", fontWeight: 600 }}>Country</span>
            <span>{countryLabel(session)}</span>
            <span style={{ color: "#64748b", fontWeight: 600 }}>Scrape via</span>
            <span style={{ wordBreak: "break-all" }}>{session.egress || "—"}</span>
            <span style={{ color: "#64748b", fontWeight: 600 }}>User-Agent</span>
            <span style={{ wordBreak: "break-all", fontSize: "0.75rem" }}>{session.user_agent || "—"}</span>
          </div>

          {session.error ? (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "12px 14px" }}>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#b91c1c", textTransform: "uppercase", marginBottom: 6 }}>Combined error</div>
              <div style={{ fontSize: "0.82rem", color: "#7f1d1d", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{session.error}</div>
            </div>
          ) : null}

          <div>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#475569", textTransform: "uppercase", marginBottom: 8 }}>Per-request breakdown</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {(session.chips || []).map((chip, i) => (
                <div key={`${chip.type}-${i}`} style={{ border: "1px solid #e2e8f0", borderRadius: 10, padding: "10px 12px", background: chip.success ? "#f8fafc" : "#fff5f5" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 700, fontSize: "0.85rem" }}>{chipLabel(chip)}</span>
                    <span className={`${s.badge} ${chipStatus(chip).cls}`}>{chipStatus(chip).label}</span>
                  </div>
                  <div style={{ marginTop: 8, fontSize: "0.78rem", color: "#475569", display: "grid", gridTemplateColumns: "90px 1fr", gap: "4px 10px" }}>
                    <span>Source</span><span style={{ wordBreak: "break-all" }}>{chip.source || "—"}</span>
                    <span>Account</span><span>{chip.account || "—"}</span>
                    <span>Egress</span><span style={{ wordBreak: "break-all" }}>{chip.egress || "—"}</span>
                    <span>HTTP</span><span>{chip.status_code ?? "—"}</span>
                    <span>ms</span><span>{chip.duration_ms ?? "—"}</span>
                    {chip.cached ? <><span>Cache</span><span>yes</span></> : null}
                  </div>
                  {chip.error ? (
                    <div style={{ marginTop: 8, padding: "8px 10px", background: "#fee2e2", borderRadius: 8, fontSize: "0.78rem", color: "#991b1b", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                      {chip.error}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function formatCacheTtl(sec) {
  if (sec == null || sec <= 0) return "Expired";
  if (sec < 60) return `${sec}s`;
  if (sec < 3600) return `${Math.floor(sec / 60)}m`;
  return `${Math.floor(sec / 3600)}h ${Math.floor((sec % 3600) / 60)}m`;
}

function cacheTypeLabel(type) {
  const map = {
    stories: "Stories",
    posts: "Posts",
    reels: "Reels",
    profile: "Profile",
    profile_preview: "Profile preview",
    highlights: "Highlights",
    url: "Media URL",
  };
  return map[type] || type || "?";
}

function CacheTab({
  profiles, meta, loading, onRefresh, onClearAll, onClearUser, onClearEntry, busy,
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className={s.card}>
        <div className={s.cardBody}>
          <div className={s.cardHeader} style={{ marginBottom: 12 }}>
            <div>
              <h2 className={s.cardTitle}>Server Cache</h2>
              <p className={s.cardSubtitle}>
                Cached profiles, stories aur posts — yahan se ek ek ya poori profile delete kar sakte ho.
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className={s.btnOutline} onClick={onRefresh} disabled={loading || busy}>
                <IconRefresh /> {loading ? "Loading…" : "Refresh"}
              </button>
              <button
                className={s.btnOutline}
                disabled={busy || !(meta?.total_entries)}
                onClick={onClearAll}
                style={busy ? {} : { borderColor: "#fecaca", color: "#b91c1c" }}
              >
                <IconTrash /> {busy ? "Deleting…" : "Delete all cache"}
              </button>
            </div>
          </div>
          {meta && (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <StatPill label="Profiles cached" value={meta.profile_count || 0} tone="purple" />
              <StatPill label="Cache entries" value={meta.total_entries || 0} />
            </div>
          )}
        </div>
      </div>

      <div className={s.card}>
        {loading && !profiles.length ? (
          <div className={s.empty}>Loading cache…</div>
        ) : !profiles.length ? (
          <div className={s.empty}>Koi cached profile nahi — pehli search ke baad yahan dikhegi.</div>
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Stories</th>
                  <th>Posts</th>
                  <th>Profile</th>
                  <th>Cached items</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map((row) => {
                  const entries = row.entries || [];
                  const hasExpired = entries.some((e) => e.expired);
                  const sources = [...new Set(entries.map((e) => e.source).filter(Boolean))];
                  return (
                    <tr key={row.username}>
                      <td style={{ fontWeight: 700 }}>@{row.username}</td>
                      <td>{row.stories_count || 0}</td>
                      <td>{row.posts_count || 0}</td>
                      <td>{row.has_profile ? "Yes" : "—"}</td>
                      <td>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          {entries.map((e) => (
                            <span
                              key={e.key}
                              className={s.sourceTypeChip}
                              title={`${e.layer} · ${e.source || ""} · TTL ${formatCacheTtl(e.expires_in_sec)}`}
                              style={{
                                background: e.expired ? "#f1f5f9" : "#ede9fe",
                                color: e.expired ? "#64748b" : "#6d28d9",
                                border: e.layer === "free_fetcher" ? "1px dashed #a78bfa" : undefined,
                              }}
                            >
                              {cacheTypeLabel(e.type)}: {e.items_count ?? "—"}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td style={{ fontSize: "0.75rem" }}>
                        <span className={`${s.badge} ${hasExpired ? s.badgeRed : s.badgeGreen}`}>
                          {hasExpired ? "Partial expired" : "Active"}
                        </span>
                        {sources.length > 0 && (
                          <div className={s.muted} style={{ marginTop: 4 }}>{sources.join(", ")}</div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          {entries.map((e) => (
                            <button
                              key={`del-${e.key}`}
                              type="button"
                              className={s.btnOutline}
                              style={{ padding: "4px 8px", fontSize: "0.68rem", borderColor: "#fecaca", color: "#b91c1c" }}
                              disabled={busy}
                              onClick={() => onClearEntry(e.key, row.username, e.type)}
                            >
                              Del {cacheTypeLabel(e.type)}
                            </button>
                          ))}
                          <button
                            type="button"
                            className={s.btnOutline}
                            style={{ padding: "4px 10px", fontSize: "0.72rem", borderColor: "#fecaca", color: "#b91c1c" }}
                            disabled={busy}
                            onClick={() => onClearUser(row.username)}
                          >
                            Delete all
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function RequestsTab({
  sessions, stats, pagination, loading, onRefresh, onBulkDelete, onDeleteSelected, bulkDeleting,
  onDeleteSession, deletingId,
  filter, setFilter, page, setPage,
}) {
  const [detailRow, setDetailRow] = useState(null);
  const [selected, setSelected] = useState(() => new Set());

  useEffect(() => {
    setSelected(new Set());
  }, [sessions, filter, page]);

  const toggleOne = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllPage = () => {
    const ids = sessions.map((r) => r.id).filter(Boolean);
    setSelected((prev) => {
      const allOn = ids.length > 0 && ids.every((id) => prev.has(id));
      if (allOn) return new Set();
      return new Set(ids);
    });
  };

  const selectedIds = [...selected];
  const allPageSelected = sessions.length > 0 && sessions.every((r) => selected.has(r.id));

  const handleBulkDelete = async (scope) => {
    await onBulkDelete(scope);
    setDetailRow(null);
    setSelected(new Set());
  };

  const handleDeleteSelected = async () => {
    if (!selectedIds.length) return;
    const ok = await onDeleteSelected(selectedIds);
    if (ok) {
      setDetailRow(null);
      setSelected(new Set());
    }
  };

  const handleDeleteRow = async (id) => {
    const ok = await onDeleteSession(id);
    if (ok) {
      setDetailRow((prev) => (prev?.id === id ? null : prev));
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className={s.card}>
        <div className={s.cardBody}>
          <div className={s.cardHeader} style={{ marginBottom: 12 }}>
            <div>
              <h2 className={s.cardTitle}>Request Tracker</h2>
              <p className={s.cardSubtitle}>
                One row per search visit — profile, stories, posts shown as chips. Media proxy calls are hidden.
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className={s.btnOutline} onClick={onRefresh} disabled={loading}>
                <IconRefresh /> {loading ? "Loading…" : "Refresh"}
              </button>
              <button
                className={s.btnOutline}
                disabled={bulkDeleting || selectedIds.length === 0}
                onClick={handleDeleteSelected}
                style={{ borderColor: "#fecaca", color: "#b91c1c" }}
              >
                <IconTrash /> {bulkDeleting ? "…" : `Delete selected (${selectedIds.length})`}
              </button>
              <button
                style={{ borderColor: "#bbf7d0", color: "#15803d" }}
              >
                <IconTrash /> {bulkDeleting ? "…" : "Delete passed"}
              </button>
              <button
                className={s.btnOutline}
                disabled={bulkDeleting || !(stats?.failed)}
                onClick={() => handleBulkDelete("failed")}
                style={{ borderColor: "#fecaca", color: "#b91c1c" }}
              >
                <IconTrash /> {bulkDeleting ? "…" : "Delete failed"}
              </button>
              <button
                className={s.btnOutline}
                disabled={bulkDeleting || !(stats?.sessions_total)}
                onClick={() => handleBulkDelete("all")}
                style={bulkDeleting ? {} : { borderColor: "#fecaca", color: "#b91c1c" }}
              >
                <IconTrash /> {bulkDeleting ? "Deleting…" : "Delete all"}
              </button>
            </div>
          </div>

          {stats && (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <StatPill label="Searches" value={stats.sessions_total || 0} />
              <StatPill label="Passed" value={stats.success || 0} tone="green" />
              <StatPill label="Failed" value={stats.failed || 0} tone="red" />
              <StatPill label="Last 24h" value={stats.last_24h || 0} tone="purple" />
            </div>
          )}
        </div>
      </div>

      <div className={s.card}>
        <div className={s.cardBody} style={{ paddingBottom: 0 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12, alignItems: "center" }}>
            {[
              { key: "all", label: "All" },
              { key: "success", label: "Passed" },
              { key: "failed", label: "Failed" },
            ].map(({ key, label }) => (
              <button key={key} type="button"
                className={filter === key ? s.btnPrimary : s.btnOutline}
                onClick={() => { setFilter(key); setPage(1); }}
                style={{ padding: "6px 14px", fontSize: "0.78rem" }}>
                {label}
              </button>
            ))}
            {pagination && pagination.total_pages > 1 && (
              <span className={s.muted} style={{ marginLeft: "auto", fontSize: "0.78rem" }}>
                Page {pagination.page} of {pagination.total_pages} ({pagination.total} searches)
              </span>
            )}
          </div>
        </div>

        {loading && !sessions.length ? (
          <div className={s.empty}>Loading request log…</div>
        ) : !sessions.length ? (
          <div className={s.empty}>No searches logged yet.</div>
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th style={{ width: 36 }}>
                    <input
                      type="checkbox"
                      checked={allPageSelected}
                      onChange={toggleAllPage}
                      aria-label="Select all on page"
                    />
                  </th>
                  <th>Time</th>
                  <th>Target</th>
                  <th>Data fetched</th>
                  <th>Status</th>
                  <th>Country</th>
                  <th>Scrape via</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selected.has(row.id)}
                        onChange={() => toggleOne(row.id)}
                        aria-label={`Select @${row.target || row.id}`}
                      />
                    </td>
                    <td style={{ whiteSpace: "nowrap", fontSize: "0.75rem" }} title={formatTs(row.ts)}>
                      {timeAgo(row.ts)}
                    </td>
                    <td style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                      @{row.target?.startsWith("http") ? shortTarget(row.target) : (row.target || "—")}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {(row.chips || []).map((chip, i) => (
                          <span
                            key={`${chip.type}-${i}`}
                            className={s.sourceTypeChip}
                            title={chip.error || chip.source || ""}
                            style={{
                              background: !chip.success && !chip.empty ? "#fee2e2" : chip.empty || (chip.success && !chip.count) ? "#fef3c7" : "#ede9fe",
                              color: !chip.success && !chip.empty ? "#b91c1c" : chip.empty || (chip.success && !chip.count) ? "#d97706" : "#6d28d9",
                              border: chip.cached ? "1px dashed #a78bfa" : undefined,
                            }}
                          >
                            {chipLabel(chip)}{chip.cached ? " · cache" : ""}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className={`${s.badge} ${row.success ? s.badgeGreen : s.badgeRed}`}>
                        {row.success ? "Pass" : "Fail"}
                      </span>
                    </td>
                    <td style={{ fontSize: "0.72rem", whiteSpace: "nowrap" }}>{countryLabel(row)}</td>
                    <td style={{ fontSize: "0.72rem", maxWidth: 100, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={row.egress}>{row.egress || "—"}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className={s.btnOutline}
                          style={{ padding: "4px 10px", fontSize: "0.72rem" }}
                          onClick={() => setDetailRow(row)}
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          className={s.btnOutline}
                          style={{ padding: "4px 10px", fontSize: "0.72rem", borderColor: "#fecaca", color: "#b91c1c" }}
                          disabled={deletingId === row.id || bulkDeleting}
                          onClick={() => handleDeleteRow(row.id)}
                        >
                          {deletingId === row.id ? "…" : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination && pagination.total_pages > 1 && (
          <div style={{ display: "flex", justifyContent: "center", gap: 8, padding: "16px 20px 20px" }}>
            <button
              type="button"
              className={s.btnOutline}
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              ← Prev
            </button>
            <span style={{ alignSelf: "center", fontSize: "0.82rem", color: "#64748b", minWidth: 100, textAlign: "center" }}>
              {pagination.page} / {pagination.total_pages}
            </span>
            <button
              type="button"
              className={s.btnOutline}
              disabled={page >= pagination.total_pages || loading}
              onClick={() => setPage((p) => p + 1)}
            >
              Next →
            </button>
          </div>
        )}
      </div>
      <RequestDetailsModal session={detailRow} onClose={() => setDetailRow(null)} />
    </div>
  );
}

// ── Main AdminPortal ──────────────────────────────────────────────────────────

export default function AdminPortal() {
  const [authed,      setAuthed]      = useState(false);
  const [tab,         setTab]         = useState("accounts");
  const [accounts,    setAccounts]    = useState([]);
  const [proxies,     setProxies]     = useState([]);
  const [sources,     setSources]     = useState([]);
  const [requests,    setRequests]    = useState([]);
  const [reqStats,    setReqStats]    = useState(null);
  const [reqPagination, setReqPagination] = useState(null);
  const [reqPage,     setReqPage]     = useState(1);
  const [altStatus,   setAltStatus]   = useState(null);
  const [loadingAcc,  setLoadingAcc]  = useState(true);
  const [loadingPx,   setLoadingPx]   = useState(true);
  const [loadingSrc,  setLoadingSrc]  = useState(false);
  const [loadingReq,  setLoadingReq]  = useState(false);
  const [checkingSrc, setCheckingSrc] = useState(false);
  const [clearingReq, setClearingReq] = useState(false);
  const [deletingReqId, setDeletingReqId] = useState(null);
  const [reqFilter,   setReqFilter]   = useState("all");
  const [cacheProfiles, setCacheProfiles] = useState([]);
  const [cacheMeta,   setCacheMeta]   = useState(null);
  const [loadingCache, setLoadingCache] = useState(false);
  const [clearingCache, setClearingCache] = useState(false);
  const [topErr,      setTopErr]      = useState("");

  const loadAccounts = useCallback(async () => {
    if (!getToken()) { setAuthed(false); setLoadingAcc(false); return; }
    setLoadingAcc(true); setTopErr("");
    try {
      const res = await adminFetch("/admin/accounts");
      const d   = await res.json();
      if (res.status === 401) { clearToken(); setAuthed(false); return; }
      if (!res.ok) { setTopErr(d.error || "Failed to load accounts."); return; }
      setAuthed(true);
      setAccounts(d.accounts || []);
    } catch { setTopErr("Cannot reach the scraper backend."); }
    finally   { setLoadingAcc(false); }
  }, []);

  const loadProxies = useCallback(async () => {
    if (!getToken()) return;
    setLoadingPx(true);
    try {
      const res = await adminFetch("/admin/proxies");
      const d   = await res.json();
      if (res.ok) setProxies(d.proxies || []);
    } catch { /* ignore */ }
    finally   { setLoadingPx(false); }
  }, []);

  const loadSources = useCallback(async () => {
    if (!getToken()) return;
    setLoadingSrc(true);
    try {
      const res = await adminFetch("/admin/sources");
      const d   = await res.json();
      if (res.ok) setSources(d.sources || []);
    } catch { /* ignore */ }
    finally   { setLoadingSrc(false); }
  }, []);

  const loadAltStatus = useCallback(async () => {
    if (!getToken()) return;
    try {
      const res = await adminFetch("/admin/alt-status");
      const d   = await res.json();
      if (res.ok) setAltStatus(d);
    } catch { /* ignore */ }
  }, []);

  const loadRequests = useCallback(async () => {
    if (!getToken()) return;
    setLoadingReq(true);
    try {
      const q = new URLSearchParams({ page: String(reqPage), per_page: "20", status: reqFilter });
      const res = await adminFetch(`/admin/requests?${q}`);
      const d   = await res.json();
      if (res.ok) {
        setRequests(d.sessions || []);
        setReqStats(d.stats || null);
        setReqPagination(d.pagination || null);
      }
    } catch { /* ignore */ }
    finally   { setLoadingReq(false); }
  }, [reqPage, reqFilter]);

  const bulkDeleteRequests = useCallback(async (scope) => {
    const labels = { all: "ALL request logs", success: "all PASSED searches", failed: "all FAILED searches" };
    if (!confirm(`Delete ${labels[scope] || scope}?`)) return;
    setClearingReq(true);
    try {
      const q = scope === "all" ? "" : `?scope=${scope}`;
      const res = await adminFetch(`/admin/requests${q}`, { method: "DELETE" });
      if (res.ok) loadRequests();
    } catch { /* ignore */ }
    finally { setClearingReq(false); }
  }, [loadRequests]);

  const deleteOneRequest = useCallback(async (sessionId) => {
    if (!sessionId || !confirm("Delete this search log?")) return false;
    setDeletingReqId(sessionId);
    try {
      const res = await adminFetch(`/admin/requests/${encodeURIComponent(sessionId)}`, { method: "DELETE" });
      if (res.ok) {
        await loadRequests();
        return true;
      }
    } catch { /* ignore */ }
    finally { setDeletingReqId(null); }
    return false;
  }, [loadRequests]);

  const deleteSelectedRequests = useCallback(async (ids) => {
    if (!ids?.length || !confirm(`Delete ${ids.length} selected search log(s)?`)) return false;
    setClearingReq(true);
    try {
      const res = await adminFetch("/admin/requests/bulk-delete", {
        method: "POST",
        body: JSON.stringify({ session_ids: ids }),
      });
      if (res.ok) {
        await loadRequests();
        return true;
      }
    } catch { /* ignore */ }
    finally { setClearingReq(false); }
    return false;
  }, [loadRequests]);

  const loadCache = useCallback(async () => {
    if (!getToken()) return;
    setLoadingCache(true);
    try {
      const res = await adminFetch("/admin/cache");
      const d   = await res.json();
      if (res.ok) {
        setCacheProfiles(d.profiles || []);
        setCacheMeta({
          total_entries: d.total_entries || 0,
          profile_count: d.profile_count || 0,
        });
      }
    } catch { /* ignore */ }
    finally { setLoadingCache(false); }
  }, []);

  const clearAllCache = useCallback(async () => {
    if (!confirm("Poori server cache delete karni hai? Sab cached profiles/stories/posts hat jayengi.")) return;
    setClearingCache(true);
    try {
      const res = await adminFetch("/admin/cache", { method: "DELETE" });
      if (res.ok) await loadCache();
    } catch { /* ignore */ }
    finally { setClearingCache(false); }
  }, [loadCache]);

  const clearUserCache = useCallback(async (username) => {
    if (!username || !confirm(`@${username} ki saari cache delete karni hai?`)) return;
    setClearingCache(true);
    try {
      const res = await adminFetch(`/admin/cache/user/${encodeURIComponent(username)}`, { method: "DELETE" });
      if (res.ok) await loadCache();
    } catch { /* ignore */ }
    finally { setClearingCache(false); }
  }, [loadCache]);

  const clearCacheEntry = useCallback(async (key, username, type) => {
    if (!key || !confirm(`@${username} — ${cacheTypeLabel(type)} cache delete karni hai?`)) return;
    setClearingCache(true);
    try {
      const q = new URLSearchParams({ key });
      const res = await adminFetch(`/admin/cache/entry?${q}`, { method: "DELETE" });
      if (res.ok) await loadCache();
    } catch { /* ignore */ }
    finally { setClearingCache(false); }
  }, [loadCache]);

  const checkSources = useCallback(async () => {
    setCheckingSrc(true);
    try {
      await adminFetch("/admin/sources/check", { method: "POST" });
      setTimeout(() => { loadSources(); setCheckingSrc(false); }, 3500);
    } catch { setCheckingSrc(false); }
  }, [loadSources]);

  useEffect(() => { loadAccounts(); }, [loadAccounts]);
  useEffect(() => { if (authed) loadProxies(); }, [authed, loadProxies]);
  useEffect(() => { if (authed) { loadSources(); loadAltStatus(); } }, [authed, loadSources, loadAltStatus]);
  useEffect(() => { if (authed) loadRequests(); }, [authed, loadRequests]);
  useEffect(() => { if (authed) loadCache(); }, [authed, loadCache]);
  useEffect(() => {
    if (!authed || tab !== "requests") return;
    const id = setInterval(loadRequests, 30_000);
    return () => clearInterval(id);
  }, [authed, tab, loadRequests]);

  const logout = () => {
    clearToken(); setAuthed(false); setAccounts([]); setProxies([]); setSources([]);
    setRequests([]); setReqStats(null); setReqPagination(null); setReqPage(1); setAltStatus(null);
    setCacheProfiles([]); setCacheMeta(null);
  };

  if (!authed) return <LoginPage onSuccess={loadAccounts} />;

  const tabs = [
    { key: "accounts", label: "Accounts", icon: <IconAccounts />, count: accounts.length },
    { key: "proxies",  label: "Proxies",  icon: <IconProxy />,   count: proxies.length  },
    { key: "sources",  label: "Sources",  icon: <IconSources />, count: sources.length  },
    { key: "cache",    label: "Cache",    icon: <IconCache />,   count: cacheMeta?.profile_count || 0 },
    { key: "requests", label: "Tracker",  icon: <IconTracker />, count: reqStats?.sessions_total || 0 },
  ];

  return (
    <div className={s.root}>
      {/* ── Sidebar ── */}
      <aside className={s.sidebar}>
        <div className={s.sidebarBrand}>
          <img
            src="/assets/images/TheInstaViewer-logo.webp"
            alt="TheInstaViewer"
            className={s.sidebarLogo}
          />
          <div>
            <div className={s.sidebarTitle}>TheInstaViewer</div>
            <div className={s.sidebarSubtitle}>Admin Panel</div>
          </div>
        </div>

        <nav className={s.sidebarNav}>
          {tabs.map((t) => (
            <button key={t.key} type="button"
              className={`${s.navLink} ${tab === t.key ? s.active : ""}`}
              onClick={() => setTab(t.key)}>
              {t.icon}
              {t.label}
              {t.count > 0 && (
                <span style={{
                  marginLeft: "auto",
                  background: tab === t.key ? "rgba(255,255,255,0.25)" : "#ede9fe",
                  color:      tab === t.key ? "#fff" : "#6d3ec0",
                  borderRadius: 999, padding: "1px 7px", fontSize: "0.7rem", fontWeight: 700,
                }}>{t.count}</span>
              )}
            </button>
          ))}
        </nav>

        <div className={s.sidebarFooter}>
          <button type="button" className={s.logoutBtn} onClick={logout}>
            <IconLogout /> Sign out
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className={s.main}>
        <div className={s.mainInner}>
          {topErr && <div className={s.alertDanger} style={{ marginBottom: 20 }}>{topErr}</div>}

          <div className={s.pageHeader}>
            <h1 className={s.pageTitle}>
              {tab === "accounts" ? "Instagram Accounts"
                : tab === "proxies" ? "Proxy Manager"
                : tab === "sources" ? "Free Sources"
                : tab === "cache" ? "Server Cache"
                : "Request Tracker"}
            </h1>
            <p className={s.pageDesc}>
              {tab === "accounts"
                ? "Manage scraper accounts in the session pool."
                : tab === "proxies"
                ? "Manage residential proxies and launch Chrome sessions."
                : tab === "sources"
                ? "Monitor third-party Instagram viewer sites as alternative content sources."
                : tab === "cache"
                ? "Cached profiles, stories aur posts dekho — ek ek ya poori profile delete kar sakte ho. Status, source aur TTL bhi yahan dikhta hai."
                : "Track every API request — username/URL, pass/fail, source, IP and referer. Select karke bulk delete bhi kar sakte ho."}
            </p>
          </div>

          {tab === "accounts" && (
            <AccountsTab
              accounts={accounts}
              loading={loadingAcc}
              onRefresh={() => { loadAccounts(); loadProxies(); }}
              savedProxies={proxies}
            />
          )}
          {tab === "proxies" && (
            <ProxiesTab
              proxies={proxies}
              loading={loadingPx}
              onRefresh={loadProxies}
              onAccountAdded={loadAccounts}
              accounts={accounts}
            />
          )}
          {tab === "sources" && (
            <SourcesTab
              sources={sources}
              loading={loadingSrc}
              checking={checkingSrc}
              onRefresh={checkSources}
              altStatus={altStatus}
            />
          )}
          {tab === "cache" && (
            <CacheTab
              profiles={cacheProfiles}
              meta={cacheMeta}
              loading={loadingCache}
              onRefresh={loadCache}
              onClearAll={clearAllCache}
              onClearUser={clearUserCache}
              onClearEntry={clearCacheEntry}
              busy={clearingCache}
            />
          )}
          {tab === "requests" && (
            <RequestsTab
              sessions={requests}
              stats={reqStats}
              pagination={reqPagination}
              loading={loadingReq}
              onRefresh={loadRequests}
              onBulkDelete={bulkDeleteRequests}
              onDeleteSelected={deleteSelectedRequests}
              bulkDeleting={clearingReq}
              onDeleteSession={deleteOneRequest}
              deletingId={deletingReqId}
              filter={reqFilter}
              setFilter={setReqFilter}
              page={reqPage}
              setPage={setReqPage}
            />
          )}
        </div>
      </main>
    </div>
  );
}
