"use client";

import React, { useState } from "react";
import Link from "next/link";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import { INITIAL_NOTIFICATIONS } from "@/data/crmData";

export default function Notifications() {
  const [items, setItems] = useState(INITIAL_NOTIFICATIONS);

  const unreadCount = items.filter((n) => !n.read).length;

  const markAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const toggleRead = (id) => {
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  };

  return (
    <DashboardShell activeNav="notifications">
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title="Notifications"
          subtitle={`${unreadCount} unread`}
          actions={
            <Button variant="outline" size="md" onClick={markAllRead} className="bg-[#F6F6F6] border-[#E8ECEF] text-[#0F172A]">
              Mark all as read
            </Button>
          }
        />

        <section className="crm-card divide-y divide-[#F1F5F9] overflow-hidden">
          {items.map((n) => (
            <div
              key={n.id}
              className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors ${
                n.read ? "bg-white" : "bg-[#EEF6FF]/50"
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {!n.read && (
                    <span className="h-2 w-2 rounded-full bg-[#00C853]" />
                  )}
                  <Link
                    href={n.href}
                    className="text-[14.5px] font-semibold text-[#0F172A] hover:text-[#0B63B8] hover:underline"
                  >
                    {n.title}
                  </Link>
                </div>
                <p className="mt-1 text-[13px] text-[#475569]">{n.message}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[12px] text-[#94A3B8]">{n.time}</span>
                <button
                  type="button"
                  onClick={() => toggleRead(n.id)}
                  className="rounded-md bg-[#CBE5FF] px-2.5 py-1 text-[11.5px] text-[#0F172A] hover:bg-[#00213E] hover:text-white transition-colors cursor-pointer"
                >
                  {n.read ? "Mark unread" : "Mark read"}
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>
    </DashboardShell>
  );
}
