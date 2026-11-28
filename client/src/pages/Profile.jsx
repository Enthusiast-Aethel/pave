import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  UserRound,
  Lock,
  Moon,
  Sun,
  Bell,
  Sliders,
  Info,
  LogOut,
  ChevronRight,
  Eye,
  EyeOff,
  Download,
  Shield,
  Smartphone
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api";
import { money } from "../utils/format";
import { inputCls, labelCls } from "../utils/ui";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { isNative, sendTestReminder } from "../utils/reminders";
import { Capacitor } from "@capacitor/core";
import { Http } from "@capacitor/http";
import { Filesystem, Directory } from "@capacitor/filesystem";
import ChevronRow from "../components/ChevronRow";
import GroupCard from "../components/GroupCard";

const APP_VERSION = "1.0.0";
const UPDATE_URL = "https://github.com/Enthusiast-Aethel/pave/releases/latest";
const APK_DOWNLOAD_URL = "https://github.com/Enthusiast-Aethel/pave/releases/latest/download/Pave.apk";

export default function Profile() {
  const { user, logout, changePassword } = useAuth();
  const { theme, setTheme } = useTheme();
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState({ text: "", ok: true });
  const [saving, setSaving] = useState(false);
  const [latestVersion, setLatestVersion] = useState(null);

  // Active modal state ("profile" | "password" | "budget" | "appearance" | "income" | "reminders" | "about" | null)
  const [activeModal, setActiveModal] = useState(null);

  useEffect(() => {
    const defaults = {
      userName: "",
      startingYear: 2025,
      lateIncomeActive: true,
      lateIncomeDay: 20,
      ruleMandatory: 50,
      ruleSavings: 30,
      ruleWants: 20,
      netWorthGoal: 4000000,
      billReminders: true,
      reminderDaysBefore: 2,
      reminderTime: "08:00",
    };
    setForm(defaults);

    api.get("/settings")
      .then((r) => { if (r.data) setForm(r.data); })
      .catch((err) => console.error("Failed to load settings:", err));

    fetch("https://api.github.com/repos/Enthusiast-Aethel/pave/releases/latest")
      .then((r) => r.json())
      .then((d) => setLatestVersion(d.tag_name || d.name || null))
      .catch(() => {});
  }, []);

  if (!form) return <div className="p-5 text-sm text-gray-400">Loading…</div>;

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const ruleTotal = (Number(form.ruleMandatory) || 0) + (Number(form.ruleSavings) || 0) + (Number(form.ruleWants) || 0);

  async function save() {
    setSaving(true);
    setMsg({ text: "", ok: true });
    try {
      await api.put("/settings", {
        userName: form.userName,
        startingYear: Number(form.startingYear),
        lateIncomeActive: form.lateIncomeActive,
        lateIncomeDay: Number(form.lateIncomeDay),
        ruleMandatory: Number(form.ruleMandatory),
        ruleSavings: Number(form.ruleSavings),
        ruleWants: Number(form.ruleWants),
        netWorthGoal: Number(form.netWorthGoal),
        billReminders: form.billReminders,
        reminderDaysBefore: Number(form.reminderDaysBefore),
        reminderTime: form.reminderTime,
      });
      setMsg({ text: "Settings saved ✓", ok: true });
      setActiveModal(null);
    } catch (err) {
      setMsg({ text: err.response?.data?.message || "Could not save", ok: false });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4 px-4 pb-10 pt-4">
      {/* Header */}
      <header className="flex items-center justify-between px-1">
        <Link to="/" className="rounded-full bg-white p-2 shadow-sm">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <p className="text-xs font-medium text-slate-500 text-center">Your personal space</p>
          <h1 className="text-xl font-bold tracking-tight text-ink">Account</h1>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <UserRound size={20} />
        </span>
      </header>

      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 p-5 text-white shadow-[0_12px_28px_rgba(16,35,58,0.18)]">
        <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full border border-white/10" />
        <div className="relative flex items-center gap-3">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-2xl font-bold ring-1 ring-white/20">
            {(form.userName || "P").trim().charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">Pave account</p>
            <p className="mt-1 truncate text-lg font-bold">{form.userName || "Your name"}</p>
            <p className="truncate text-xs text-white/70">{user?.email}</p>
          </div>
        </div>
        <div className="relative mt-5 flex items-center justify-between border-t border-white/15 pt-4">
          <div>
            <p className="text-[10px] font-medium text-white/65">Net worth goal</p>
            <p className="mt-0.5 text-sm font-bold">{money(form.netWorthGoal)}</p>
          </div>
          <Link to="/wealth" className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20">
            View progress <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>

      {/* Settings Groups (Chevron Rows) */}
      <GroupCard title="Profile">
        <ChevronRow icon={UserRound} label="Personal details" subtitle="Name & starting year" onClick={() => setActiveModal("profile")} />
        <ChevronRow icon={Lock} label="Change password" subtitle="Update account password" onClick={() => setActiveModal("password")} />
      </GroupCard>

      <GroupCard title="Preferences">
        <ChevronRow icon={Sliders} label="Budget rule" subtitle={`${form.ruleMandatory}% / ${form.ruleSavings}% / ${form.ruleWants}%`} onClick={() => setActiveModal("budget")} />
        <ChevronRow icon={Moon} label="Appearance" subtitle={theme === "dark" ? "Dark mode" : "Light mode"} onClick={() => setActiveModal("appearance")} />
        <ChevronRow icon={Bell} label="Bill reminders & Income" subtitle="Configure notifications & late income" onClick={() => setActiveModal("reminders")} />
      </GroupCard>

      <GroupCard title="About">
        <ChevronRow icon={Info} label="About Pave" subtitle={`Version ${APP_VERSION}`} onClick={() => setActiveModal("about")} />
      </GroupCard>

      <button
        onClick={logout}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-brand-700 py-4 text-sm font-bold text-brand-700"
      >
        <LogOut size={18} /> Log Out
      </button>

      {/* --- MODALS / BOTTOM SHEETS --- */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/50 sm:items-center sm:justify-center">
          <div className="w-full max-w-lg rounded-t-[2rem] bg-white p-5 shadow-2xl sm:rounded-3xl max-h-[90vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold capitalize">{activeModal} Settings</h2>
              <button onClick={() => setActiveModal(null)} className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold">Close</button>
            </div>

            {/* 1. Profile Modal */}
            {activeModal === "profile" && (
              <div className="space-y-4">
                <div>
                  <label className={labelCls}>Your name</label>
                  <input className={inputCls} value={form.userName} onChange={(e) => set("userName", e.target.value)} />
                </div>
                <div>
                  <label className={labelCls}>Base currency</label>
                  <input className={`${inputCls} bg-gray-50 text-gray-400`} value="KES (Kenyan Shilling)" disabled />
                </div>
                <div>
                  <label className={labelCls}>Starting year</label>
                  <input className={inputCls} type="number" value={form.startingYear} onChange={(e) => set("startingYear", e.target.value)} />
                </div>
                <div>
                  <label className={labelCls}>Net worth goal (KES)</label>
                  <input className={inputCls} type="number" value={form.netWorthGoal} onChange={(e) => set("netWorthGoal", e.target.value)} />
                </div>
                <ModalSaveButton saving={saving} onSave={save} />
              </div>
            )}

            {/* 2. Password Modal */}
            {activeModal === "password" && <ChangePasswordForm onSuccess={() => setActiveModal(null)} />}

            {/* 3. Budget Rule Modal */}
            {activeModal === "budget" && (
              <div className="space-y-4">
                <p className="text-xs text-gray-400">How your income should be split. Must add up to 100%.</p>
                <div className="grid grid-cols-3 gap-2">
                  <RuleInput label="Mandatory" value={form.ruleMandatory} onChange={(v) => set("ruleMandatory", v)} />
                  <RuleInput label="Savings & debt" value={form.ruleSavings} onChange={(v) => set("ruleSavings", v)} />
                  <RuleInput label="Wants & giving" value={form.ruleWants} onChange={(v) => set("ruleWants", v)} />
                </div>
                <p className={`text-xs font-semibold ${ruleTotal === 100 ? "text-green-600" : "text-red-500"}`}>
                  Total: {ruleTotal}%
                </p>
                <ModalSaveButton saving={saving} onSave={save} disabled={ruleTotal !== 100} />
              </div>
            )}

            {/* 4. Appearance Modal */}
            {activeModal === "appearance" && (
              <div className="space-y-4">
                <p className="text-xs text-slate-500">Choose how Pave looks on this device.</p>
                <div className="grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
                  {[
                    { value: "light", label: "Light", icon: Sun },
                    { value: "dark", label: "Dark", icon: Moon },
                  ].map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setTheme(value)}
                      className={`flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition ${
                        theme === value ? "bg-white text-brand-700 shadow-sm" : "text-slate-500"
                      }`}
                    >
                      <Icon size={16} /> {label}
                    </button>
                  ))}
                </div>
                <ModalSaveButton saving={saving} onSave={save} />
              </div>
            )}

            {/* 5. Reminders & Income Modal */}
            {activeModal === "reminders" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">Late monthly income</span>
                  <button
                    onClick={() => set("lateIncomeActive", !form.lateIncomeActive)}
                    className={`h-7 w-12 rounded-full p-1 transition ${form.lateIncomeActive ? "bg-brand-700" : "bg-gray-300"}`}
                  >
                    <span className={`block h-5 w-5 rounded-full bg-white transition ${form.lateIncomeActive ? "translate-x-5" : ""}`} />
                  </button>
                </div>
                {form.lateIncomeActive && (
                  <div>
                    <label className={labelCls}>Starting on day (1-31)</label>
                    <input className={inputCls} type="number" min="1" max="31" value={form.lateIncomeDay} onChange={(e) => set("lateIncomeDay", e.target.value)} />
                  </div>
                )}

                <hr className="my-2" />

                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">Bill reminders</span>
                  <button
                    onClick={() => set("billReminders", !form.billReminders)}
                    className={`h-7 w-12 rounded-full p-1 transition ${form.billReminders ? "bg-brand-700" : "bg-gray-300"}`}
                  >
                    <span className={`block h-5 w-5 rounded-full bg-white transition ${form.billReminders ? "translate-x-5" : ""}`} />
                  </button>
                </div>
                {form.billReminders && (
                  <div className="space-y-3">
                    <label className={labelCls}>Remind me</label>
                    <select className={inputCls} value={form.reminderDaysBefore} onChange={(e) => set("reminderDaysBefore", e.target.value)}>
                      <option value={0}>On due date</option>
                      <option value={1}>1 day before</option>
                      <option value={2}>2 days before</option>
                    </select>
                    <label className={labelCls}>Reminder time</label>
                    <input type="time" className={inputCls} value={form.reminderTime || "08:00"} onChange={(e) => set("reminderTime", e.target.value)} />
                  </div>
                )}
                <ModalSaveButton saving={saving} onSave={save} />
              </div>
            )}

            {/* 6. About Modal */}
            {activeModal === "about" && (
              <div className="space-y-4 text-center py-2">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 font-bold text-2xl">
                  P
                </div>
                <h3 className="font-bold text-base">Pave Finance</h3>
                <p className="text-xs text-slate-500">Current version: {APP_VERSION}</p>
                {latestVersion && latestVersion !== APP_VERSION && (
                  <p className="text-xs text-amber-600 font-semibold">New version ({latestVersion}) available!</p>
                )}
                <ModalSaveButton saving={saving} onSave={() => setActiveModal(null)} saveLabel="Done" />
              </div>
            )}

            {msg.text && <p className={`mt-3 text-center text-xs ${msg.ok ? "text-green-600" : "text-red-500"}`}>{msg.text}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

function RuleInput({ label, value, onChange }) {
  return (
    <div>
      <p className="mb-1 text-[11px] text-gray-500">{label}</p>
      <div className="flex items-center rounded-2xl border border-gray-200 px-3 py-2">
        <input type="number" value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-transparent text-sm font-bold outline-none" />
        <span className="text-xs text-gray-400">%</span>
      </div>
    </div>
  );
}

function ModalSaveButton({ saving, onSave, saveLabel = "Save Changes", disabled = false }) {
  return (
    <button onClick={onSave} disabled={saving || disabled} className="mt-4 w-full rounded-2xl bg-brand-700 py-3 text-sm font-bold text-white disabled:opacity-50">
      {saving ? "Saving…" : saveLabel}
    </button>
  );
}

function ChangePasswordForm({ onSuccess }) {
  const { changePassword } = useAuth();
  const [form, setForm] = useState({ current: "", new: "", confirm: "" });
  const [show, setShow] = useState({ current: false, new: false, confirm: false });
  const [msg, setMsg] = useState({ text: "", ok: true });
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e) {
    e.preventDefault();
    setMsg({ text: "", ok: true });
    if (!form.current || !form.new || !form.confirm) return setMsg({ text: "Fill in all fields", ok: false });
    if (form.new.length < 8) return setMsg({ text: "Password must be at least 8 characters", ok: false });
    if (form.new !== form.confirm) return setMsg({ text: "New passwords do not match", ok: false });

    setSaving(true);
    try {
      await changePassword(form.current, form.new);
      setMsg({ text: "Password changed successfully ✓", ok: true });
      setTimeout(onSuccess, 1000);
    } catch (err) {
      setMsg({ text: err.response?.data?.message || "Could not change password", ok: false });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className={labelCls}>Current Password</label>
      <div className="relative">
        <input type={show.current ? "text" : "password"} className={`${inputCls} rounded-xl pl-4 pr-10`} value={form.current} onChange={(e) => set("current", e.target.value)} placeholder="••••••••" />
        <button type="button" onClick={() => setShow((s) => ({ ...s, current: !s.current }))} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
          {show.current ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>

      <label className={labelCls}>New Password</label>
      <div className="relative">
        <input type={show.new ? "text" : "password"} className={`${inputCls} rounded-xl pl-4 pr-10`} value={form.new} onChange={(e) => set("new", e.target.value)} placeholder="At least 8 characters" />
        <button type="button" onClick={() => setShow((s) => ({ ...s, new: !s.new }))} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
          {show.new ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>

      <label className={labelCls}>Confirm New Password</label>
      <input type="password" className={`${inputCls} rounded-xl pl-4`} value={form.confirm} onChange={(e) => set("confirm", e.target.value)} placeholder="Repeat new password" />

      {msg.text && <p className={`text-xs ${msg.ok ? "text-green-600" : "text-red-500"}`}>{msg.text}</p>}

      <button type="submit" disabled={saving} className="w-full rounded-2xl bg-brand-700 py-3 text-sm font-bold text-white disabled:opacity-50">
        {saving ? "Saving..." : "Update Password"}
      </button>
    </form>
  );
}