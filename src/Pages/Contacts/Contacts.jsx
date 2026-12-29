"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { axiosGet } from "@/Axios";
import { readPageCache, writePageCache } from "@/utils/pageCache";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Tabs from "@/Components/common/Tabs";
import DataTable from "@/Components/common/DataTable";
import SearchField from "@/Components/common/SearchField";
import Loader from "@/Components/common/Loader";

export default function Contacts() {
  const [tab, setTab] = useState("contacts");
  const [search, setSearch] = useState("");
  const [apiContacts, setApiContacts] = useState([]);
  const [apiOrganizations, setApiOrganizations] = useState([]);
  const [apiCustomers, setApiCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const cached = readPageCache("contacts_companies_v1");
    if (cached && typeof cached === "object") {
      Promise.resolve().then(() => {
        if (!mounted) return;
        if (Array.isArray(cached.apiContacts)) setApiContacts(cached.apiContacts);
        if (Array.isArray(cached.apiOrganizations)) setApiOrganizations(cached.apiOrganizations);
        if (Array.isArray(cached.apiCustomers)) setApiCustomers(cached.apiCustomers);
        setLoading(false);
      });
    }

    const fetchAll = async () => {
      try {
        const [contactsRes, leadsRes, orgsRes, customersRes, wonDealsRes] = await Promise.all([
          axiosGet("/contacts", { limit: 100 }).catch(() => null),
          axiosGet("/leads", { limit: 100, page: 1 }).catch(() => null),
          axiosGet("/organizations", { limit: 100 }).catch(() => null),
          axiosGet("/customers", { limit: 100 }).catch(() => null),
          axiosGet("/deals", { status: "won", limit: 100 }).catch(() => null),
        ]);
        if (!mounted) return;

        const contactRows = Array.isArray(contactsRes?.data)
          ? contactsRes.data
          : Array.isArray(contactsRes?.data?.contacts)
            ? contactsRes.data.contacts
            : Array.isArray(contactsRes?.data?.rows)
              ? contactsRes.data.rows
              : [];

        const leadRows = Array.isArray(leadsRes?.data)
          ? leadsRes.data
          : Array.isArray(leadsRes?.data?.leads)
            ? leadsRes.data.leads
            : Array.isArray(leadsRes?.data?.rows)
              ? leadsRes.data.rows
              : [];

        const orgRows = Array.isArray(orgsRes?.data)
          ? orgsRes.data
          : Array.isArray(orgsRes?.data?.organizations)
            ? orgsRes.data.organizations
            : Array.isArray(orgsRes?.data?.rows)
              ? orgsRes.data.rows
              : [];

        const customerRows = Array.isArray(customersRes?.data)
          ? customersRes.data
          : Array.isArray(customersRes?.data?.customers)
            ? customersRes.data.customers
            : Array.isArray(customersRes?.data?.rows)
              ? customersRes.data.rows
              : [];

        const mappedFromContacts = contactRows.map((c) => {
          const name = `${c.firstName || ""} ${c.lastName || ""}`.trim() || "Contact";
          const initials = name
            .split(/\s+/)
            .slice(0, 2)
            .map((p) => p[0]?.toUpperCase() || "")
            .join("");
          return {
            id: c.id,
            leadId: null,
            name,
            initials: initials || "CT",
            avatarBg: "from-[#334155] to-[#0F172A]",
            company: c.organization?.name || c.designation || "Direct Contact",
            email: c.email || "",
            phone: c.phone || "",
            city: c.organization?.city || "",
            budget: 0,
            stage: "Contact",
          };
        });

        const seenEmails = new Set(
          mappedFromContacts.map((c) => c.email.toLowerCase()).filter(Boolean)
        );
        const seenPhones = new Set(
          mappedFromContacts.map((c) => c.phone).filter(Boolean)
        );

        const mappedFromLeads = leadRows
          .filter((l) => {
            const em = (l.email || "").toLowerCase();
            const ph = l.phone || l.mobile || "";
            if (em && seenEmails.has(em)) return false;
            if (ph && seenPhones.has(ph)) return false;
            return true;
          })
          .map((l) => {
            const name =
              `${l.firstName || ""} ${l.lastName || ""}`.trim() || "Lead";
            const initials = name
              .split(/\s+/)
              .slice(0, 2)
              .map((p) => p[0]?.toUpperCase() || "")
              .join("");
            const isWon =
              l.status === "won" ||
              l.stage?.outcome === "won" ||
              String(l.stage?.key || "").toLowerCase() === "closed_won";
            return {
              id: l.id,
              leadId: l.id,
              leadCode: l.leadNumber || l.id,
              name,
              initials: initials || "LD",
              avatarBg: "from-[#021B3A] to-[#043D7E]",
              company: l.organization?.name || l.companyName || "Direct Enquiry",
              email: l.email || "",
              phone: l.phone || l.mobile || "",
              city: l.city || l.organization?.city || "",
              budget: Number(l.budget ?? l.estimatedBudget) || 0,
              stage: isWon ? "Closed Won" : l.stage?.name || "Lead",
            };
          });

        setApiContacts([...mappedFromContacts, ...mappedFromLeads]);
        setApiOrganizations(orgRows);
        const mappedCustomers = customerRows.map((c) => {
          const lead = c.convertedFromLead;
          const wonDeals = Array.isArray(lead?.deals)
            ? lead.deals.filter((d) => d.status === "won")
            : [];
          const primaryDeal = wonDeals[0] || lead?.deals?.[0];
          const productMatch = (c.notes || primaryDeal?.notes || "").match(
            /\[Product:\s*([^\]]+)\]/i
          );
          const product =
            productMatch?.[1] ||
            c.purchasedProducts?.[0] ||
            lead?.productInterest ||
            primaryDeal?.name ||
            "CRM Suite";
          const dealValue =
            wonDeals.reduce((sum, d) => sum + Number(d.value || 0), 0) ||
            Number(c.confirmedDealValue || lead?.budget || 0);
          const contactPerson = c.contact
            ? `${c.contact.firstName || ""} ${c.contact.lastName || ""}`.trim()
            : lead
              ? `${lead.firstName || ""} ${lead.lastName || ""}`.trim()
              : c.organization?.name || c.name || "Customer";
          const execObj = primaryDeal?.owner || lead?.assignedTo || c.accountManager;
          const executive = execObj
            ? `${execObj.firstName || ""} ${execObj.lastName || ""}`.trim()
            : "Admin";
          const convDate =
            primaryDeal?.closedAt || c.conversionDate || c.createdAt;
          return {
            id: c.id,
            customerNumber: c.customerNumber || c.id,
            name: contactPerson,
            contactInfo:
              lead?.email || c.contact?.email || lead?.phone || c.contact?.phone || "",
            company: c.organization?.name || c.name || "Direct Client",
            product,
            dealValue,
            convertedOn: convDate
              ? new Date(convDate).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "",
            executive,
            originalLead: c.convertedFromLeadId || c.leadId || "",
            leadCode: lead?.leadNumber || c.convertedFromLeadId || "",
          };
        });

        const existingLeadIds = new Set(
          mappedCustomers.map((c) => c.originalLead).filter(Boolean)
        );
        const wonDeals = Array.isArray(wonDealsRes?.data)
          ? wonDealsRes.data
          : Array.isArray(wonDealsRes?.data?.deals)
            ? wonDealsRes.data.deals
            : [];
        wonDeals.forEach((d) => {
          if (d.leadId && existingLeadIds.has(d.leadId)) return;
          const lead = d.lead;
          const contactPerson = d.contact
            ? `${d.contact.firstName || ""} ${d.contact.lastName || ""}`.trim()
            : lead
              ? `${lead.firstName || ""} ${lead.lastName || ""}`.trim()
              : d.name || "Customer";
          const productMatch = (d.notes || "").match(/\[Product:\s*([^\]]+)\]/i);
          const convDate = d.closedAt || d.updatedAt || d.createdAt;
          mappedCustomers.push({
            id: `deal-${d.id}`,
            customerNumber: d.dealNumber || d.id,
            name: contactPerson,
            contactInfo:
              lead?.email || d.contact?.email || lead?.phone || d.contact?.phone || "",
            company: d.organization?.name || lead?.companyName || "Direct Client",
            product: productMatch?.[1] || d.name || "CRM Suite",
            dealValue: Number(d.value || 0),
            convertedOn: convDate
              ? new Date(convDate).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "",
            executive: d.owner
              ? `${d.owner.firstName || ""} ${d.owner.lastName || ""}`.trim()
              : "Admin",
            originalLead: d.leadId || "",
            leadCode: lead?.leadNumber || d.leadId || "",
          });
        });

        setApiCustomers(mappedCustomers);
        writePageCache("contacts_companies_v1", {
          apiContacts: [...mappedFromContacts, ...mappedFromLeads],
          apiOrganizations: orgRows,
          apiCustomers: mappedCustomers,
        });
      } catch {
        // Keep empty defaults if unauthenticated
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchAll();
    return () => {
      mounted = false;
    };
  }, []);

  const contacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apiContacts.filter(
      (l) =>
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q)
    );
  }, [search, apiContacts]);

  const companies = useMemo(() => {
    const map = new Map();
    apiOrganizations.forEach((org) => {
      const name = org.name || "Company";
      map.set(name.toLowerCase(), {
        id: org.id || name,
        company: name,
        city: org.city || "",
        contactsCount: 0,
        value: 0,
        type: "Prospect",
      });
    });

    apiContacts.forEach((l) => {
      const key = (l.company || "").toLowerCase();
      if (!key) return;
      const existing = map.get(key);
      if (existing) {
        existing.contactsCount += 1;
        existing.value += l.budget || 0;
        if (!existing.city && l.city) existing.city = l.city;
        if (l.stage === "Closed Won") existing.type = "Customer";
      } else {
        map.set(key, {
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
  }, [search, apiContacts, apiOrganizations]);

  const customers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apiCustomers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.product.toLowerCase().includes(q)
    );
  }, [search, apiCustomers]);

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
      render: (row) =>
        row.leadId ? (
          <Link
            href={`/all-leads/${row.leadId}`}
            className="rounded-md bg-[#CBE5FF] px-3 py-1 text-[11.5px] text-[#0F172A] hover:bg-[#00213E] hover:text-white transition-colors"
          >
            {row.leadCode || row.leadId}
          </Link>
        ) : (
          <span className="text-[12px] text-[#94A3B8]">—</span>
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

  const customerColumns = [
    { key: "customerNumber", header: "Customer ID" },
    {
      key: "name",
      header: "Customer",
      render: (row) => (
        <div>
          <p className="text-[13.5px] font-medium text-[#0F172A]">{row.name}</p>
          {row.contactInfo && (
            <p className="text-[11px] text-[#64748B]">{row.contactInfo}</p>
          )}
        </div>
      ),
    },
    { key: "company", header: "Company" },
    { key: "product", header: "Product / service" },
    {
      key: "dealValue",
      header: "Deal value",
      render: (row) => `₹${row.dealValue.toLocaleString("en-IN")}`,
    },
    { key: "convertedOn", header: "Converted on" },
    { key: "executive", header: "Sales executive" },
    {
      key: "originalLead",
      header: "Lead & Docs",
      render: (row) =>
        row.originalLead ? (
          <Link
            href={`/all-leads/${row.originalLead}`}
            className="rounded-md bg-[#CBE5FF] px-3 py-1 text-[11.5px] text-[#0F172A] hover:bg-[#00213E] hover:text-white transition-colors"
          >
            {row.leadCode || row.originalLead}
          </Link>
        ) : (
          <span className="text-[12px] text-[#94A3B8]">—</span>
        ),
    },
  ];

  const activeColumns =
    tab === "contacts"
      ? contactColumns
      : tab === "companies"
        ? companyColumns
        : customerColumns;
  const activeData =
    tab === "contacts" ? contacts : tab === "companies" ? companies : customers;

  return (
    <DashboardShell activeNav="contacts" searchValue={search} onSearchChange={setSearch}>
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title="Contacts & Companies"
          subtitle="A contact is a person; a company can have many contacts, enquiries, and customers."
        />

        <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-4 items-center">
          <Tabs
            variant="dark"
            value={tab}
            onChange={setTab}
            options={[
              { value: "contacts", label: "Contacts", count: contacts.length },
              { value: "companies", label: "Companies", count: companies.length },
              { value: "customers", label: "Customers", count: customers.length },
            ]}
          />
          <SearchField
            value={search}
            onChange={setSearch}
            placeholder="Search contacts, companies, or customers..."
            variant="card"
          />
        </div>

        <section className="crm-card overflow-hidden">
          {loading && activeData.length === 0 ? (
            <Loader label="Loading contacts & companies..." />
          ) : (
            <DataTable
              columns={activeColumns}
              data={activeData}
              rowKey="id"
              showToolbar
              showPagination
            />
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
