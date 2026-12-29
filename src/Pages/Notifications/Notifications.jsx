"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  axiosDelete,
  axiosGet,
  axiosPatch,
  axiosPost,
  axiosPut,
} from "@/Axios";
import { readPageCache, writePageCache } from "@/utils/pageCache";
import { showSnackbar } from "@/Components/common/Snackbar";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import Loader from "@/Components/common/Loader";

const EVENT_LABELS = {
  new_lead_received: { label: "New Lead", color: "bg-blue-50 text-blue-700 border-blue-200" },
  lead_assigned: { label: "Lead Assigned", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  lead_reassigned: { label: "Lead Reassigned", color: "bg-purple-50 text-purple-700 border-purple-200" },
  upcoming_follow_up: { label: "Upcoming Follow-up", color: "bg-amber-50 text-amber-700 border-amber-200" },
  overdue_follow_up: { label: "Overdue Follow-up", color: "bg-red-50 text-red-700 border-red-200" },
  task_assigned: { label: "New Task", color: "bg-cyan-50 text-cyan-700 border-cyan-200" },
  task_overdue: { label: "Task Overdue", color: "bg-rose-50 text-rose-700 border-rose-200" },
  quotation_approval: { label: "Quotation Approval", color: "bg-orange-50 text-orange-700 border-orange-200" },
  lead_converted: { label: "Lead Converted", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  lead_not_contacted: { label: "Not Contacted SLA", color: "bg-yellow-50 text-yellow-800 border-yellow-200" },
  lead_inactive: { label: "Inactive Lead", color: "bg-slate-100 text-slate-700 border-slate-200" },
};

const DEFAULT_SETTINGS = {
  channels: {
    inApp: true,
    email: true,
    whatsapp: false,
    sms: false,
    browserPush: true,
  },
  intervals: {
    upcomingFollowUpMinutes: 30,
    leadNotContactedHours: 24,
    leadInactiveDays: 7,
    escalateOverdueToManager: true,
    escalationCheckMinutes: 15,
  },
  events: {
    new_lead_received: true,
    lead_assigned: true,
    lead_reassigned: true,
    upcoming_follow_up: true,
    overdue_follow_up: true,
    task_assigned: true,
    task_overdue: true,
    quotation_approval: true,
    lead_converted: true,
    lead_not_contacted: true,
    lead_inactive: true,
  },
};

const resolveHref = (n) => {
  if (n.entityType === "Task") return "/tasks";
  if (n.entityType === "Quotation") return "/quotations";
  if (n.entityType === "Customer") return "/contacts";
  if (n.entityType === "FollowUp") return "/follow-ups";
  if (n.entityType === "Lead" && n.entityId) return `/all-leads/${n.entityId}`;
  return "/all-leads";
};

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [savingSettings, setSavingSettings] = useState(false);
  const [checkingReminders, setCheckingReminders] = useState(false);
  const [pushPermission, setPushPermission] = useState(() =>
    typeof window !== "undefined" && "Notification" in window
      ? window.Notification.permission
      : "unsupported"
  );

  const mapRows = useCallback(
    (rows) =>
      rows.map((n) => ({
        id: n.id,
        type: n.type,
        title: n.title,
        message: n.message,
        channel: n.channel || "in_app",
        channelsRequested: n.metadata?.channelsRequested || [n.channel || "in_app"],
        read: Boolean(n.isRead),
        href: resolveHref(n),
        time: n.createdAt
          ? new Date(n.createdAt).toLocaleString("en-GB", {
              day: "2-digit",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "",
      })),
    []
  );

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await axiosGet("/notifications", { limit: 50 });
      const rows = res?.data?.notifications || res?.data?.rows || res?.data;
      if (Array.isArray(rows)) {
        const mapped = mapRows(rows);
        setItems(mapped);
        writePageCache("notifications_list", mapped);
        setLoadError("");
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        "Unable to load notifications. Please check your login or permissions.";
      setLoadError(msg);
      showSnackbar(msg, "error");
    } finally {
      setLoading(false);
    }
  }, [mapRows]);

  useEffect(() => {
    let mounted = true;
    const cachedItems = readPageCache("notifications_list");
    if (Array.isArray(cachedItems)) {
      Promise.resolve().then(() => {
        if (!mounted) return;
        setItems(cachedItems);
        setLoading(false);
      });
    }

    Promise.resolve().then(() => {
      if (mounted) fetchNotifications();
    });

    axiosGet("/notifications/settings")
      .then((res) => {
        if (mounted && res?.data) {
          setSettings({
            channels: { ...DEFAULT_SETTINGS.channels, ...(res.data.channels || {}) },
            intervals: { ...DEFAULT_SETTINGS.intervals, ...(res.data.intervals || {}) },
            events: { ...DEFAULT_SETTINGS.events, ...(res.data.events || {}) },
          });
        }
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, [fetchNotifications]);

  const unreadCount = items.filter((n) => !n.read).length;

  const markAllRead = async () => {
    try {
      await axiosPatch("/notifications/read-all", {});
      setItems((prev) => {
        const next = prev.map((n) => ({ ...n, read: true }));
        writePageCache("notifications_list", next);
        return next;
      });
      window.dispatchEvent(new Event("notifications-updated"));
      showSnackbar("All notifications marked as read.", "success");
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to mark notifications as read.",
        "error"
      );
    }
  };

  const toggleRead = async (id) => {
    try {
      await axiosPatch(`/notifications/${id}/read`, {});
      setItems((prev) => {
        const next = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
        writePageCache("notifications_list", next);
        return next;
      });
      window.dispatchEvent(new Event("notifications-updated"));
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to update notification.",
        "error"
      );
    }
  };

  const deleteItem = async (id) => {
    try {
      await axiosDelete(`/notifications/${id}`);
      setItems((prev) => {
        const next = prev.filter((n) => n.id !== id);
        writePageCache("notifications_list", next);
        return next;
      });
      window.dispatchEvent(new Event("notifications-updated"));
      showSnackbar("Notification deleted.", "success");
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to delete notification.",
        "error"
      );
    }
  };

  const runReminderCheck = async () => {
    setCheckingReminders(true);
    try {
      const res = await axiosPost("/notifications/check-reminders", {});
      const generated = res?.data?.generatedCount ?? 0;
      await fetchNotifications();
      window.dispatchEvent(new Event("notifications-updated"));
      showSnackbar(
        generated > 0
          ? `Generated ${generated} new reminder/escalation notification(s).`
          : "Reminder & escalation checks completed. No new alerts.",
        "success"
      );
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to run reminder check.",
        "error"
      );
    } finally {
      setCheckingReminders(false);
    }
  };

  const saveSettings = async () => {
    setSavingSettings(true);
    try {
      await axiosPut("/notifications/settings", settings);
      showSnackbar("Notification preferences & intervals saved.", "success");
      setShowSettings(false);
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to save notification settings.",
        "error"
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const requestPushPermission = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      showSnackbar("Browser push notifications are not supported in this browser.", "error");
      return;
    }
    const perm = await window.Notification.requestPermission();
    setPushPermission(perm);
    if (perm === "granted") {
      showSnackbar("Browser push notifications enabled!", "success");
    } else {
      showSnackbar("Browser push permission was not granted.", "error");
    }
  };

  return (
    <DashboardShell activeNav="notifications">
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title="Notifications"
          subtitle={`${unreadCount} unread`}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="md"
                onClick={runReminderCheck}
                disabled={checkingReminders}
                className="bg-[#F6F6F6] border-[#E8ECEF] text-[#0F172A]"
              >
                {checkingReminders ? "Checking..." : "Check Reminders & SLA"}
              </Button>
              <Button
                variant="outline"
                size="md"
                onClick={() => setShowSettings((prev) => !prev)}
                className="bg-[#F6F6F6] border-[#E8ECEF] text-[#0F172A]"
              >
                {showSettings ? "Close Settings" : "Notification Settings"}
              </Button>
              <Button
                variant="outline"
                size="md"
                onClick={markAllRead}
                className="bg-[#F6F6F6] border-[#E8ECEF] text-[#0F172A]"
              >
                Mark all as read
              </Button>
            </div>
          }
        />

        {showSettings && (
          <section className="crm-card p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3">
              <div>
                <h2 className="text-[15px] font-semibold text-[#0F172A]">
                  Channels, Reminder Intervals & Escalation Rules
                </h2>
                <p className="text-[12px] text-[#64748B]">
                  Configure delivery channels, follow-up reminder timing, and SLA / inactivity escalation durations.
                </p>
              </div>
              <Button
                variant="primary"
                size="md"
                onClick={saveSettings}
                disabled={savingSettings}
              >
                {savingSettings ? "Saving..." : "Save Settings"}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Delivery Channels */}
              <div className="space-y-3">
                <h3 className="text-[13px] font-semibold text-[#0F172A]">
                  Notification Channels
                </h3>
                <div className="grid grid-cols-2 gap-2.5 text-[13px]">
                  {[
                    { key: "inApp", label: "In-App Notifications" },
                    { key: "email", label: "Email Notifications" },
                    { key: "whatsapp", label: "WhatsApp (Optional)" },
                    { key: "sms", label: "SMS (Optional)" },
                    { key: "browserPush", label: "Browser Push" },
                  ].map((ch) => (
                    <label
                      key={ch.key}
                      className="flex items-center gap-2 rounded-lg border border-[#E8ECEF] px-3 py-2 cursor-pointer hover:bg-[#F8FAFC]"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(settings.channels?.[ch.key])}
                        onChange={(e) =>
                          setSettings((prev) => ({
                            ...prev,
                            channels: {
                              ...prev.channels,
                              [ch.key]: e.target.checked,
                            },
                          }))
                        }
                      />
                      <span>{ch.label}</span>
                    </label>
                  ))}
                </div>
                {settings.channels?.browserPush && pushPermission !== "granted" && (
                  <button
                    type="button"
                    onClick={requestPushPermission}
                    className="rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] px-3 py-1.5 text-[12px] font-medium text-[#0369A1] hover:bg-[#E0F2FE] cursor-pointer"
                  >
                    Enable Browser Push Permission ({pushPermission})
                  </button>
                )}
              </div>

              {/* Configurable Intervals */}
              <div className="space-y-3">
                <h3 className="text-[13px] font-semibold text-[#0F172A]">
                  Reminder & Escalation Intervals
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12.5px]">
                  <label className="space-y-1">
                    <span className="text-[#475569] block">
                      Upcoming Follow-up Lead Time (mins)
                    </span>
                    <input
                      type="number"
                      min={5}
                      value={settings.intervals.upcomingFollowUpMinutes}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          intervals: {
                            ...prev.intervals,
                            upcomingFollowUpMinutes: Number(e.target.value) || 30,
                          },
                        }))
                      }
                      className="w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-[#0F172A]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#475569] block">
                      Lead Not Contacted SLA (hours)
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={settings.intervals.leadNotContactedHours}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          intervals: {
                            ...prev.intervals,
                            leadNotContactedHours: Number(e.target.value) || 24,
                          },
                        }))
                      }
                      className="w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-[#0F172A]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#475569] block">
                      Lead Inactive Escalation (days)
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={settings.intervals.leadInactiveDays}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          intervals: {
                            ...prev.intervals,
                            leadInactiveDays: Number(e.target.value) || 7,
                          },
                        }))
                      }
                      className="w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-[#0F172A]"
                    />
                  </label>
                  <label className="flex items-center gap-2 pt-5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(settings.intervals.escalateOverdueToManager)}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          intervals: {
                            ...prev.intervals,
                            escalateOverdueToManager: e.target.checked,
                          },
                        }))
                      }
                    />
                    <span className="text-[#0F172A]">
                      Escalate overdue alerts to Manager / Admin
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Event Toggles */}
            <div className="space-y-2 border-t border-[#F1F5F9] pt-4">
              <h3 className="text-[13px] font-semibold text-[#0F172A]">
                Enabled CRM Events
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 text-[12.5px]">
                {Object.entries(EVENT_LABELS).map(([key, meta]) => (
                  <label
                    key={key}
                    className="flex items-center gap-2 rounded-lg border border-[#E8ECEF] px-2.5 py-1.5 cursor-pointer hover:bg-[#F8FAFC]"
                  >
                    <input
                      type="checkbox"
                      checked={settings.events?.[key] !== false}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          events: {
                            ...prev.events,
                            [key]: e.target.checked,
                          },
                        }))
                      }
                    />
                    <span>{meta.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>
        )}

        {loadError && (
          <div className="rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] text-[#DC2626]">
            {loadError}
          </div>
        )}

        <section className="crm-card divide-y divide-[#F1F5F9] overflow-hidden">
          {loading && items.length === 0 ? (
            <Loader label="Loading notifications..." />
          ) : items.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-[#64748B]">
              No notifications yet.
            </div>
          ) : (
            items.map((n) => {
              const eventMeta = EVENT_LABELS[n.type];
              return (
                <div
                  key={n.id}
                  className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors ${
                    n.read ? "bg-white" : "bg-[#EEF6FF]/50"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {!n.read && (
                        <span className="h-2 w-2 rounded-full bg-[#00C853]" />
                      )}
                      {eventMeta && (
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${eventMeta.color}`}
                        >
                          {eventMeta.label}
                        </span>
                      )}
                      <Link
                        href={n.href}
                        className="text-[14.5px] font-semibold text-[#0F172A] hover:text-[#0B63B8] hover:underline"
                      >
                        {n.title}
                      </Link>
                    </div>
                    <p className="mt-1 text-[13px] text-[#475569]">{n.message}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {(n.channelsRequested || []).map((ch) => (
                        <span
                          key={ch}
                          className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[10.5px] uppercase tracking-wide text-[#64748B]"
                        >
                          {ch.replace("_", "-")}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-[12px] text-[#94A3B8]">{n.time}</span>
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => toggleRead(n.id)}
                        className="rounded-md bg-[#CBE5FF] px-2.5 py-1 text-[11.5px] text-[#0F172A] hover:bg-[#00213E] hover:text-white transition-colors cursor-pointer"
                      >
                        Mark read
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteItem(n.id)}
                      className="rounded-md border border-[#E2E8F0] px-2 py-1 text-[11.5px] text-[#64748B] hover:border-[#FCA5A5] hover:text-[#DC2626] transition-colors cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
