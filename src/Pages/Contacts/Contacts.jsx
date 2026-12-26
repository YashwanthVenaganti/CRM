"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Tabs from "@/Components/common/Tabs";
import DataTable from "@/Components/common/DataTable";
import SearchField from "@/Components/common/SearchField";
import { INITIAL_LEADS } from "@/data/crmData";

export default function Contacts() {
  const [tab, setTab] = useState("contacts");
  const [search, setSearch] = useState("");

  const contacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INITIAL_LEADS.filter(
      (l) =>
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q)
    );
  }, [search]);

  const companies = useMemo(() => {
    const map = new Map();
    INITIAL_LEADS.forEach((l) => {
      const existing = map.get(l.company);
      if (existing) {
        existing.contactsCount += 1;
        existing.value += l.budget || 0;
      } else {
        map.set(l.company, {
          id: l.company,
          company: l.company,
          city: l.city,
          contactsCount: 1,
          value: l.budget || 0,
          type: l.stage === "Closed Won" ? "Customer" : "Prospect",
        });
      }
    });
    const q = search.trim().toLowerCase();
    return Array.from(map.values()).filter(
      (c) =>
        !q ||
        c.company.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
    );
  }, [search]);

  const contactColumns = [
    {
      key: "name",
      header: "Contact",
      render: (row) => (
        <div className="flex items-center gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${row.avatarBg} text-[11px] font-semibold text-white`}
          >
            {row.initials}
          </span>
          <span className="text-[14px] text-[#0F172A]">{row.name}</span>
        </div>
      ),
    },
    { key: "phone", header: "Mobile" },
    { key: "email", header: "Email" },
    { key: "company", header: "Company" },
    { key: "city", header: "City" },
    {
      key: "enquiry",
      header: "Enquiry",
      render: (row) => (
        <Link
          href={`/all-leads/${row.id}`}
          className="rounded-md bg-[#CBE5FF] px-3 py-1 text-[11.5px] text-[#0F172A] hover:bg-[#00213E] hover:text-white transition-colors"
        >
          {row.id}
        </Link>
      ),
    },
  ];

  const companyColumns = [
    { key: "company", header: "Company" },
    { key: "city", header: "City" },
    { key: "contactsCount", header: "Contacts" },
    {
      key: "value",
      header: "Enquiry value",
      render: (row) => `₹${row.value.toLocaleString("en-IN")}`,
    },
    {
      key: "type",
      header: "Type",
      render: (row) => (
        <span
          className={`inline-flex rounded-md px-2.5 py-1 text-[11.5px] ${
            row.type === "Customer"
              ? "bg-[#D1FAE5] text-[#059669]"
              : "bg-[#EEF6FF] text-[#0B63B8]"
          }`}
        >
          {row.type}
        </span>
      ),
    },
  ];

  return (
    <DashboardShell activeNav="contacts" searchValue={search} onSearchChange={setSearch}>
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title="Contacts & Companies"
          subtitle="A contact is a person; a company can have many contacts and enquiries."
        />

        <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-4 items-center">
          <Tabs
            variant="dark"
            value={tab}
            onChange={setTab}
            options={[
              { value: "contacts", label: "Contacts", count: contacts.length },
              { value: "companies", label: "Companies", count: companies.length },
            ]}
          />
          <SearchField
            value={search}
            onChange={setSearch}
            placeholder="Search contacts or companies..."
            variant="card"
          />
        </div>

        <section className="crm-card overflow-hidden">
          <DataTable
            columns={tab === "contacts" ? contactColumns : companyColumns}
            data={tab === "contacts" ? contacts : companies}
            rowKey="id"
            showToolbar
            showPagination
          />
        </section>
      </div>
    </DashboardShell>
  );
}
