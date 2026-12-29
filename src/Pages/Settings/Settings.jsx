"use client";

import React, { useEffect, useState } from "react";
import { axiosDelete, axiosGet, axiosPost, axiosPut } from "@/Axios";
import { readPageCache, writePageCache } from "@/utils/pageCache";
import { showSnackbar } from "@/Components/common/Snackbar";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import DataTable from "@/Components/common/DataTable";
import Dropdown from "@/Components/common/Dropdown";
import SearchField from "@/Components/common/SearchField";
import Loader from "@/Components/common/Loader";
import { TEAM_MEMBERS } from "@/data/crmData";

const INITIAL_STAGE_ITEMS = [
  { name: "New", locked: true },
  { name: "Assigned", locked: true },
  { name: "Contacted", locked: false },
  { name: "Qualified", locked: false },
  { name: "Meeting / Demo", locked: false },
  { name: "Proposal Sent", locked: false },
  { name: "Negotiation", locked: false },
  { name: "Decision Pending", locked: false },
  { name: "On Hold", locked: true },
  { name: "Closed Won", locked: true },
  { name: "Closed Lost", locked: true },
];

const INITIAL_SOURCE_ITEMS = [
  "Website Enquiry",
  "Facebook Ads",
  "Google Ads",
  "Referral",
  "Walk-in Enquiry",
  "WhatsApp",
  "Phone Enquiry",
  "Landing Page",
].map((name) => ({ name, locked: false }));

const INITIAL_LOST_REASON_ITEMS = [
  "Budget Issue",
  "Not Interested",
  "Competitor Selected",
  "No Response",
  "Requirement Cancelled",
  "Pricing Issue",
  "Product Not Suitable",
  "Timeline Issue",
  "Other",
].map((name) => ({ name, locked: false }));

const INITIAL_PRODUCT_ITEMS = [
  "CRM Software",
  "Website Development",
  "Digital Marketing",
  "Mobile App",
  "SEO Package",
  "ERP Implementation",
].map((name) => ({ name, locked: false }));

const INITIAL_CUSTOM_FIELDS = [
  {
    id: "cf-1",
    name: "Property Type",
    type: "Dropdown",
    options: ["Apartment", "Villa", "Plot"],
    required: true,
    order: 3,
    status: "Active",
  },
  {
    id: "cf-2",
    name: "Budget Range",
    type: "Dropdown",
    options: ["< 50 Lakhs", "50-1 Cr", "1-2 Cr", "> 2 Cr"],
    required: true,
    order: 4,
    status: "Active",
  },
  {
    id: "cf-3",
    name: "Preferred Location",
    type: "Multi-select",
    options: ["Hyderabad", "Bengaluru", "Chennai", "Pune"],
    required: false,
    order: 5,
    status: "Active",
  },
];

const AVAILABLE_FIELD_OPTIONS = [
  "Apartment",
  "Villa",
  "Plot",
  "Commercial",
  "Penthouse",
  "Studio",
  "< 50 Lakhs",
  "50-1 Cr",
  "1-2 Cr",
  "> 2 Cr",
  "Hyderabad",
  "Bengaluru",
  "Chennai",
  "Pune",
];

