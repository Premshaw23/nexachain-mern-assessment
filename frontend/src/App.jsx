import React, { useState, useEffect, useCallback } from "react";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { toast, Toaster } from "react-hot-toast";
import {
  LayoutDashboard, Briefcase, ClipboardList, TrendingUp,
  Share2, Wallet, Coins, Clock, Activity, LogOut,
  Star, User, PieChart, FileText, ArrowRight, Play
} from "lucide-react";
import { useAuth } from "./context/AuthContext";
import { dashboardAPI, investmentAPI, referralAPI } from "./services/api";

const styles = {
  app: { fontFamily: "'DM Sans', 'Segoe UI', sans-serif", background: "#0a0e1a", minHeight: "100vh", color: "#e2e8f0" },
  sidebar: { width: 240, background: "#0d1220", borderRight: "1px solid #1e2a3a", height: "100vh", position: "fixed", top: 0, left: 0, display: "flex", flexDirection: "column", zIndex: 100 },
  logo: { padding: "24px 20px", borderBottom: "1px solid #1e2a3a" },
  logoText: { fontSize: 20, fontWeight: 800, background: "linear-gradient(135deg, #00d4ff, #0080ff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  logoSub: { fontSize: 10, color: "#4a6080", letterSpacing: 3, textTransform: "uppercase", marginTop: 2 },
  nav: { padding: "16px 12px", flex: 1, overflowY: "auto" },
  navItem: (active) => ({ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, cursor: "pointer", marginBottom: 2, fontSize: 14, fontWeight: 500, transition: "all 0.15s", background: active ? "linear-gradient(135deg, rgba(0,212,255,0.15), rgba(0,128,255,0.1))" : "transparent", color: active ? "#00d4ff" : "#7a90a8", border: active ? "1px solid rgba(0,212,255,0.2)" : "1px solid transparent" }),
  navIcon: { display: "flex", alignItems: "center", justifyContent: "center", width: 20 },
  main: { marginLeft: 240, padding: "28px 32px", minHeight: "100vh" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 },
  pageTitle: { fontSize: 24, fontWeight: 700, color: "#f0f4f8" },
  pageSubtitle: { fontSize: 13, color: "#4a6080", marginTop: 2 },
  userBadge: { display: "flex", alignItems: "center", gap: 10, background: "#0d1220", border: "1px solid #1e2a3a", borderRadius: 10, padding: "8px 14px" },
  avatar: { width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg, #00d4ff, #0080ff)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: "#0a0e1a" },
  grid4: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 },
  card: { background: "#0d1220", border: "1px solid #1e2a3a", borderRadius: 12, padding: "20px 22px" },
  statCard: (accent) => ({ background: "#0d1220", border: `1px solid ${accent}30`, borderRadius: 12, padding: "20px 22px", position: "relative", overflow: "hidden" }),
  statGlow: (accent) => ({ position: "absolute", top: -30, right: -30, width: 80, height: 80, borderRadius: "50%", background: accent, opacity: 0.08, filter: "blur(20px)" }),
  statIcon: (accent) => ({ width: 40, height: 40, borderRadius: 10, background: `${accent}15`, border: `1px solid ${accent}30`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }),
  statLabel: { fontSize: 11, color: "#4a6080", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 },
  statValue: { fontSize: 26, fontWeight: 800, color: "#f0f4f8", letterSpacing: -0.5 },
  statChange: (positive) => ({ fontSize: 12, color: positive ? "#22c55e" : "#ef4444", marginTop: 4 }),
  cardTitle: { fontSize: 15, fontWeight: 600, color: "#c8d8e8", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { padding: "10px 12px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#4a6080", textTransform: "uppercase", letterSpacing: 0.8, borderBottom: "1px solid #1e2a3a" },
  td: { padding: "12px 12px", fontSize: 13, color: "#a0b4c8", borderBottom: "1px solid #111827" },
  badge: (color) => ({ display: "inline-block", padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, background: `${color}20`, color: color }),
  btn: (variant = "primary") => ({ padding: "9px 18px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all 0.15s", ...(variant === "primary" ? { background: "linear-gradient(135deg, #00d4ff, #0080ff)", color: "#0a0e1a" } : { background: "#1a2535", color: "#7a90a8", border: "1px solid #1e2a3a" }) }),
  input: { background: "#1a2535", border: "1px solid #1e2a3a", borderRadius: 8, padding: "10px 14px", color: "#e2e8f0", fontSize: 14, width: "100%", outline: "none", boxSizing: "border-box" },
  select: { background: "#1a2535", border: "1px solid #1e2a3a", borderRadius: 8, padding: "10px 14px", color: "#e2e8f0", fontSize: 14, outline: "none" },
  loginWrap: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0a0e1a" },
  loginCard: { width: 400, background: "#0d1220", border: "1px solid #1e2a3a", borderRadius: 16, padding: 36 },
  referralNode: { background: "#111827", border: "1px solid #1e2a3a", borderRadius: 10, padding: "10px 14px", marginBottom: 6 },
  planCard: { background: "#111827", border: "1px solid #1e2a3a", borderRadius: 12, padding: 20, cursor: "pointer", transition: "all 0.2s" },
};

const fmt = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
const statusColor = (s) => ({ Active: "#22c55e", Completed: "#00d4ff", Cancelled: "#ef4444", Credited: "#22c55e", Pending: "#f59e0b", Failed: "#ef4444", Inactive: "#f59e0b" }[s] || "#7a90a8");

// Login View
const LoginPage = ({ onLogin, onGoRegister }) => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!form.email || !form.password) {
      setError("Please enter email and password.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await onLogin(form.email, form.password);
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.loginWrap}>
      <div style={styles.loginCard}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ ...styles.logoText, fontSize: 28, display: "block" }}>NexaChain AI</div>
          <div style={{ fontSize: 13, color: "#4a6080", marginTop: 6 }}>Investment & Referral Platform</div>
        </div>
        {error && <div style={{ background: "#ef444415", border: "1px solid #ef444440", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#ef4444", marginBottom: 16 }}>{error}</div>}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12, color: "#4a6080", marginBottom: 6 }}>Email Address</div>
          <input style={styles.input} type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" />
        </div>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, color: "#4a6080", marginBottom: 6 }}>Password</div>
          <input style={styles.input} type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
        </div>
        <button style={{ ...styles.btn("primary"), width: "100%", padding: "12px", fontSize: 15 }} onClick={handleSubmit} disabled={loading}>
          {loading ? "Signing in..." : "Sign In"}
        </button>
        <div style={{ textAlign: "center", marginTop: 18, fontSize: 13, color: "#4a6080" }}>
          Don't have an account?{" "}
          <span style={{ color: "#00d4ff", cursor: "pointer" }} onClick={onGoRegister}>Register here</span>
        </div>
      </div>
    </div>
  );
};

