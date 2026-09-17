"use client";

import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

type Stats = {
  total_events: number;
  total_alerts: number;
  high_severity: number;
  medium_severity: number;
  brute_force: number;
  port_scan: number;
};

export default function DetectionPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [online, setOnline] = useState(true);

  async function fetchStats() {
    try {
      const response = await fetch(`${API_URL}/stats`);

      if (!response.ok) {
        throw new Error("Backend request failed");
      }

      const data = await response.json();

      setStats(data);
      setOnline(true);
    } catch (error) {
      console.error(error);
      setOnline(false);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStats();

    const interval = setInterval(fetchStats, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <main className="min-h-screen bg-[#050505] text-white">

      <div className="flex min-h-screen">

        {/* =========================================
            SIDEBAR
        ========================================= */}

        <aside className="hidden w-64 shrink-0 border-r border-zinc-900 bg-[#080808] md:flex md:flex-col">

          <div className="border-b border-zinc-900 px-6 py-6">

            <h1 className="text-2xl font-bold tracking-tight">
              SENTINEL<span className="text-red-500">X</span>
            </h1>

            <p className="mt-1 text-xs text-zinc-600">
              Security Operations Center
            </p>

          </div>


          <nav className="flex-1 px-3 py-6">

            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-widest text-zinc-700">
              Monitoring
            </p>

            <div className="space-y-1">

              <a
                href="/"
                className="block rounded-lg px-3 py-2.5 text-sm text-zinc-500 transition hover:bg-zinc-900 hover:text-white"
              >
                Overview
              </a>

              <a
                href="/alerts"
                className="block rounded-lg px-3 py-2.5 text-sm text-zinc-500 transition hover:bg-zinc-900 hover:text-white"
              >
                Alerts
              </a>

              <a
                href="/events"
                className="block rounded-lg px-3 py-2.5 text-sm text-zinc-500 transition hover:bg-zinc-900 hover:text-white"
              >
                Events
              </a>

              <a
                href="/detection"
                className="block rounded-lg bg-zinc-900 px-3 py-2.5 text-sm text-white"
              >
                Detection Engine
              </a>

            </div>

          </nav>


          <div className="border-t border-zinc-900 p-4">

            <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-4">

              <div className="flex items-center gap-2">

                <span
                  className={`h-2 w-2 rounded-full ${
                    online
                      ? "bg-green-500"
                      : "bg-red-500"
                  }`}
                />

                <span className="text-xs text-zinc-400">
                  {online
                    ? "System Online"
                    : "Backend Offline"}
                </span>

              </div>

              <p className="mt-2 text-[10px] text-zinc-700">
                API: 127.0.0.1:8000
              </p>

            </div>

          </div>

        </aside>


        {/* =========================================
            MAIN
        ========================================= */}

        <div className="min-w-0 flex-1">


          {/* HEADER */}

          <header className="flex items-center justify-between border-b border-zinc-900 px-6 py-5 lg:px-8">

            <div>

              <p className="text-xs uppercase tracking-widest text-zinc-600">
                Security Operations
              </p>

              <h2 className="mt-1 text-xl font-semibold">
                Detection Engine
              </h2>

            </div>


            <div className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-950 px-3 py-2">

              <span
                className={`h-2 w-2 rounded-full ${
                  online
                    ? "bg-green-500"
                    : "bg-red-500"
                }`}
              />

              <span className="text-xs text-zinc-400">
                {online ? "Engine Active" : "Offline"}
              </span>

            </div>

          </header>


          {/* CONTENT */}

          <div className="mx-auto max-w-6xl px-6 py-8 lg:px-8">


            {/* ENGINE STATUS */}

            <section className="rounded-2xl border border-green-900/30 bg-green-950/5 p-6">

              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

                <div>

                  <p className="text-xs uppercase tracking-widest text-zinc-600">
                    Detection System
                  </p>

                  <h3 className="mt-2 text-2xl font-semibold">
                    Rule-Based Detection Engine
                  </h3>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
                    SentinelX continuously analyzes incoming
                    security events and evaluates them against
                    configured detection rules.
                  </p>

                </div>


                <div className="flex items-center gap-3 rounded-xl border border-green-900/40 bg-green-950/10 px-5 py-4">

                  <span
                    className={`h-3 w-3 rounded-full ${
                      online
                        ? "bg-green-500"
                        : "bg-red-500"
                    }`}
                  />

                  <div>

                    <p className="text-xs font-semibold">
                      {online ? "ACTIVE" : "OFFLINE"}
                    </p>

                    <p className="text-[10px] text-zinc-600">
                      Monitoring events
                    </p>

                  </div>

                </div>

              </div>

            </section>


            {/* DETECTION RULES */}

            <section className="mt-8">

              <div className="mb-5">

                <h3 className="text-lg font-semibold">
                  Detection Rules
                </h3>

                <p className="mt-1 text-xs text-zinc-600">
                  Active security detection logic
                </p>

              </div>


              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">


                {/* BRUTE FORCE */}

                <article className="rounded-2xl border border-red-900/40 bg-zinc-950 p-6">

                  <div className="flex items-start justify-between">

                    <div>

                      <span className="inline-block rounded-md bg-red-500/10 px-2 py-1 text-[10px] font-bold tracking-wider text-red-400">
                        HIGH
                      </span>

                      <h4 className="mt-4 text-xl font-semibold">
                        Brute Force Detection
                      </h4>

                    </div>

                    <span className="rounded-full border border-green-900/40 bg-green-950/10 px-3 py-1 text-[10px] text-green-400">
                      ACTIVE
                    </span>

                  </div>


                  <p className="mt-4 text-sm leading-6 text-zinc-500">
                    Detects repeated failed login attempts
                    originating from the same source IP.
                  </p>


                  <div className="mt-6 space-y-3 border-t border-zinc-900 pt-5">

                    <div className="flex items-center justify-between">

                      <span className="text-xs text-zinc-600">
                        Threshold
                      </span>

                      <span className="text-xs text-zinc-400">
                        5 attempts
                      </span>

                    </div>


                    <div className="flex items-center justify-between">

                      <span className="text-xs text-zinc-600">
                        Time Window
                      </span>

                      <span className="text-xs text-zinc-400">
                        5 minutes
                      </span>

                    </div>


                    <div className="flex items-center justify-between">

                      <span className="text-xs text-zinc-600">
                        Event Type
                      </span>

                      <span className="font-mono text-xs text-zinc-400">
                        LOGIN_FAILURE
                      </span>

                    </div>


                    <div className="flex items-center justify-between">

                      <span className="text-xs text-zinc-600">
                        Current Detections
                      </span>

                      <span className="text-xs font-semibold text-red-400">
                        {loading
                          ? "—"
                          : stats?.brute_force ?? 0}
                      </span>

                    </div>

                  </div>

                </article>


                {/* PORT SCAN */}

                <article className="rounded-2xl border border-yellow-900/30 bg-zinc-950 p-6">

                  <div className="flex items-start justify-between">

                    <div>

                      <span className="inline-block rounded-md bg-yellow-500/10 px-2 py-1 text-[10px] font-bold tracking-wider text-yellow-400">
                        MEDIUM
                      </span>

                      <h4 className="mt-4 text-xl font-semibold">
                        Port Scan Detection
                      </h4>

                    </div>

                    <span className="rounded-full border border-green-900/40 bg-green-950/10 px-3 py-1 text-[10px] text-green-400">
                      ACTIVE
                    </span>

                  </div>


                  <p className="mt-4 text-sm leading-6 text-zinc-500">
                    Detects network reconnaissance by
                    identifying multiple unique destination ports
                    contacted by the same source IP.
                  </p>


                  <div className="mt-6 space-y-3 border-t border-zinc-900 pt-5">

                    <div className="flex items-center justify-between">

                      <span className="text-xs text-zinc-600">
                        Threshold
                      </span>

                      <span className="text-xs text-zinc-400">
                        10 unique ports
                      </span>

                    </div>


                    <div className="flex items-center justify-between">

                      <span className="text-xs text-zinc-600">
                        Time Window
                      </span>

                      <span className="text-xs text-zinc-400">
                        1 minute
                      </span>

                    </div>


                    <div className="flex items-center justify-between">

                      <span className="text-xs text-zinc-600">
                        Event Type
                      </span>

                      <span className="font-mono text-xs text-zinc-400">
                        PORT_CONNECTION
                      </span>

                    </div>


                    <div className="flex items-center justify-between">

                      <span className="text-xs text-zinc-600">
                        Current Detections
                      </span>

                      <span className="text-xs font-semibold text-yellow-400">
                        {loading
                          ? "—"
                          : stats?.port_scan ?? 0}
                      </span>

                    </div>

                  </div>

                </article>

              </div>

            </section>


            {/* ENGINE STATISTICS */}

            <section className="mt-8">

              <div className="mb-5">

                <h3 className="text-lg font-semibold">
                  Engine Statistics
                </h3>

                <p className="mt-1 text-xs text-zinc-600">
                  Current detection engine activity
                </p>

              </div>


              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">


                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">

                  <p className="text-xs uppercase tracking-wider text-zinc-600">
                    Events Analyzed
                  </p>

                  <p className="mt-3 text-3xl font-bold">
                    {loading
                      ? "—"
                      : stats?.total_events ?? 0}
                  </p>

                </div>


                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">

                  <p className="text-xs uppercase tracking-wider text-zinc-600">
                    Alerts Generated
                  </p>

                  <p className="mt-3 text-3xl font-bold">
                    {loading
                      ? "—"
                      : stats?.total_alerts ?? 0}
                  </p>

                </div>


                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">

                  <p className="text-xs uppercase tracking-wider text-zinc-600">
                    Rules Triggered
                  </p>

                  <p className="mt-3 text-3xl font-bold text-red-400">
                    {loading
                      ? "—"
                      : (
                          (stats?.brute_force ?? 0) +
                          (stats?.port_scan ?? 0)
                        )}
                  </p>

                </div>

              </div>

            </section>


            {/* FLOW */}

            <section className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-950 p-6">

              <h3 className="text-lg font-semibold">
                Detection Pipeline
              </h3>

              <p className="mt-1 text-xs text-zinc-600">
                How SentinelX processes security events
              </p>


              <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-5">

                <div className="rounded-xl border border-zinc-800 bg-[#080808] p-4 text-center">

                  <p className="text-xs font-semibold">
                    Event
                  </p>

                  <p className="mt-1 text-[10px] text-zinc-600">
                    Incoming log
                  </p>

                </div>


                <div className="hidden items-center justify-center text-zinc-700 md:flex">
                  →
                </div>


                <div className="rounded-xl border border-zinc-800 bg-[#080808] p-4 text-center">

                  <p className="text-xs font-semibold">
                    Analysis
                  </p>

                  <p className="mt-1 text-[10px] text-zinc-600">
                    Rule evaluation
                  </p>

                </div>


                <div className="hidden items-center justify-center text-zinc-700 md:flex">
                  →
                </div>


                <div className="rounded-xl border border-zinc-800 bg-[#080808] p-4 text-center">

                  <p className="text-xs font-semibold">
                    Alert
                  </p>

                  <p className="mt-1 text-[10px] text-zinc-600">
                    Incident generated
                  </p>

                </div>

              </div>

            </section>


            {/* FOOTER */}

            <footer className="mt-10 border-t border-zinc-900 pt-5 text-center text-[10px] uppercase tracking-widest text-zinc-800">
              SENTINELX • Detection Engine
            </footer>

          </div>

        </div>

      </div>

    </main>
  );
}