function TagListCard({ title, items, onAdd, onRemove }) {
  const [inputValue, setInputValue] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setInputValue("");
  };

  return (
    <section className="crm-card flex flex-col overflow-hidden">
      <div className="border-b border-[#EEF2F6] px-6 py-4">
        <h2 className="text-[16px] font-semibold text-[#0F172A]">{title}</h2>
      </div>

      <div className="flex-1 px-6 py-5">
        <div className="flex flex-wrap gap-2.5">
          {items.map((item) => (
            <span
              key={item.name}
              className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-1.5 text-[13px] font-normal text-[#0F172A]"
            >
              <span>{item.name}</span>
              {item.locked ? (
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#64748B"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-label="Locked item"
                >
                  <rect x="4" y="11" width="16" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
              ) : (
                <button
                  type="button"
                  onClick={() => onRemove(item.name)}
                  aria-label={`Remove ${item.name}`}
                  className="flex h-4 w-4 items-center justify-center rounded-full text-[#64748B] hover:bg-[#E2E8F0] hover:text-[#0F172A] transition-colors cursor-pointer"
                >
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              )}
            </span>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-wrap sm:flex-nowrap items-center gap-3 border-t border-[#EEF2F6] px-6 py-4"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Add new"
          className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-4 font-delight text-[13px] text-[#0F172A] placeholder-[#94A3B8] focus:border-[#0B63B8] focus:outline-none"
        />
        <Button
          type="submit"
          variant="outline"
          size="md"
          className="shrink-0 bg-white border-[#E2E8F0] text-[#0F172A] hover:bg-[#00213E] hover:text-white"
          icon={
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          }
        >
          Add
        </Button>
      </form>
    </section>
  );
}

const PROFILE_FIELDS = [
  { key: "companyName", label: "Company name*", placeholder: "Ex: WaytoWebs", required: true },
  { key: "industryType", label: "Industry type*", placeholder: "Ex: IT Services", required: true },
  { key: "businessAddress", label: "Business address", placeholder: "Start typing..." },
  { key: "contactNumber", label: "Contact number", placeholder: "Ex: +10000008923" },
  { key: "emailAddress", label: "Email Address", placeholder: "Ex: John122@gmail.com", type: "email" },
  { key: "website", label: "Website link", placeholder: "www.abcd.com" },
  { key: "gstNumber", label: "GST/tax number", placeholder: "Ex: 12225335353" },
  { key: "timeZone", label: "Time zone", placeholder: "Asia/Kolkata" },
  { key: "currency", label: "Currency", placeholder: "Ex: ₹12225335353", isCurrency: true },
  { key: "workingHours", label: "Working days & hours", placeholder: "Mon - Sat, 9:30 AM - 6:30 PM" },
];

const SETTINGS_TABS = [
  { value: "profile", label: "Company Profile" },
  { value: "stages", label: "Pipeline Stages" },
  { value: "sources", label: "Sources, Reasons & Products" },
  { value: "assignment", label: "Assignment Rules" },
  { value: "audit", label: "Backup & Audit Log" },
];

const CURRENCY_OPTIONS = ["INR (₹)", "USD ($)", "EUR (€)", "GBP (£)"];

export default function Settings() {
  const [tab, setTab] = useState("profile");
  const [formActive, setFormActive] = useState(false);
  const [customFieldName, setCustomFieldName] = useState("");
  const [customFieldType, setCustomFieldType] = useState("");
  const [customFieldOptions, setCustomFieldOptions] = useState([]);
  const [selectedOptionInput, setSelectedOptionInput] = useState("");
  const [customFields, setCustomFields] = useState([]);
  const [editingFieldId, setEditingFieldId] = useState(null);
  const [fieldSearch, setFieldSearch] = useState("");
  const [fieldStatusFilter, setFieldStatusFilter] = useState("All Status");
  const [profile, setProfile] = useState({
    companyName: "",
    industryType: "",
    businessAddress: "",
    contactNumber: "",
    emailAddress: "",
    website: "",
    gstNumber: "",
    timeZone: "Asia/Kolkata",
    currency: "INR",
    workingHours: "",
  });
  const [assignmentMode, setAssignmentMode] = useState("manual");
  const [eligibleUsers, setEligibleUsers] = useState([]);
  const [lastAssignedIndex, setLastAssignedIndex] = useState(-1);
  const [companyId, setCompanyId] = useState("");
  const [defaultPipelineId, setDefaultPipelineId] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [stages, setStages] = useState([]);
  const [sources, setSources] = useState([]);
  const [lostReasons, setLostReasons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const cached = readPageCache("settings_bundle");
    if (cached && typeof cached === "object") {
      Promise.resolve().then(() => {
        if (!mounted) return;
        if (cached.companyId) setCompanyId(cached.companyId);
        if (cached.profile) setProfile(cached.profile);
        if (cached.defaultPipelineId) setDefaultPipelineId(cached.defaultPipelineId);
        if (Array.isArray(cached.stages)) setStages(cached.stages);
        if (Array.isArray(cached.sources)) setSources(cached.sources);
        if (Array.isArray(cached.lostReasons)) setLostReasons(cached.lostReasons);
        if (Array.isArray(cached.customFields)) setCustomFields(cached.customFields);
        if (cached.assignmentMode) setAssignmentMode(cached.assignmentMode);
        if (Array.isArray(cached.eligibleUsers)) setEligibleUsers(cached.eligibleUsers);
        if (Number.isInteger(cached.lastAssignedIndex)) {
          setLastAssignedIndex(cached.lastAssignedIndex);
        }
        if (Array.isArray(cached.auditLogs)) setAuditLogs(cached.auditLogs);
        setLoading(false);
      });
    }

    const fetchSettings = async () => {
      try {
        const [companyRes, pipelinesRes, sourcesRes, reasonsRes, fieldsRes, assignmentRes, auditRes] =
          await Promise.all([
            axiosGet("/companies/current").catch(() => null),
            axiosGet("/pipelines").catch(() => null),
            axiosGet("/lead-sources").catch(() => null),
            axiosGet("/lost-reasons").catch(() => null),
            axiosGet("/custom-fields").catch(() => null),
            axiosGet("/assignment-rules").catch(() => null),
            axiosGet("/audit-logs", { limit: 50 }).catch(() => null),
          ]);
        if (!mounted) return;

        const nextCache = {};
        const company = companyRes?.data;
        if (company) {
          setCompanyId(company.id || "");
          nextCache.companyId = company.id || "";
          const nextProfile = {
            companyName: company.name || "",
            industryType: company.industry || "",
            businessAddress: company.address || "",
            contactNumber: company.phone || "",
            emailAddress: company.email || "",
            website: company.website || "",
            gstNumber: company.gstNumber || "",
            timeZone: company.timezone || "Asia/Kolkata",
            currency: company.currency || "INR",
            workingHours: company.workingHours || "",
          };
          setProfile((prev) => ({ ...prev, ...nextProfile }));
          nextCache.profile = nextProfile;
        }
        const pipelineList = pipelinesRes?.data?.pipelines || pipelinesRes?.data || [];
        if (Array.isArray(pipelineList) && pipelineList[0]?.id) {
          const activePipeline = pipelineList[0];
          setDefaultPipelineId(activePipeline.id);
          nextCache.defaultPipelineId = activePipeline.id;
          let stageList = activePipeline.stages || [];
          try {
            const stagesRes = await axiosGet(`/pipeline-management/${activePipeline.id}/stages`);
            const fetched = stagesRes?.data?.stages || stagesRes?.data;
            if (Array.isArray(fetched)) {
              stageList = fetched;
            }
          } catch {
            // Use embedded stages if available
          }
          const mappedStages = stageList.map((s) => ({
            id: s.id,
            name: s.name,
            locked: Boolean(s.isClosed),
          }));
          setStages(mappedStages);
          nextCache.stages = mappedStages;
        }
        const sourceList = sourcesRes?.data?.leadSources || sourcesRes?.data || [];
        if (Array.isArray(sourceList)) {
          const mappedSources = sourceList.map((s) => ({ id: s.id, name: s.name, locked: false }));
          setSources(mappedSources);
          nextCache.sources = mappedSources;
        }
        const reasonList = reasonsRes?.data?.lostReasons || reasonsRes?.data || [];
        if (Array.isArray(reasonList)) {
          const mappedReasons = reasonList.map((r) => ({ id: r.id, name: r.name, locked: false }));
          setLostReasons(mappedReasons);
          nextCache.lostReasons = mappedReasons;
        }
        const fieldList = fieldsRes?.data?.customFields || fieldsRes?.data || [];
        if (Array.isArray(fieldList)) {
          const typeLabelMap = {
            dropdown: "Dropdown",
            multi_select: "Multi-select",
            text: "Text",
            number: "Number",
            date: "Date",
            checkbox: "Checkbox",
            radio: "Radio",
          };
          const mappedFields = fieldList.map((f, idx) => ({
            id: f.id,
            name: f.label || f.name || f.fieldLabel || f.fieldName || "",
            type: typeLabelMap[f.fieldType] || f.fieldType || "Text",
            options: Array.isArray(f.options) ? f.options : [],
            required: Boolean(f.isRequired),
            order: f.displayOrder || idx + 1,
            status: f.isActive ? "Active" : "Inactive",
          }));
          setCustomFields(mappedFields);
          nextCache.customFields = mappedFields;
        }
        const assignmentData = assignmentRes?.data;
        if (assignmentData) {
          const mode = assignmentData.mode || "manual";
          const users = Array.isArray(assignmentData.eligibleUsers)
            ? assignmentData.eligibleUsers
            : [];
          const idx = Number.isInteger(assignmentData.lastAssignedIndex)
            ? assignmentData.lastAssignedIndex
            : -1;
          setAssignmentMode(mode);
          setEligibleUsers(users);
          setLastAssignedIndex(idx);
          nextCache.assignmentMode = mode;
          nextCache.eligibleUsers = users;
          nextCache.lastAssignedIndex = idx;
        }
        const auditList = auditRes?.data?.auditLogs || auditRes?.data;
        if (Array.isArray(auditList)) {
          setAuditLogs(auditList);
          nextCache.auditLogs = auditList;
        }
        writePageCache("settings_bundle", nextCache);
      } catch {
        // Keep empty state until created via API
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchSettings();
    return () => {
      mounted = false;
    };
  }, []);

  const addUniqueItem = (setter) => (name) => {
    setter((prev) =>
      prev.some((i) => i.name.toLowerCase() === name.toLowerCase())
        ? prev
        : [...prev, { name, locked: false }]
    );
  };

  const removeItem = (setter) => (name) => {
    setter((prev) => prev.filter((i) => i.name !== name));
  };

  const handleAddStage = async (name) => {
    if (stages.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
      showSnackbar("Stage already exists.", "warning");
      return;
    }
    try {
      let pipelineId = defaultPipelineId;
      if (!pipelineId) {
        const existingPipes = await axiosGet("/pipelines");
        const existingList =
          existingPipes?.data?.pipelines || existingPipes?.data || [];
        if (Array.isArray(existingList) && existingList[0]?.id) {
          pipelineId = existingList[0].id;
        } else {
          const pipeRes = await axiosPost("/pipelines", {
            name: "Default Sales Pipeline",
            isDefault: true,
          });
          pipelineId = pipeRes?.data?.id;
        }
        if (pipelineId) setDefaultPipelineId(pipelineId);
      }
      const key =
        name
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "_")
          .replace(/^_|_$/g, "") || `stage_${Date.now()}`;
      const res = await axiosPost(`/pipeline-management/${pipelineId}/stages`, {
        name,
        key,
        position: stages.length + 1,
      });
      if (res?.data) {
        setStages((prev) => [
          ...prev,
          { id: res.data.id, name: res.data.name, locked: Boolean(res.data.isClosed) },
        ]);
        showSnackbar("Pipeline stage added.", "success");
      }
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to add pipeline stage.",
        "error"
      );
    }
  };

  const handleRemoveStage = async (name) => {
    const target = stages.find((s) => s.name === name);
    try {
      if (target?.id && defaultPipelineId) {
        await axiosDelete(`/pipeline-management/${defaultPipelineId}/stages/${target.id}`);
      }
      setStages((prev) => prev.filter((s) => s.name !== name));
      showSnackbar("Pipeline stage removed.", "success");
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to remove pipeline stage.",
        "error"
      );
    }
  };

  const handleAddSource = async (name) => {
    if (sources.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
      showSnackbar("Lead source already exists.", "warning");
      return;
    }
    try {
      const res = await axiosPost("/lead-sources", { name, sourceType: "other" });
      if (res?.data) {
        setSources((prev) => [...prev, { id: res.data.id, name: res.data.name, locked: false }]);
        showSnackbar("Lead source added.", "success");
      }
    } catch (err) {
      showSnackbar(err.response?.data?.message || "Failed to add lead source.", "error");
    }
  };

  const handleRemoveSource = async (name) => {
    const target = sources.find((s) => s.name === name);
    try {
      if (target?.id) {
        await axiosDelete(`/lead-sources/${target.id}`);
      }
      setSources((prev) => prev.filter((s) => s.name !== name));
      showSnackbar("Lead source removed.", "success");
    } catch (err) {
      showSnackbar(err.response?.data?.message || "Failed to remove lead source.", "error");
    }
  };

  const handleAddLostReason = async (name) => {
    if (lostReasons.some((r) => r.name.toLowerCase() === name.toLowerCase())) {
      showSnackbar("Lost reason already exists.", "warning");
      return;
    }
    try {
      const res = await axiosPost("/lost-reasons", { name });
      if (res?.data) {
        setLostReasons((prev) => [...prev, { id: res.data.id, name: res.data.name, locked: false }]);
        showSnackbar("Lost reason added.", "success");
      }
    } catch (err) {
      showSnackbar(err.response?.data?.message || "Failed to add lost reason.", "error");
    }
  };

  const handleRemoveLostReason = async (name) => {
    const target = lostReasons.find((r) => r.name === name);
    try {
      if (target?.id) {
        await axiosDelete(`/lost-reasons/${target.id}`);
      }
      setLostReasons((prev) => prev.filter((r) => r.name !== name));
      showSnackbar("Lost reason removed.", "success");
    } catch (err) {
      showSnackbar(err.response?.data?.message || "Failed to remove lost reason.", "error");
    }
  };

  const handleAssignmentModeChange = async (mode, label) => {
    try {
      const res = await axiosPut("/assignment-rules", { mode });
      const data = res?.data;
      setAssignmentMode(data?.mode || mode);
      if (Array.isArray(data?.eligibleUsers)) {
        setEligibleUsers(data.eligibleUsers);
      }
      if (Number.isInteger(data?.lastAssignedIndex)) {
        setLastAssignedIndex(data.lastAssignedIndex);
      }
      showSnackbar(`Assignment rule changed to ${label}.`, "success");
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to update assignment rule.",
        "error"
      );
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await axiosPut("/companies/current", {
        name: profile.companyName,
        industry: profile.industryType || null,
        address: profile.businessAddress || null,
        phone: profile.contactNumber || null,
        email: profile.emailAddress || null,
        website: profile.website || null,
        gstNumber: profile.gstNumber || null,
        timezone: profile.timeZone || "Asia/Kolkata",
        currency: profile.currency || "INR",
        workingHours: profile.workingHours || null,
      });
      if (res?.data) {
        const company = res.data;
        setProfile((prev) => ({
          ...prev,
          companyName: company.name || prev.companyName,
          industryType: company.industry || "",
          businessAddress: company.address || "",
          contactNumber: company.phone || "",
          emailAddress: company.email || "",
          website: company.website || "",
          gstNumber: company.gstNumber || "",
          timeZone: company.timezone || "Asia/Kolkata",
          currency: company.currency || "INR",
          workingHours: company.workingHours || "",
        }));
      }
      showSnackbar("Company settings saved.", "success");
    } catch (err) {
      showSnackbar(err.response?.data?.message || "Failed to save settings.", "error");
    }
  };

  const handleFormToggle = () => {
    setFormActive(true);
  };

  const handleAddCustomOption = (value) => {
    setSelectedOptionInput("");
    if (!value) return;
    setCustomFieldOptions((prev) =>
      prev.includes(value) ? prev : [...prev, value]
    );
  };

  const handleRemoveCustomOption = (opt) => {
    setCustomFieldOptions((prev) => prev.filter((item) => item !== opt));
  };

  const supportsFieldOptions =
    customFieldType === "Dropdown" ||
    customFieldType === "Multi-select" ||
    customFieldType === "Checkbox" ||
    customFieldType === "Radio";

  const FIELD_TYPE_TO_API = {
    Dropdown: "dropdown",
    "Multi-select": "multi_select",
    Text: "text",
    Number: "number",
    Date: "date",
    Checkbox: "checkbox",
    Radio: "radio",
  };

  const handleSaveCustomField = async (e) => {
    e.preventDefault();
    const trimmedName = customFieldName.trim();
    if (!trimmedName) {
      showSnackbar("Field name is required.", "error");
      return;
    }
    const resolvedType = customFieldType || "Text";
    const apiType = FIELD_TYPE_TO_API[resolvedType] || resolvedType.toLowerCase();
    const resolvedOptions = supportsFieldOptions ? customFieldOptions : [];

    try {
      if (editingFieldId) {
        const res = await axiosPut(`/custom-fields/${editingFieldId}`, {
          name: trimmedName,
          label: trimmedName,
          fieldType: apiType,
          options: resolvedOptions,
        });
        const updated = res?.data;
        setCustomFields((prev) =>
          prev.map((f) =>
            f.id === editingFieldId
              ? {
                  ...f,
                  name: updated?.label || trimmedName,
                  type: resolvedType,
                  options: updated?.options || resolvedOptions,
                }
              : f
          )
        );
        setEditingFieldId(null);
        showSnackbar("Custom field updated.", "success");
      } else {
        const fieldKey =
          trimmedName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "_")
            .replace(/^_|_$/g, "") || `field_${Date.now()}`;
        const safeKey = /^[a-z]/.test(fieldKey) ? fieldKey : `f_${fieldKey}`;
        const res = await axiosPost("/custom-fields", {
          entityType: "lead",
          name: trimmedName,
          fieldKey: safeKey,
          label: trimmedName,
          fieldType: apiType,
          options: resolvedOptions,
          isRequired: false,
          displayOrder: customFields.length + 1,
        });
        const created = res?.data;
        setCustomFields((prev) => [
          ...prev,
          {
            id: created?.id || `cf-${Date.now()}`,
            name: created?.label || trimmedName,
            type: resolvedType,
            options: created?.options || resolvedOptions,
            required: Boolean(created?.isRequired),
            order: created?.displayOrder || prev.length + 1,
            status: "Active",
          },
        ]);
        showSnackbar("Custom field added.", "success");
      }
      setCustomFieldName("");
      setCustomFieldType("");
      setCustomFieldOptions([]);
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to save custom field.",
        "error"
      );
    }
  };

  const handleEditCustomField = (field) => {
    setEditingFieldId(field.id);
    setCustomFieldName(field.name);
    const reverseMap = {
      dropdown: "Dropdown",
      multi_select: "Multi-select",
      text: "Text",
      number: "Number",
      date: "Date",
      checkbox: "Checkbox",
      radio: "Radio",
    };
    setCustomFieldType(reverseMap[field.type] || field.type);
    setCustomFieldOptions(field.options || []);
  };

  const handleDeleteCustomField = async (id) => {
    try {
      await axiosDelete(`/custom-fields/${id}`);
      setCustomFields((prev) => prev.filter((f) => f.id !== id));
      if (editingFieldId === id) {
        setEditingFieldId(null);
        setCustomFieldName("");
        setCustomFieldType("");
        setCustomFieldOptions([]);
      }
      showSnackbar("Custom field deleted.", "success");
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to delete custom field.",
        "error"
      );
    }
  };

  const handleToggleFieldStatus = (id) => {
    setCustomFields((prev) =>
      prev.map((f) =>
        f.id === id
          ? { ...f, status: f.status === "Active" ? "Inactive" : "Active" }
          : f
      )
    );
  };

  const handleStartAddField = () => {
    setEditingFieldId(null);
    setCustomFieldName("");
    setCustomFieldType("");
    setCustomFieldOptions(["Apartment", "Villa", "Plot"]);
  };

  const visibleCustomFields = customFields.filter((f) => {
    const matchesStatus =
      fieldStatusFilter === "All Status" || f.status === fieldStatusFilter;
    const q = fieldSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      f.name.toLowerCase().includes(q) ||
      f.type.toLowerCase().includes(q) ||
      f.options.join(", ").toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const customFieldColumns = [
    {
      key: "name",
      header: "Field Name",
      render: (row) => (
        <span className="font-medium text-[#0F172A]">{row.name}</span>
      ),
    },
    {
      key: "type",
      header: "Field Type",
      render: (row) => (
        <span
          className={`inline-flex rounded-full px-3 py-1 text-[11.5px] font-medium ${
            row.type === "Multi-select"
              ? "bg-[#F3E8FF] text-[#7C3AED]"
              : "bg-[#E0E7FF] text-[#4338CA]"
          }`}
        >
          {row.type}
        </span>
      ),
    },
    {
      key: "options",
      header: "Options",
      render: (row) => (
        <span className="text-[13px] text-[#334155]">
          {row.options.length > 0 ? row.options.join(", ") : "—"}
        </span>
      ),
    },
    {
      key: "required",
      header: "Required",
      render: (row) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11.5px] font-medium ${
            row.required
              ? "bg-[#D1FAE5] text-[#059669]"
              : "bg-[#F1F5F9] text-[#475569]"
          }`}
        >
          {row.required ? "Yes" : "No"}
        </span>
      ),
    },
    {
      key: "order",
      header: "Display Order",
      render: (row) => <span className="text-[#0F172A]">{row.order}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <button
          type="button"
          onClick={() => handleToggleFieldStatus(row.id)}
          className={`inline-flex rounded-full px-3 py-0.5 text-[11.5px] font-medium cursor-pointer transition-colors ${
            row.status === "Active"
              ? "bg-[#D1FAE5] text-[#059669] hover:bg-[#A7F3D0]"
              : "bg-[#FEE2E2] text-[#DC2626] hover:bg-[#FECACA]"
          }`}
        >
          {row.status}
        </button>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleEditCustomField(row)}
            aria-label={`Edit ${row.name}`}
            className="text-[#475569] hover:text-[#0B63B8] transition-colors cursor-pointer"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => handleDeleteCustomField(row.id)}
            aria-label={`Delete ${row.name}`}
            className="text-[#DC2626] hover:text-[#991B1B] transition-colors cursor-pointer"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardShell activeNav="settings">
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title="Settings"
          subtitle="Configure the CRM without code changes."
        />

        {/* Dark Blue Horizontal Tab Bar */}
        <section className="rounded-xl bg-gradient-to-r from-[#0255A5] via-[#013972] to-[#011B38] px-3 py-2.5 shadow-[0px_4px_35px_0px_#D2D2D240]">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {SETTINGS_TABS.map((opt) => {
              const active = opt.value === tab && !formActive;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.scrollIntoView({
                      behavior: "smooth",
                      block: "nearest",
                      inline: "center",
                    });
                    setTab(opt.value);
                    setFormActive(false);
                  }}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-[13px] transition-all cursor-pointer ${
                    active
                      ? "bg-white font-medium text-[#0F172A] shadow-sm"
                      : "bg-transparent font-normal text-[#93C5FD]/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00C853]" />
                  )}
                  <span>{opt.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.scrollIntoView({
                  behavior: "smooth",
                  block: "nearest",
                  inline: "center",
                });
                handleFormToggle();
              }}
              style={!formActive ? { backgroundColor: "#004B8E" } : undefined}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-[13px] transition-all cursor-pointer ${
                formActive
                  ? "bg-white font-medium text-[#0F172A] shadow-sm"
                  : "font-normal text-white hover:opacity-95"
              }`}
            >
              {formActive ? (
                <span className="h-1.5 w-1.5 rounded-full bg-[#00C853]" />
              ) : (
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
              )}
              <span>Form</span>
            </button>
          </div>
        </section>

        {loading && !companyId ? (
          <div className="crm-card">
            <Loader label="Loading settings..." />
          </div>
        ) : (
        <>

        {formActive && (
          <form
            onSubmit={handleSaveCustomField}
            className="crm-card p-6 sm:p-8"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[26px] sm:text-[28px] font-normal leading-tight tracking-tight text-[#0F172A]">
                Add Custom Field
              </h2>
              {companyId && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-[12.5px]">
                  <span className="text-[#64748B]">Form URL:</span>
                  <a
                    href={`/form/${companyId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-[#0B63B8] underline"
                  >
                    /form/{companyId}
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      const url = `${window.location.origin}/form/${companyId}`;
                      navigator.clipboard?.writeText(url);
                      showSnackbar("Form URL copied to clipboard.", "success");
                    }}
                    className="rounded-md bg-[#00213E] px-2.5 py-1 text-[11.5px] text-white cursor-pointer"
                  >
                    Copy URL
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Field Name */}
              <div>
                <label
                  htmlFor="custom-field-name"
                  className="mb-2 block text-[12.5px] font-normal text-[#0F172A]"
                >
                  Field Name
                </label>
                <input
                  id="custom-field-name"
                  type="text"
                  value={customFieldName}
                  onChange={(e) => setCustomFieldName(e.target.value)}
                  placeholder="Property type"
                  className="h-11 w-full rounded-[8px] border border-[#EEF2F6] bg-white px-4 text-[13.5px] text-[#0F172A] placeholder-[#BDBDBD] focus:border-[#0B63B8] focus:outline-none transition-colors"
                />
              </div>

              {/* Field Type */}
              <div>
                <label
                  htmlFor="custom-field-type"
                  className="mb-2 block text-[12.5px] font-normal text-[#0F172A]"
                >
                  Field Type
                </label>
                <div className="relative">
                  <select
                    id="custom-field-type"
                    value={customFieldType}
                    onChange={(e) => setCustomFieldType(e.target.value)}
                    className={`h-11 w-full appearance-none rounded-[8px] border border-[#EEF2F6] bg-white pl-4 pr-10 text-[13.5px] focus:border-[#0B63B8] focus:outline-none cursor-pointer transition-colors ${
                      customFieldType ? "text-[#0F172A]" : "text-[#BDBDBD]"
                    }`}
                  >
                    <option value="">Select</option>
                    <option value="Dropdown">Dropdown</option>
                    <option value="Multi-select">Multi-select</option>
                    <option value="Text">Text</option>
                    <option value="Number">Number</option>
                    <option value="Date">Date</option>
                    <option value="Checkbox">Checkbox</option>
                    <option value="Radio">Radio</option>
                  </select>
                  <span
                    style={{
                      background:
                        "linear-gradient(180deg, #001323 0%, #006CC6 100%)",
                    }}
                    className="pointer-events-none absolute right-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-white"
                  >
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </span>
                </div>
              </div>
            </div>

            {/* Field Options (shown for Dropdown, Multi-select, Checkbox & Radio) */}
            {supportsFieldOptions && (
              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="custom-field-options"
                    className="mb-2 block text-[12.5px] font-normal text-[#0F172A]"
                  >
                    Add Option
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="custom-field-options"
                      type="text"
                      value={selectedOptionInput}
                      onChange={(e) => setSelectedOptionInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddCustomOption(selectedOptionInput.trim());
                        }
                      }}
                      placeholder="Type option and click Add"
                      className="h-11 flex-1 rounded-[8px] border border-[#EEF2F6] bg-white px-4 text-[13.5px] text-[#0F172A] placeholder-[#BDBDBD] focus:border-[#0B63B8] focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddCustomOption(selectedOptionInput.trim())}
                      className="h-11 rounded-[8px] bg-[#00213E] px-4 text-[13px] font-medium text-white hover:opacity-95 cursor-pointer"
                    >
                      Add
                    </button>
                  </div>

                  {/* Selected Option Chips */}
                  {customFieldOptions.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap gap-2.5">
                      {customFieldOptions.map((opt) => (
                        <span
                          key={opt}
                          className="inline-flex items-center gap-2 rounded-full bg-[#F5F5F5] px-3.5 py-1.5 text-[12.5px] font-normal text-[#0F172A]"
                        >
                          <span>{opt}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveCustomOption(opt)}
                            aria-label={`Remove ${opt}`}
                            className="flex h-4 w-4 items-center justify-center rounded-full bg-[#00447C] text-white hover:bg-[#00213E] transition-colors cursor-pointer"
                          >
                            <svg
                              width="9"
                              height="9"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                            >
                              <path d="M18 6 6 18M6 6l12 12" />
                            </svg>
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Save Changes */}
            <div className="mt-7">
              <Button
                type="submit"
                variant="primary"
                size="md"
                style={{
                  background:
                    "linear-gradient(90deg, #0057A4 0%, #00213E 100%)",
                }}
              >
                {editingFieldId ? "Update Field" : "Save Changes"}
              </Button>
            </div>
          </form>
        )}

        {formActive && (
          <section className="crm-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Custom Fields List (Lead)
              </h2>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="w-48 sm:w-56">
                  <SearchField
                    value={fieldSearch}
                    onChange={setFieldSearch}
                    placeholder="Search fields..."
                  />
                </div>

                <div className="w-36">
                  <Dropdown
                    variant="compact"
                    value={fieldStatusFilter}
                    onChange={setFieldStatusFilter}
                    options={["All Status", "Active", "Inactive"]}
                  />
                </div>

                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={handleStartAddField}
                  style={{
                    background:
                      "linear-gradient(90deg, #0057A4 0%, #00213E 100%)",
                  }}
                  icon={
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  }
                >
                  Add Field
                </Button>
              </div>
            </div>

            <DataTable
              columns={customFieldColumns}
              data={visibleCustomFields}
              rowKey="id"
              selectable={false}
              showPagination
            />
          </section>
        )}

        {!formActive && tab === "profile" && (
          <form onSubmit={handleSave} className="crm-card overflow-hidden">
            <div className="bg-[#EEF6FF] border-b border-[#E2EEFC] px-6 py-4">
              <h2 className="text-[15px] font-normal text-[#0F172A]">
                Company Profile &amp; Branding
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 px-6 py-5">
              {PROFILE_FIELDS.map((field) => (
                <div key={field.key}>
                  <label className="mb-1.5 block text-[12.5px] font-normal text-[#0F172A]">
                    {field.label}
                  </label>
                  {field.isCurrency ? (
                    <div className="flex h-11 w-full items-center justify-between rounded-[8px] bg-[#F5F5F5] pl-4 pr-2 border border-transparent focus-within:border-[#0B63B8] focus-within:bg-white transition-colors">
                      <input
                        type="text"
                        value={profile[field.key]}
                        onChange={(e) =>
                          setProfile((prev) => ({
                            ...prev,
                            [field.key]: e.target.value,
                          }))
                        }
                        placeholder={field.placeholder}
                        className="w-full bg-transparent text-[13.5px] text-[#0F172A] placeholder-[#CBD5E1] focus:outline-none"
                      />
                      <div className="relative inline-flex shrink-0 items-center">
                        <select
                          aria-label="Currency selector"
                          value={
                            CURRENCY_OPTIONS.includes(profile.currency)
                              ? profile.currency
                              : "INR (₹)"
                          }
                          onChange={(e) =>
                            setProfile((prev) => ({
                              ...prev,
                              currency: e.target.value,
                            }))
                          }
                          className="h-8 appearance-none rounded-lg bg-white pl-3 pr-8 text-[12.5px] font-medium text-[#0F172A] shadow-sm focus:outline-none cursor-pointer"
                        >
                          {CURRENCY_OPTIONS.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <span
                          style={{
                            background:
                              "linear-gradient(180deg, #001323 0%, #006CC6 100%)",
                          }}
                          className="pointer-events-none absolute right-2 flex h-4 w-4 items-center justify-center rounded-full text-white"
                        >
                          <svg
                            width="9"
                            height="9"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="m6 9 6 6 6-6" />
                          </svg>
                        </span>
                      </div>
                    </div>
                  ) : (
                    <input
                      type={field.type || "text"}
                      required={field.required}
                      value={profile[field.key]}
                      placeholder={field.placeholder}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          [field.key]: e.target.value,
                        }))
                      }
                      className="h-11 w-full rounded-[8px] border border-transparent bg-[#F5F5F5] px-4 text-[13.5px] text-[#0F172A] placeholder-[#CBD5E1] focus:border-[#0B63B8] focus:bg-white focus:outline-none transition-colors"
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="px-6 pb-6 pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                style={{
                  background: "linear-gradient(90deg, #0057A4 0%, #00213E 100%)",
                }}
              >
                Save Changes
              </Button>
            </div>
          </form>
        )}

        {!formActive && tab === "stages" && (
          <TagListCard
            title="Pipeline stages"
            items={stages}
            onAdd={handleAddStage}
            onRemove={handleRemoveStage}
          />
        )}

        {!formActive && tab === "sources" && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
            <TagListCard
              title="Lead sources"
              items={sources}
              onAdd={handleAddSource}
              onRemove={handleRemoveSource}
            />
            <TagListCard
              title="Lost reasons"
              items={lostReasons}
              onAdd={handleAddLostReason}
              onRemove={handleRemoveLostReason}
            />
          </section>
        )}

        {!formActive && tab === "assignment" && (() => {
          const eligibleMembers = eligibleUsers.map((u) => ({
            id: u.id,
            name: `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.email,
          }));
          const nextUser =
            eligibleMembers.length > 0
              ? eligibleMembers[(lastAssignedIndex + 1) % eligibleMembers.length]
              : null;
          const options = [
            {
              id: "manual",
              title: "Manual assignment",
              description:
                "New leads wait in the unassigned queue until a manager assigns them.",
            },
            {
              id: "round_robin",
              title: "Round robin",
              description:
                "New leads are distributed one by one across active sales employees.",
            },
          ];

          return (
            <section className="crm-card overflow-hidden">
              <div className="border-b border-[#EEF2F6] px-6 py-4">
                <h2 className="text-[16px] font-semibold text-[#0F172A]">
                  How new leads are assigned
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 px-6 py-5">
                {options.map((opt) => {
                  const isActive = assignmentMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleAssignmentModeChange(opt.id, opt.title)}
                      className={`rounded-xl border p-5 text-left transition-all cursor-pointer ${
                        isActive
                          ? "border-[#4F46E5] bg-[#EEF2FF]/60"
                          : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-[15px] font-semibold text-[#0F172A]">
                          {opt.title}
                        </span>
                        {isActive && (
                          <span className="rounded-full bg-[#E0E7FF] px-2.5 py-0.5 text-[11.5px] font-medium text-[#4338CA]">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-[13px] leading-relaxed text-[#64748B]">
                        {opt.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-[#EEF2F6] px-6 py-4 space-y-1.5">
                <p className="text-[13.5px] font-semibold text-[#0F172A]">
                  Round robin order ({eligibleMembers.length} eligible)
                </p>
                <p className="text-[13px] text-[#64748B]">
                  {eligibleMembers.length > 0
                    ? eligibleMembers.map((m) => m.name).join(" → ")
                    : "No active employees found."}
                </p>
                {nextUser && (
                  <p className="text-[13px] text-[#0F172A]">
                    Next lead goes to{" "}
                    <strong className="font-semibold">
                      {nextUser.name}
                    </strong>
                    .
                  </p>
                )}
              </div>
            </section>
          );
        })()}

        {!formActive && tab === "audit" && (
          <section className="crm-card p-6 space-y-3">
            <h2 className="text-[18px] font-semibold text-[#0F172A]">
              Audit Log
            </h2>
            <div className="space-y-2 text-[13px]">
              {auditLogs.length === 0 ? (
                <p className="text-[#94A3B8] py-4">No audit logs yet.</p>
              ) : (
                auditLogs.map((log) => {
                  const nv = log.newValues || {};
                  const ov = log.oldValues || {};
                  const leadLabel = nv.leadNumber
                    ? `${nv.leadNumber}${nv.leadName ? ` (${nv.leadName})` : ""}`
                    : nv.leadName || log.entityId || "Lead";
                  let text = `${log.action} on ${log.entityType}`;
                  if (log.action === "lead.created") {
                    text = `New lead ${leadLabel} created`;
                  } else if (log.action === "lead.assigned") {
                    text = `Lead ${leadLabel} assigned to ${nv.assignedToName || "employee"}${nv.mode === "round_robin" ? " (Round robin)" : ""}`;
                  } else if (log.action === "lead.stage_changed") {
                    text = `Lead ${leadLabel} stage changed from ${ov.stageName || "None"} to ${nv.stageName || "Updated"}`;
                  } else if (log.action === "auth.registered") {
                    text = `Super Admin ${nv.name || nv.email || ""} registered (${nv.companyName || "Company"})`;
                  } else if (log.action === "auth.login") {
                    text = `User ${nv.name || nv.email || ""} logged in`;
                  } else if (log.action === "auth.logout") {
                    text = `User ${nv.email || log.user?.email || ""} logged out`;
                  }
                  const timeStr = log.occurredAt
                    ? new Date(log.occurredAt).toLocaleString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "";
                  return (
                    <div
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F8FAFC] px-4 py-3"
                    >
                      <span className="text-[#0F172A]">{text}</span>
                      <span className="text-[#94A3B8]">{timeStr}</span>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        )}
        </>
        )}
      </div>
    </DashboardShell>
  );
}
