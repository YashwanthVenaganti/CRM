"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { axiosGet } from "@/Axios";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import DataTable from "@/Components/common/DataTable";
import { INITIAL_CUSTOMERS } from "@/data/crmData";

export default function Customers() {
  const [search, setSearch] = useState("");
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    let mounted = true;
    const fetchCustomers = async () => {
      try {
        const res = await axiosGet("/customers", { limit: 100 });
        const rows = res?.data?.customers || res?.data?.rows || res?.data;
        if (mounted && Array.isArray(rows) && rows.length > 0) {
          setCustomers(
            rows.map((c) => ({
              id: c.id,
              name: c.contact
                ? `${c.contact.firstName || ""} ${c.contact.lastName || ""}`.trim()
                : c.name,
              company: c.name,
              product: c.purchasedProducts?.[0] || "Enterprise CRM Suite",
              dealValue: Number(c.confirmedDealValue) || 0,
              convertedOn: c.conversionDate
                ? new Date(c.conversionDate).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "",
              executive: c.accountManager
                ? `${c.accountManager.firstName || ""} ${c.accountManager.lastName || ""}`.trim()
                : "Admin",
              originalLead: c.leadId || "LD-1001",
            }))
          );
        }
      } catch {
        // Fallback to initial customers
      }
    };
    fetchCustomers();
    return () => {
      mounted = false;
    };
  }, []);

  const visibleCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.product.toLowerCase().includes(q)
    );
  }, [search, customers]);

  const columns = [
    { key: "name", header: "Customer" },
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
      header: "Original lead",
      render: (row) => (
        <Link
          href={`/all-leads/${row.originalLead}`}
          className="rounded-md bg-[#CBE5FF] px-3 py-1 text-[11.5px] text-[#0F172A] hover:bg-[#00213E] hover:text-white transition-colors"
        >
          {row.originalLead}
        </Link>
      ),
    },
  ];

  return (
    <DashboardShell activeNav="customers" searchValue={search} onSearchChange={setSearch}>
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title="Customers"
          subtitle="Created automatically when a lead is closed won. The original lead history is preserved."
        />

        <section className="crm-card overflow-hidden">
          <DataTable
            columns={columns}
            data={visibleCustomers}
            rowKey="id"
            showToolbar
            showPagination
          />
        </section>
      </div>
    </DashboardShell>
  );
}
