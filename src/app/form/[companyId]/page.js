import React, { Suspense } from "react";
import LeadFormPage from "@/Pages/LeadForm/page";

export default async function CompanyLeadFormRoute({ params }) {
  const { companyId } = await params;
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-[#64748B]">Loading form...</div>}>
      <LeadFormPage companyId={companyId} />
    </Suspense>
  );
}
