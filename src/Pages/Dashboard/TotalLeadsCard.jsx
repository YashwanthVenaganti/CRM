"use client";

import React, { useEffect, useState } from "react";

const DELHI_WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=28.6139&longitude=77.2090&daily=temperature_2m_mean,temperature_2m_max&current=temperature_2m&past_days=2&forecast_days=1&timezone=Asia%2FKolkata";

export default function TotalLeadsCard({
  totalLeads = 0,
  monthlyGrowthPercent = 0,
}) {
  const [delhiTemps, setDelhiTemps] = useState([null, null, null]);

  useEffect(() => {
    let active = true;
    const fetchDelhiWeather = async () => {
      try {
        const res = await fetch(DELHI_WEATHER_URL);
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;

        const means = data?.daily?.temperature_2m_mean || [];
        const maxes = data?.daily?.temperature_2m_max || [];
        const currentTemp = data?.current?.temperature_2m;

        const pick = (idx) => {
          const val = means[idx] ?? maxes[idx];
          return typeof val === "number" ? Math.round(val) : null;
        };

        const todayTemp =
          typeof currentTemp === "number" ? Math.round(currentTemp) : pick(2);

        setDelhiTemps([pick(0), pick(1), todayTemp]);
      } catch {
        // Keep null placeholders if offline
      }
    };

    fetchDelhiWeather();
    return () => {
      active = false;
    };
  }, []);

  const displayTotal = Number(totalLeads || 0).toLocaleString();
  const growth = Number(monthlyGrowthPercent || 0);
  const isPositive = growth >= 0;
  const growthLabel = `${isPositive ? "+" : ""}${growth}%`;
  const fmtTemp = (t) => (typeof t === "number" ? `${t}°C` : "--");

  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-b from-[#011B38] via-[#043D7E] to-[#0858B2] shadow-[0px_4px_35px_0px_#D2D2D240] grid grid-cols-1 sm:grid-cols-[210px_1fr] h-full min-h-[235px]">
      {/* Left Dark Blue Summary Panel */}
      <div className="relative flex flex-col justify-between p-5 text-white overflow-hidden">
        {/* Exact Rhombus / Faceted Glass Geometric Background */}
        <svg
          viewBox="0 0 210 200"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <polygon points="158,0 210,0 210,102 74,102" fill="#FFFFFF" fillOpacity="0.06" />
          <polygon points="210,48 210,102 180,102" fill="#FFFFFF" fillOpacity="0.04" />
          <polygon points="180,102 210,102 210,200 96,200" fill="#FFFFFF" fillOpacity="0.065" />
          <line
            x1="0"
            y1="102"
            x2="210"
            y2="102"
            stroke="#38BDF8"
            strokeOpacity="0.55"
            strokeWidth="1"
            strokeDasharray="2.5 2.5"
          />
        </svg>

        <div className="relative z-10">
          <p className="text-[14.5px] font-normal text-white/90">Total Leads</p>
          <p className="mt-2.5 text-[46px] font-normal leading-none tracking-tight">
            {displayTotal}
          </p>
        </div>

        <div className="relative z-10 mt-6 flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/35 bg-white/10 px-3 py-1 text-[12px] font-normal text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-sm">
            {isPositive ? (
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17 17 7" />
                <path d="M8 7h9v9" />
              </svg>
            ) : (
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 7 17 17" />
                <path d="M17 7v9H8" />
              </svg>
            )}
            {growthLabel}
          </span>
          <span className="text-[13px] font-normal text-white/90">
            This Month
          </span>
        </div>
      </div>

      {/* Right White Rounded Wave Card (Delhi Temperature) */}
      <div className="relative flex flex-col justify-between rounded-xl bg-white px-0 pt-3 pb-2.5 overflow-hidden">
        <div className="relative h-[185px] w-full">
          <span className="absolute left-[4%] top-[44%] z-10 rounded-full bg-[#E3FBE8] px-2.5 py-0.5 text-[10.5px] font-medium text-[#14532D]">
            Day Before
          </span>
          <span className="absolute left-[31%] top-[14%] z-10 rounded-full bg-[#FFE4E6] px-2.5 py-0.5 text-[10.5px] font-medium text-[#9F1239]">
            Yesterday
          </span>
          <span className="absolute right-[8%] top-[2%] z-10 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[10.5px] font-medium text-[#92400E]">
            Today
          </span>

          <svg viewBox="0 0 320 140" preserveAspectRatio="none" className="h-full w-full">
            <defs>
              <linearGradient id="totalLeadsWaveGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#007FFF" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#60A5FA" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#EFF6FF" stopOpacity="0.05" />
              </linearGradient>
            </defs>

            <path
              d="M 0 100 C 16 105, 24 108, 38 106 C 68 102, 92 48, 120 48 C 148 48, 174 108, 198 106 C 224 104, 242 26, 266 26 C 290 26, 304 82, 320 96 L 320 140 L 0 140 Z"
              fill="url(#totalLeadsWaveGrad)"
            />

            <line x1="38" y1="106" x2="38" y2="136" stroke="#FFFFFF" strokeOpacity="0.65" strokeDasharray="3 3" strokeWidth="1.2" />
            <line x1="120" y1="48" x2="120" y2="136" stroke="#FFFFFF" strokeOpacity="0.65" strokeDasharray="3 3" strokeWidth="1.2" />
            <line x1="266" y1="26" x2="266" y2="136" stroke="#FFFFFF" strokeOpacity="0.65" strokeDasharray="3 3" strokeWidth="1.2" />
          </svg>
        </div>

        <div className="relative h-4 text-[10.5px] font-medium text-[#94A3B8]">
          <span className="absolute left-[11.8%] -translate-x-1/2">{fmtTemp(delhiTemps[0])}</span>
          <span className="absolute left-[37.5%] -translate-x-1/2">{fmtTemp(delhiTemps[1])}</span>
          <span className="absolute left-[83.1%] -translate-x-1/2">{fmtTemp(delhiTemps[2])}</span>
        </div>
      </div>
    </div>
  );
}
