"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { axiosGet, axiosPost } from "@/Axios";
import { showSnackbar } from "@/Components/common/Snackbar";

export default function LeadFormPage({ companyId: propCompanyId }) {
  const searchParams = useSearchParams();
  const companyId = propCompanyId || searchParams.get("companyId") || "";

  const [company, setCompany] = useState(null);
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(Boolean(companyId));
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [customValues, setCustomValues] = useState({});

  useEffect(() => {
    if (!companyId) {
      return;
    }
    let mounted = true;
    const loadForm = async () => {
      try {
        const res = await axiosGet(`/webhooks/form/${companyId}`, {
          _t: Date.now(),
        });
        if (!mounted) return;
        setCompany(res?.data?.company || null);
        setFields(Array.isArray(res?.data?.fields) ? res.data.fields : []);
      } catch (err) {
        showSnackbar(
          err.response?.data?.message || "Unable to load form.",
          "error"
        );
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadForm();
    return () => {
      mounted = false;
    };
  }, [companyId]);

  const handleMultiToggle = (fieldId, option) => {
    setCustomValues((prev) => {
      const current = Array.isArray(prev[fieldId]) ? prev[fieldId] : [];
      const next = current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option];
      return { ...prev, [fieldId]: next };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!companyId) return;
    setSubmitting(true);
    try {
      const res = await axiosPost(`/webhooks/form/${companyId}`, {
        customValues,
      });
      showSnackbar(
        res?.message || "Thank you! Your enquiry has been submitted.",
        "success"
      );
      setSubmitted(true);
      setCustomValues({});
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to submit enquiry.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] font-delight text-[14px] text-[#64748B]">
        Loading form...
      </div>
    );
  }

  if (!companyId || !company) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6 font-delight">
        <div className="max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
          <h1 className="text-[20px] font-semibold text-[#0F172A]">
            Form Unavailable
          </h1>
          <p className="mt-2 text-[13.5px] text-[#64748B]">
            Please open this page using the form URL generated in Settings.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7FB] px-4 py-10 font-delight">
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-[0_8px_30px_rgba(15,23,42,0.06)]">
        <div className="border-b border-[#EEF2F6] pb-5">
          <h1 className="text-[26px] font-medium text-[#0F172A]">
            {company.name} — Lead Enquiry Form
          </h1>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Fill in your details below and our team will reach out to you.
          </p>
        </div>

        {submitted ? (
          <div className="py-10 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#D1FAE5] text-[#059669]">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="m5 12 5 5L20 7" />
              </svg>
            </div>
            <h2 className="text-[20px] font-medium text-[#0F172A]">
              Enquiry Submitted
            </h2>
            <p className="text-[13.5px] text-[#64748B]">
              Thank you for contacting {company.name}.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="rounded-lg bg-[#00213E] px-5 py-2.5 text-[13.5px] text-white hover:opacity-95 cursor-pointer"
            >
              Submit Another Response
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {fields.length === 0 ? (
              <p className="py-6 text-center text-[13.5px] text-[#64748B]">
                No fields configured for this form yet.
              </p>
            ) : (
              fields.map((field) => {
              const options = Array.isArray(field.options) ? field.options : [];
              const val = customValues[field.id];

              if (field.fieldType === "dropdown") {
                return (
                  <div key={field.id}>
                    <label className="mb-1.5 block text-[13px] text-[#0F172A]">
                      {field.label}
                      {field.isRequired ? " *" : ""}
                    </label>
                    <select
                      required={field.isRequired}
                      value={val || ""}
                      onChange={(e) =>
                        setCustomValues((p) => ({ ...p, [field.id]: e.target.value }))
                      }
                      className="h-11 w-full rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 text-[13.5px] text-[#0F172A] focus:border-[#0086FF] focus:outline-none"
                    >
                      <option value="">Select {field.label}</option>
                      {options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              }

              if (field.fieldType === "radio") {
                return (
                  <div key={field.id}>
                    <p className="mb-2 text-[13px] text-[#0F172A]">
                      {field.label}
                      {field.isRequired ? " *" : ""}
                    </p>
                    <div className="flex flex-wrap gap-4">
                      {options.map((opt) => (
                        <label
                          key={opt}
                          className="inline-flex items-center gap-2 text-[13.5px] text-[#334155] cursor-pointer"
                        >
                          <input
                            type="radio"
                            name={`radio-${field.id}`}
                            value={opt}
                            checked={val === opt}
                            onChange={() =>
                              setCustomValues((p) => ({ ...p, [field.id]: opt }))
                            }
                            className="h-4 w-4 accent-[#0086FF]"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              }

              if (
                field.fieldType === "checkbox" ||
                field.fieldType === "multi_select"
              ) {
                return (
                  <div key={field.id}>
                    <p className="mb-2 text-[13px] text-[#0F172A]">
                      {field.label}
                      {field.isRequired ? " *" : ""}
                    </p>
                    {options.length > 0 ? (
                      <div className="flex flex-wrap gap-4">
                        {options.map((opt) => {
                          const checked = Array.isArray(val) && val.includes(opt);
                          return (
                            <label
                              key={opt}
                              className="inline-flex items-center gap-2 text-[13.5px] text-[#334155] cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => handleMultiToggle(field.id, opt)}
                                className="h-4 w-4 rounded accent-[#0086FF]"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    ) : (
                      <label className="inline-flex items-center gap-2 text-[13.5px] text-[#334155] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(val)}
                          onChange={(e) =>
                            setCustomValues((p) => ({
                              ...p,
                              [field.id]: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 rounded accent-[#0086FF]"
                        />
                        <span>Yes</span>
                      </label>
                    )}
                  </div>
                );
              }

              if (field.fieldType === "textarea") {
                return (
                  <div key={field.id}>
                    <label className="mb-1.5 block text-[13px] text-[#0F172A]">
                      {field.label}
                      {field.isRequired ? " *" : ""}
                    </label>
                    <textarea
                      rows={3}
                      required={field.isRequired}
                      value={val || ""}
                      onChange={(e) =>
                        setCustomValues((p) => ({ ...p, [field.id]: e.target.value }))
                      }
                      placeholder={field.placeholder || `Enter ${field.label}`}
                      className="w-full rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] focus:border-[#0086FF] focus:outline-none"
                    />
                  </div>
                );
              }

              const inputType =
                field.fieldType === "number"
                  ? "number"
                  : field.fieldType === "date"
                    ? "date"
                    : field.fieldType === "email"
                      ? "email"
                      : field.fieldType === "phone"
                        ? "tel"
                        : "text";

              return (
                <div key={field.id}>
                  <label className="mb-1.5 block text-[13px] text-[#0F172A]">
                    {field.label}
                    {field.isRequired ? " *" : ""}
                  </label>
                  <input
                    type={inputType}
                    required={field.isRequired}
                    value={val || ""}
                    onChange={(e) =>
                      setCustomValues((p) => ({ ...p, [field.id]: e.target.value }))
                    }
                    placeholder={field.placeholder || `Enter ${field.label}`}
                    className="h-11 w-full rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 text-[13.5px] text-[#0F172A] focus:border-[#0086FF] focus:outline-none"
                  />
                </div>
              );
            })
            )}

            {fields.length > 0 && (
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    background: "linear-gradient(90deg, #0086FF 0%, #001E39 100%)",
                  }}
                  className="h-11 w-full rounded-[8px] text-[14px] font-medium text-white shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? "Submitting..." : "Submit Enquiry"}
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