// Registration Field Component
const RegisterField = ({ label, type = "text", placeholder, value, onChange }) => (
  <div style={{ marginBottom: 14 }}>
    <div style={{ fontSize: 12, color: "#4a6080", marginBottom: 6 }}>{label}</div>
    <input style={styles.input} type={type} value={value} onChange={onChange} placeholder={placeholder} />
  </div>
);

// Registration View
const RegisterPage = ({ onRegister, onGoLogin }) => {
  const [form, setForm] = useState({ fullName: "", email: "", mobile: "", password: "", referralCode: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!form.fullName || !form.email || !form.mobile || !form.password) {
      setError("Please fill in all required fields.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await onRegister(form);
      toast.success("Account created successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please check inputs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.loginWrap}>
      <div style={{ ...styles.loginCard, width: 440 }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ ...styles.logoText, fontSize: 26, display: "block" }}>Create Account</div>
          <div style={{ fontSize: 13, color: "#4a6080", marginTop: 4 }}>Join NexaChain AI Platform</div>
        </div>
        {error && <div style={{ background: "#ef444415", border: "1px solid #ef444440", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#ef4444", marginBottom: 16 }}>{error}</div>}
        <RegisterField label="Full Name" placeholder="Arjun Sharma" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} />
        <RegisterField label="Email Address" type="email" placeholder="you@email.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        <RegisterField label="Mobile Number" placeholder="9876543210" value={form.mobile} onChange={e => setForm({ ...form, mobile: e.target.value })} />
        <RegisterField label="Password" type="password" placeholder="Min. 6 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
        <RegisterField label="Referral Code (Optional)" placeholder="Enter referral code" value={form.referralCode} onChange={e => setForm({ ...form, referralCode: e.target.value })} />
        <button style={{ ...styles.btn("primary"), width: "100%", padding: "12px", fontSize: 15 }} onClick={handleSubmit} disabled={loading}>
          {loading ? "Creating Account..." : "Create Account"}
        </button>
        <div style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: "#4a6080" }}>
          Already have an account?{" "}
          <span style={{ color: "#00d4ff", cursor: "pointer" }} onClick={onGoLogin}>Sign in</span>
        </div>
      </div>
    </div>
  );
};

// Stat Card with Vector Icons
const StatCard = ({ icon: Icon, label, value, change, accent }) => (
  <div style={styles.statCard(accent)}>
    <div style={styles.statGlow(accent)} />
    <div style={styles.statIcon(accent)}>
      <Icon size={18} color={accent} />
    </div>
    <div style={styles.statLabel}>{label}</div>
    <div style={styles.statValue}>{value}</div>
    {change && <div style={styles.statChange(true)}>{change}</div>}
  </div>
);

// Dashboard Overview
const DashboardOverview = ({ data }) => {
  if (!data) {
    return (
      <div style={{ ...styles.card, textAlign: "center", padding: 40, color: "#7a90a8" }}>
        Loading dashboard summary...
      </div>
    );
  }

  const todayROI = data.chartData?.data?.[data.chartData.data.length - 1]?.amount || 0;

  return (
    <div>
      <div style={styles.grid4}>
        <StatCard icon={Briefcase} label="Total Invested" value={fmt(data.investments?.overall?.totalAmount)} accent="#00d4ff" change={`${data.investments?.overall?.count || 0} investments`} />
        <StatCard icon={TrendingUp} label="Total ROI Earned" value={fmt(data.user?.totalROIEarned)} accent="#22c55e" change={`Today: ${fmt(todayROI)}`} />
        <StatCard icon={Share2} label="Level Income" value={fmt(data.user?.totalLevelIncomeEarned)} accent="#a855f7" change="Multi-level earnings" />
        <StatCard icon={Wallet} label="Wallet Balance" value={fmt(data.user?.walletBalance)} accent="#f59e0b" change="Available to withdraw" />
      </div>

      <div style={styles.grid2}>
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <Activity size={16} color="#00d4ff" /> Daily ROI — Last 7 Days
          </div>
          {data.chartData?.data && data.chartData.data.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={data.chartData.data}>
                <defs>
                  <linearGradient id="roiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2a3a" />
                <XAxis dataKey="date" tick={{ fill: "#4a6080", fontSize: 11 }} tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fill: "#4a6080", fontSize: 11 }} tickFormatter={v => `₹${v}`} />
                <Tooltip contentStyle={{ background: "#0d1220", border: "1px solid #1e2a3a", borderRadius: 8 }} labelStyle={{ color: "#7a90a8" }} itemStyle={{ color: "#00d4ff" }} formatter={v => fmt(v)} />
                <Area type="monotone" dataKey="amount" stroke="#00d4ff" strokeWidth={2} fill="url(#roiGrad)" name="ROI" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: "center", color: "#4a6080", padding: "40px 0" }}>No chart data available yet.</div>
          )}
        </div>

        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <PieChart size={16} color="#00d4ff" /> Investment Distribution
          </div>
          <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
            {[["Active", data.investments?.active, "#22c55e"], ["Completed", data.investments?.completed, "#00d4ff"]].map(([label, instData, color]) => (
              <div key={label} style={{ flex: 1, background: "#111827", borderRadius: 10, padding: "14px 16px", border: `1px solid ${color}30` }}>
                <div style={{ fontSize: 11, color: "#4a6080", textTransform: "uppercase", marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color }}>{instData?.count || 0}</div>
                <div style={{ fontSize: 13, color: "#7a90a8" }}>{fmt(instData?.totalAmount || 0)}</div>
              </div>
            ))}
          </div>
          <div style={styles.cardTitle}>
            <Clock size={16} color="#00d4ff" /> Recent ROI Credits
          </div>
          {data.recentROI && data.recentROI.length > 0 ? (
            data.recentROI.map(r => (
              <div key={r._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #111827" }}>
                <div>
                  <div style={{ fontSize: 13, color: "#c8d8e8" }}>{r.investment?.planDetails?.planName}</div>
                  <div style={{ fontSize: 11, color: "#4a6080" }}>{fmtDate(r.date)}</div>
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#22c55e" }}>+{fmt(r.amount)}</div>
              </div>
            ))
          ) : (
            <div style={{ color: "#4a6080", fontSize: 13, padding: "10px 0" }}>No ROI credits yet.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// Investment History Table
const InvestmentsPage = ({ investments, loading }) => {
  const [filter, setFilter] = useState("All");

  const filtered = filter === "All" ? investments : investments.filter(i => i.status === filter);

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {["All", "Active", "Completed", "Cancelled"].map(f => (
          <button key={f} style={{ ...styles.btn(filter === f ? "primary" : "secondary"), padding: "7px 16px" }} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>
      <div style={styles.card}>
        <div style={styles.cardTitle}>
          <Briefcase size={16} color="#00d4ff" /> Investment History
        </div>
        {loading && filtered.length === 0 ? (
          <div style={{ textAlign: "center", color: "#4a6080", padding: "40px 0" }}>Loading investments...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", color: "#4a6080", padding: "40px 0" }}>No investments found.</div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                {["Plan", "Amount", "Daily ROI %", "Start Date", "End Date", "ROI Paid", "Status"].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(inv => (
                <tr key={inv._id}>
                  <td style={styles.td}><div style={{ fontWeight: 500, color: "#c8d8e8" }}>{inv.planDetails?.planName}</div><div style={{ fontSize: 11, color: "#4a6080" }}>{inv.planDetails?.durationDays} days</div></td>
                  <td style={{ ...styles.td, fontWeight: 600, color: "#f0f4f8" }}>{fmt(inv.amount)}</td>
                  <td style={{ ...styles.td, color: "#22c55e" }}>{inv.dailyROIPercentage}%</td>
                  <td style={styles.td}>{fmtDate(inv.startDate)}</td>
                  <td style={styles.td}>{fmtDate(inv.endDate)}</td>
                  <td style={{ ...styles.td, color: "#00d4ff" }}>{fmt(inv.totalROIPaid)}</td>
                  <td style={styles.td}><span style={styles.badge(statusColor(inv.status))}>{inv.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// ROI History View
const ROIHistoryPage = ({ history, dashboardData, loading }) => {
  const chartData = dashboardData?.chartData?.data || [];

  return (
    <div>
      <div style={styles.grid2} >
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <TrendingUp size={16} color="#00d4ff" /> ROI Trend (7 Days)
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2a3a" />
                <XAxis dataKey="date" tick={{ fill: "#4a6080", fontSize: 11 }} tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fill: "#4a6080", fontSize: 11 }} tickFormatter={v => `₹${v}`} />
                <Tooltip contentStyle={{ background: "#0d1220", border: "1px solid #1e2a3a", borderRadius: 8 }} formatter={v => fmt(v)} />
                <Bar dataKey="amount" fill="#22c55e" radius={[4, 4, 0, 0]} name="ROI" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: "center", color: "#4a6080", padding: "40px 0" }}>No trend data available.</div>
          )}
        </div>
        <div style={{ ...styles.card, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 13, color: "#4a6080", marginBottom: 8 }}>Total ROI Earned</div>
            <div style={{ fontSize: 36, fontWeight: 800, color: "#22c55e" }}>{fmt(dashboardData?.user?.totalROIEarned)}</div>
            <div style={{ fontSize: 13, color: "#4a6080", marginTop: 8 }}>Today: {fmt(chartData[chartData.length - 1]?.amount)}</div>
          </div>
        </div>
      </div>
      <div style={styles.card}>
        <div style={styles.cardTitle}>
          <FileText size={16} color="#00d4ff" /> ROI History Log
        </div>
        {loading && history.length === 0 ? (
          <div style={{ textAlign: "center", color: "#4a6080", padding: "40px 0" }}>Loading history...</div>
        ) : history.length === 0 ? (
          <div style={{ textAlign: "center", color: "#4a6080", padding: "40px 0" }}>No ROI credits logged yet.</div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>{["Investment Plan", "Invested Amount", "ROI Amount", "Date", "Status"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {history.map(r => (
                <tr key={r._id}>
                  <td style={styles.td}>{r.investment?.planDetails?.planName}</td>
                  <td style={styles.td}>{fmt(r.investment?.amount)}</td>
                  <td style={{ ...styles.td, fontWeight: 600, color: "#22c55e" }}>+{fmt(r.amount)}</td>
                  <td style={styles.td}>{fmtDate(r.date)}</td>
                  <td style={styles.td}><span style={styles.badge(statusColor(r.status))}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// Referral Hierarchy Tree Node
const TreeNode = ({ node, depth = 0 }) => (
  <div style={{ marginLeft: depth > 0 ? 24 : 0, position: "relative" }}>
    {depth > 0 && <div style={{ position: "absolute", left: -16, top: 18, width: 12, height: 1, background: "#1e2a3a" }} />}
    <div style={{ ...styles.referralNode, borderLeft: `3px solid ${depth === 0 ? "#00d4ff" : depth === 1 ? "#a855f7" : "#22c55e"}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {depth === 0 ? <Star size={14} color="#f59e0b" /> : <User size={14} color="#7a90a8" />}
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#c8d8e8" }}>{node.fullName}</div>
          <div style={{ fontSize: 11, color: "#4a6080" }}>{node.email} · Level {node.level}</div>
        </div>
      </div>
      <span style={styles.badge(statusColor(node.accountStatus))}>{node.accountStatus}</span>
    </div>
    {node.children?.map(child => <TreeNode key={child._id || child.id} node={child} depth={depth + 1} />)}
  </div>
);

// Referrals View
const ReferralsPage = ({ user, treeData, incomeHistory }) => {
  const [tab, setTab] = useState("income");

  if (!treeData) {
    return (
      <div style={{ ...styles.card, textAlign: "center", padding: 40, color: "#7a90a8" }}>
        Loading referral details...
      </div>
    );
  }

  return (
    <div>
      <div style={{ ...styles.card, marginBottom: 20, background: "linear-gradient(135deg, rgba(0,212,255,0.08), rgba(0,128,255,0.05))", border: "1px solid rgba(0,212,255,0.2)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 13, color: "#4a6080" }}>Your Referral Code</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#00d4ff", letterSpacing: 2, marginTop: 4 }}>{user?.referralCode}</div>
            <div style={{ fontSize: 12, color: "#4a6080", marginTop: 4 }}>Share this code to earn level income</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 13, color: "#4a6080" }}>Total Members</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: "#a855f7" }}>{treeData.totalMembers || 0}</div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <button style={{ ...styles.btn(tab === "income" ? "primary" : "secondary"), display: "flex", alignItems: "center", gap: 6, padding: "8px 18px" }} onClick={() => setTab("income")}>
          <Coins size={14} /> Income History
        </button>
        <button style={{ ...styles.btn(tab === "tree" ? "primary" : "secondary"), display: "flex", alignItems: "center", gap: 6, padding: "8px 18px" }} onClick={() => setTab("tree")}>
          <Share2 size={14} /> Referral Tree
        </button>
      </div>

      {tab === "income" && (
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <Coins size={16} color="#00d4ff" /> Referral Income History
          </div>
          {incomeHistory.length === 0 ? (
            <div style={{ textAlign: "center", color: "#4a6080", padding: "40px 0" }}>No referral income credited yet.</div>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>{["From User", "Level", "Amount", "Date", "Status"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {incomeHistory.map(r => (
                  <tr key={r._id}>
                    <td style={styles.td}><div style={{ color: "#c8d8e8" }}>{r.generator?.fullName}</div><div style={{ fontSize: 11, color: "#4a6080" }}>{r.generator?.email}</div></td>
                    <td style={styles.td}><span style={styles.badge(["#00d4ff", "#a855f7", "#22c55e", "#f59e0b", "#ef4444"][r.level - 1] || "#7a90a8")}>Level {r.level}</span></td>
                    <td style={{ ...styles.td, fontWeight: 600, color: "#a855f7" }}>+{fmt(r.amount)}</td>
                    <td style={styles.td}>{fmtDate(r.date)}</td>
                    <td style={styles.td}><span style={styles.badge(statusColor(r.status))}>{r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "tree" && (
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <Share2 size={16} color="#00d4ff" /> Referral Hierarchy
          </div>
          <div style={{ ...styles.referralNode, borderLeft: "3px solid #f59e0b", display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Star size={14} color="#f59e0b" />
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#f0f4f8" }}>{treeData.root?.fullName} (You)</div>
                <div style={{ fontSize: 11, color: "#4a6080" }}>{treeData.root?.email} · {treeData.root?.referralCode}</div>
              </div>
            </div>
          </div>
          {treeData.tree && treeData.tree.length > 0 ? (
            treeData.tree.map(node => <TreeNode key={node._id} node={node} depth={1} />)
          ) : (
            <div style={{ color: "#4a6080", fontSize: 13, padding: "10px 0" }}>No members in your referral network yet.</div>
          )}
        </div>
      )}
    </div>
  );
};

// New Investment View
const NewInvestmentPage = ({ plans, onInvestSuccess }) => {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const calcReturn = () => {
    if (!selectedPlan || !amount) return 0;
    return (Number(amount) * selectedPlan.dailyROIPercentage / 100) * selectedPlan.durationDays;
  };

  const handleInvest = async () => {
    if (!selectedPlan || !amount || Number(amount) < selectedPlan.minAmount) return;
    setLoading(true);
    setError("");
    try {
      await investmentAPI.createInvestment({ planKey: selectedPlan.key, amount: Number(amount) });
      toast.success("Investment created successfully!");
      setAmount("");
      setSelectedPlan(null);
      if (onInvestSuccess) onInvestSuccess();
    } catch (err) {
      setError(err.response?.data?.message || "Investment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const accents = { STARTER: "#22c55e", GROWTH: "#00d4ff", PREMIUM: "#a855f7" };

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#c8d8e8", marginBottom: 14 }}>Select Investment Plan</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {plans.map(plan => {
            const accent = accents[plan.key] || "#00d4ff";
            return (
              <div key={plan.key}
                style={{ ...styles.planCard, border: selectedPlan?.key === plan.key ? `2px solid ${accent}` : "1px solid #1e2a3a", background: selectedPlan?.key === plan.key ? `${accent}10` : "#111827" }}
                onClick={() => { setSelectedPlan(plan); setAmount(String(plan.minAmount)); }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: accent, marginBottom: 6 }}>{plan.planName}</div>
                <div style={{ fontSize: 12, color: "#4a6080", marginBottom: 14 }}>{plan.planDescription || "Earn high daily returns."}</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {[["Daily ROI", `${plan.dailyROIPercentage}%`], ["Duration", `${plan.durationDays} days`], ["Min Amount", fmt(plan.minAmount)], ["Total ROI", `${plan.dailyROIPercentage * plan.durationDays}%`]].map(([k, v]) => (
                    <div key={k} style={{ background: "#0d1220", borderRadius: 6, padding: "8px 10px" }}>
                      <div style={{ fontSize: 10, color: "#4a6080" }}>{k}</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "#c8d8e8" }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedPlan && (
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <Coins size={16} color="#00d4ff" /> Investment Details
          </div>
          {error && <div style={{ background: "#ef444415", border: "1px solid #ef444440", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#ef4444", marginBottom: 16 }}>{error}</div>}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <div>
              <div style={{ fontSize: 12, color: "#4a6080", marginBottom: 6 }}>Investment Amount (₹)</div>
              <input style={styles.input} type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder={`Min. ₹${selectedPlan.minAmount}`} />
              {amount && Number(amount) < selectedPlan.minAmount && (
                <div style={{ fontSize: 12, color: "#ef4444", marginTop: 4 }}>Minimum amount is {fmt(selectedPlan.minAmount)}</div>
              )}
            </div>
            <div style={{ background: "#111827", borderRadius: 10, padding: "14px 16px" }}>
              <div style={{ fontSize: 12, color: "#4a6080", marginBottom: 4 }}>Expected Total Return</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: "#22c55e" }}>{fmt(calcReturn())}</div>
              <div style={{ fontSize: 12, color: "#4a6080", marginTop: 2 }}>over {selectedPlan.durationDays} days</div>
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <button style={{ ...styles.btn("primary"), display: "flex", alignItems: "center", gap: 8, padding: "12px 28px" }} onClick={handleInvest} disabled={loading || (amount && Number(amount) < selectedPlan.minAmount)}>
              {loading ? "Processing..." : "Invest Now"} <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Sidebar Layout and Navigation Items
const NAV_ITEMS = [
  { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { id: "invest", icon: Briefcase, label: "New Investment" },
  { id: "investments", icon: ClipboardList, label: "My Investments" },
  { id: "roi", icon: TrendingUp, label: "ROI History" },
  { id: "referrals", icon: Share2, label: "Referrals" },
];

const Sidebar = ({ active, onNav, user, onLogout }) => (
  <div style={styles.sidebar}>
    <div style={styles.logo}>
      <div style={styles.logoText}>NexaChain AI</div>
      <div style={styles.logoSub}>Investment Platform</div>
    </div>
    <div style={styles.nav}>
      {NAV_ITEMS.map(item => {
        const Icon = item.icon;
        const isActive = active === item.id;
        return (
          <div key={item.id} style={styles.navItem(isActive)} onClick={() => onNav(item.id)}>
            <span style={styles.navIcon}>
              <Icon size={16} color={isActive ? "#00d4ff" : "#7a90a8"} />
            </span>
            {item.label}
          </div>
        );
      })}
    </div>
    <div style={{ padding: "16px 12px", borderTop: "1px solid #1e2a3a" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, padding: "8px 12px" }}>
        <div style={styles.avatar}>{user?.fullName?.[0] || "U"}</div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#c8d8e8" }}>{user?.fullName || "User"}</div>
          <div style={{ fontSize: 11, color: "#4a6080" }}>{user?.referralCode || ""}</div>
        </div>
      </div>
      <div style={{ ...styles.navItem(false), justifyContent: "center", gap: 8, color: "#ef4444" }} onClick={onLogout}>
        <LogOut size={16} color="#ef4444" />
        Sign Out
      </div>
    </div>
  </div>
);

const PAGE_META = {
  dashboard: ["Dashboard Overview", "Welcome back! Here's your portfolio summary."],
  invest: ["New Investment", "Choose a plan and start earning daily returns."],
  investments: ["My Investments", "Track all your active and past investments."],
  roi: ["ROI History", "Your daily return on investment log."],
  referrals: ["Referrals & Network", "Manage your referral network and level income."],
};

// Main App Container
export default function App() {
  const { user, login, register, logout, loading: authLoading } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);
  const [page, setPage] = useState("dashboard");

  // Fetch state variables
  const [dashboardData, setDashboardData] = useState(null);
  const [investments, setInvestments] = useState([]);
  const [investmentPlans, setInvestmentPlans] = useState([]);
  const [roiHistory, setRoiHistory] = useState([]);
  const [referralTree, setReferralTree] = useState(null);
  const [referralIncome, setReferralIncome] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await dashboardAPI.getSummary();
      setDashboardData(res.data.data);
    } catch (err) {
      console.error("Dashboard error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchInvestments = useCallback(async () => {
    try {
      setLoading(true);
      const res = await investmentAPI.getInvestments();
      setInvestments(res.data.data.investments);
    } catch (err) {
      console.error("Investments error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPlans = useCallback(async () => {
    try {
      const res = await investmentAPI.getPlans();
      setInvestmentPlans(res.data.data.plans);
    } catch (err) {
      console.error("Plans error:", err);
    }
  }, []);

  const fetchROIHistory = useCallback(async () => {
    try {
      setLoading(true);
      const res = await dashboardAPI.getROIHistory();
      setRoiHistory(res.data.data.history);
    } catch (err) {
      console.error("ROI history error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchReferralData = useCallback(async () => {
    try {
      setLoading(true);
      const [treeRes, incomeRes] = await Promise.all([
        referralAPI.getReferralTree(),
        referralAPI.getIncomeHistory()
      ]);
      setReferralTree(treeRes.data.data);
      setReferralIncome(incomeRes.data.data.incomeHistory);
    } catch (err) {
      console.error("Referral error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      if (page === "dashboard") {
        fetchDashboardData();
      } else if (page === "invest") {
        fetchPlans();
      } else if (page === "investments") {
        fetchInvestments();
      } else if (page === "roi") {
        fetchROIHistory();
      } else if (page === "referrals") {
        fetchReferralData();
      }
    }
  }, [user, page, fetchDashboardData, fetchPlans, fetchInvestments, fetchROIHistory, fetchReferralData]);

  const handleLogout = () => {
    logout();
    setPage("dashboard");
    setDashboardData(null);
  };

  const [title, subtitle] = PAGE_META[page] || ["Dashboard", ""];

  if (authLoading) {
    return (
      <div style={{ ...styles.loginWrap, color: "#7a90a8" }}>
        Loading NexaChain AI...
      </div>
    );
  }

  if (!user) {
    if (isRegistering) {
      return (
        <>
          <Toaster position="top-right" />
          <RegisterPage onRegister={register} onGoLogin={() => setIsRegistering(false)} />
        </>
      );
    }
    return (
      <>
        <Toaster position="top-right" />
        <LoginPage onLogin={login} onGoRegister={() => setIsRegistering(true)} />
      </>
    );
  }

  return (
    <div style={styles.app}>
      <Toaster position="top-right" />
      <Sidebar active={page} onNav={setPage} user={user} onLogout={handleLogout} />
      <div style={styles.main}>
        <div style={styles.header}>
          <div>
            <div style={styles.pageTitle}>{title}</div>
            <div style={styles.pageSubtitle}>{subtitle}</div>
          </div>
          <div style={styles.userBadge}>
            <div style={styles.avatar}>{user?.fullName?.[0] || "U"}</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#c8d8e8" }}>{user?.fullName}</div>
              <div style={{ fontSize: 11, color: "#22c55e" }}>● Active</div>
            </div>
          </div>
        </div>
        {page === "dashboard" && <DashboardOverview data={dashboardData} />}
        {page === "invest" && <NewInvestmentPage plans={investmentPlans} onInvestSuccess={fetchDashboardData} />}
        {page === "investments" && <InvestmentsPage investments={investments} loading={loading} />}
        {page === "roi" && <ROIHistoryPage history={roiHistory} dashboardData={dashboardData} loading={loading} />}
        {page === "referrals" && <ReferralsPage user={user} treeData={referralTree} incomeHistory={referralIncome} />}
      </div>
    </div>
  );
}
