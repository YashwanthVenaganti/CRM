"use client";

import React, { useState } from "react";
import Link from "next/link";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import Dropdown from "@/Components/common/Dropdown";
import Tabs from "@/Components/common/Tabs";
import { INITIAL_DEALS, INITIAL_FOLLOWUPS, INITIAL_LEADS, PIPELINE_STAGES } from "@/data/crmData";

export default function LeadDetail({ leadId }) {
  const found = INITIAL_LEADS.find((l) => l.id === leadId) || INITIAL_LEADS[0];

  const [stage, setStage] = useState(found.stage);
  const [temperature, setTemperature] = useState(found.temp);
  const [priority, setPriority] = useState(found.priority);
  const [activeTab, setActiveTab] = useState("timeline");
  const [outcome, setOutcome] = useState("Interested");
  const [noteInput, setNoteInput] = useState("");
  const [timeline, setTimeline] = useState([
    {
      id: "act-1",
      title: "Lead created",
      detail: `Enquiry received via ${found.source}`,
      time: found.created,
      by: "System",
    },
    {
      id: "act-2",
      title: "Initial qualification",
      detail: found.notes || "Reviewed requirements and budget.",
      time: "19 Dec 2026",
      by: found.ownerName || "Admin",
    },
  ]);

  const relatedFollowUps = INITIAL_FOLLOWUPS.filter((f) => f.leadId === found.id);
  const relatedDeals = INITIAL_DEALS.filter((d) => d.leadId === found.id);

  const handleLogActivity = (e) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    setTimeline((prev) => [
      {
        id: `act-${Date.now()}`,
        title: `Call Outcome: ${outcome}`,
        detail: noteInput.trim(),
        time: "Just now",
        by: "Executive A",
      },
      ...prev,
    ]);
    setNoteInput("");
  };

  return (
    <DashboardShell activeNav="all-leads">
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title={found.name}
          subtitle={`${found.id} - ${found.company}`}
          actions={
            <Link href="/all-leads">
              <Button variant="outline" size="md" className="bg-[#F6F6F6] border-[#E8ECEF] text-[#0F172A]">
                Back to All Leads
              </Button>
            </Link>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left: Lead Information */}
          <section className="crm-card lg:col-span-4 p-5 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-[#F1F5F9]">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${found.avatarBg} text-[13px] font-semibold text-white`}
              >
                {found.initials}
              </span>
              <div>
                <h2 className="text-[16px] font-semibold text-[#0F172A]">Lead Information</h2>
                <p className="text-[12px] text-[#64748B]">{found.city}</p>
              </div>
            </div>

            <div className="space-y-2.5 text-[13px]">
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Phone</span>
                <span className="text-[#0F172A]">{found.phone}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Email</span>
                <span className="text-[#0F172A] truncate">{found.email}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Product</span>
                <span className="text-[#0F172A]">{found.product}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Est. Budget</span>
                <span className="font-semibold text-[#0F172A]">
                  ₹{Number(found.budget).toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Owner</span>
                <span className="text-[#0F172A]">{found.ownerName || "Unassigned"}</span>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-[#F1F5F9]">
              <Dropdown
                variant="light"
                label="Stage"
                value={stage}
                onChange={setStage}
                options={PIPELINE_STAGES.map((s) => s.name)}
              />
              <div className="grid grid-cols-2 gap-3">
                <Dropdown
                  variant="light"
                  label="Temperature"
                  value={temperature}
                  onChange={setTemperature}
                  options={["Hot", "Warm", "Cold"]}
                />
                <Dropdown
                  variant="light"
                  label="Priority"
                  value={priority}
                  onChange={setPriority}
                  options={["Low", "Medium", "High", "Urgent"]}
                />
              </div>
            </div>
          </section>

          {/* Right: Tabs + Activity Logger */}
          <section className="lg:col-span-8 space-y-4">
            <div className="crm-card p-5 space-y-4">
              <h3 className="text-[16px] font-semibold text-[#0F172A]">Log Interaction</h3>
              <form onSubmit={handleLogActivity} className="grid grid-cols-1 sm:grid-cols-[200px_1fr_auto] gap-3 items-end">
                <Dropdown
                  variant="light"
                  label="Outcome"
                  value={outcome}
                  onChange={setOutcome}
                  options={["Interested", "Not Interested", "No Response", "Call Back", "Wrong Number"]}
                />
                <div>
                  <label className="mb-1.5 block text-[12.5px] text-[#475569]">Notes</label>
                  <input
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Add call or meeting summary..."
                    className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
                  />
                </div>
                <Button type="submit" variant="primary" size="md">
                  Save Note
                </Button>
              </form>
            </div>

            <Tabs
              value={activeTab}
              onChange={setActiveTab}
              options={[
                { value: "timeline", label: "Activity timeline", count: timeline.length },
                { value: "followups", label: "Follow-ups", count: relatedFollowUps.length },
                { value: "deals", label: "Deals", count: relatedDeals.length },
              ]}
            />

            <div className="crm-card p-5">
              {activeTab === "timeline" && (
                <div className="space-y-4">
                  {timeline.map((item) => (
                    <div key={item.id} className="flex items-start justify-between gap-4 border-b border-[#F1F5F9] pb-3 last:border-0 last:pb-0">
                      <div>
                        <p className="text-[14px] font-semibold text-[#0F172A]">{item.title}</p>
                        <p className="mt-1 text-[13px] text-[#475569]">{item.detail}</p>
                        <p className="mt-1 text-[11.5px] text-[#94A3B8]">By {item.by}</p>
                      </div>
                      <span className="shrink-0 text-[12px] text-[#94A3B8]">{item.time}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "followups" && (
                <div className="space-y-3">
                  {relatedFollowUps.length === 0 ? (
                    <p className="text-[13px] text-[#64748B]">No follow-ups scheduled for this lead.</p>
                  ) : (
                    relatedFollowUps.map((f) => (
                      <div key={f.id} className="flex items-center justify-between rounded-xl border border-[#EEF2F6] p-3.5">
                        <div>
                          <p className="text-[14px] font-semibold text-[#0F172A]">{f.type} — {f.dueDate}</p>
                          <p className="text-[12.5px] text-[#64748B]">{f.notes}</p>
                        </div>
                        <span className="rounded-md bg-[#EEF6FF] px-2.5 py-1 text-[11.5px] text-[#0B63B8]">
                          {f.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === "deals" && (
                <div className="space-y-3">
                  {relatedDeals.length === 0 ? (
                    <p className="text-[13px] text-[#64748B]">No deals linked to this lead yet.</p>
                  ) : (
                    relatedDeals.map((d) => (
                      <div key={d.id} className="flex items-center justify-between rounded-xl border border-[#EEF2F6] p-3.5">
                        <div>
                          <p className="text-[14px] font-semibold text-[#0F172A]">{d.name}</p>
                          <p className="text-[12.5px] text-[#64748B]">Expected close: {d.expectedClose}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[14px] font-semibold text-[#0F172A]">
                            ₹{d.value.toLocaleString("en-IN")}
                          </p>
                          <p className="text-[11.5px] text-[#059669]">{d.probability}% probability</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </DashboardShell>
  );
}
