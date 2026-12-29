import React, { Suspense } from "react";
import LeadFormPage from "@/Pages/LeadForm/page";

export default function StandaloneLeadFormRoute() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-[#64748B]">Loading form...</div>}>
      <LeadFormPage />
    </Suspense>
  );
}
