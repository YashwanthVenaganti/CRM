import LeadDetail from "@/Pages/AllLeads/LeadDetail";

export default async function LeadDetailPage({ params }) {
  const { id } = await params;
  return <LeadDetail leadId={id} />;
}
