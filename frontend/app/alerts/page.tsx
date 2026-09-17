"use client";

import { useEffect, useMemo, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

type Alert = {
  id: number;
  type: string;
  severity: string;
  source_ip: string;
  attempts: number | null;
  ports_scanned: number | null;
  message: string;
  created_at: string;
};

type Filter = "ALL" | "HIGH" | "MEDIUM";

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchAlerts() {
    try {
      setError("");

      const response = await fetch(`${API_URL}/alerts`);

      if (!response.ok) {
        throw new Error("Failed to fetch alerts");
      }

      const data = await response.json();

      setAlerts(data.alerts);
    } catch (err) {
      console.error(err);
      setError("Unable to connect to SentinelX backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAlerts();

    const interval = setInterval(fetchAlerts, 5000);

    return () => clearInterval(interval);
  }, []);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const matchesFilter =
        filter === "ALL" || alert.severity === filter;

      const searchText = search.toLowerCase();

      const matchesSearch =
        alert.type.toLowerCase().includes(searchText) ||
        alert.source_ip.toLowerCase().includes(searchText) ||
        alert.message.toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [alerts, filter, search]);

  const highCount = alerts.filter(
    (alert) => alert.severity === "HIGH"
  ).length;

  const mediumCount = alerts.filter(
    (alert) => alert.severity === "MEDIUM"
  ).length;

  return (
    <main className="min-h-screen bg-[#050505] text-white">

      <div className="flex min-h-screen">

        {/* SIDEBAR */}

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
                className="block rounded-lg bg-zinc-900 px-3 py-2.5 text-sm text-white"
              >
                Alerts
              </a>

              <a
                href="/events"
                className="block rounded-lg px-3 py-2.5 text-sm text-zinc-500 transition hover:bg-zinc-900 hover:text-white"
              >
                Events
              </a>

              <div className="rounded-lg px-3 py-2.5 text-sm text-zinc-500">
                Detection Engine
              </div>

            </div>

          </nav>

          <div className="border-t border-zinc-900 p-4">

            <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-4">

              <div className="flex items-center gap-2">

                <span className="h-2 w-2 rounded-full bg-green-500" />

                <span className="text-xs text-zinc-400">
                  System Online
                </span>

              </div>

              <p className="mt-2 text-[10px] text-zinc-700">
                API: 127.0.0.1:8000
              </p>

            </div>

          </div>

        </aside>


        {/* MAIN */}

        <div className="min-w-0 flex-1">

          {/* HEADER */}

          <header className="border-b border-zinc-900 px-6 py-5 lg:px-8">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-xs uppercase tracking-widest text-zinc-600">
                  Security Operations
                </p>

                <h2 className="mt-1 text-xl font-semibold">
                  Security Alerts
                </h2>

              </div>

              <div className="flex items-center gap-2">

                <span className="h-2 w-2 rounded-full bg-green-500" />

                <span className="text-xs text-zinc-500">
                  Live
                </span>

              </div>

            </div>

          </header>


          {/* CONTENT */}

          <div className="mx-auto max-w-6xl px-6 py-8 lg:px-8">

            {/* ERROR */}

            {error && (

              <div className="mb-6 rounded-xl border border-red-900/50 bg-red-950/20 p-4 text-sm text-red-400">
                {error}
              </div>

            )}


            {/* SUMMARY */}

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">

              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">

                <p className="text-xs uppercase tracking-wider text-zinc-600">
                  Total Alerts
                </p>

                <p className="mt-2 text-3xl font-bold">
                  {alerts.length}
                </p>

              </div>


              <div className="rounded-2xl border border-red-900/40 bg-red-950/10 p-5">

                <p className="text-xs uppercase tracking-wider text-zinc-600">
                  High Severity
                </p>

                <p className="mt-2 text-3xl font-bold text-red-500">
                  {highCount}
                </p>

              </div>


              <div className="rounded-2xl border border-yellow-900/30 bg-yellow-950/5 p-5">

                <p className="text-xs uppercase tracking-wider text-zinc-600">
                  Medium Severity
                </p>

                <p className="mt-2 text-3xl font-bold text-yellow-500">
                  {mediumCount}
                </p>

              </div>

            </section>


            {/* SEARCH + FILTER */}

            <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-950 p-5">

              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                <input
                  type="text"
                  placeholder="Search alert type, source IP..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#080808] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-700 focus:border-zinc-600 lg:max-w-md"
                />


                <div className="flex rounded-xl border border-zinc-800 bg-[#080808] p-1">

                  {(["ALL", "HIGH", "MEDIUM"] as Filter[]).map(
                    (item) => (

                      <button
                        key={item}
                        onClick={() => setFilter(item)}
                        className={`rounded-lg px-4 py-2 text-xs font-medium transition ${
                          filter === item
                            ? "bg-zinc-800 text-white"
                            : "text-zinc-600 hover:text-zinc-300"
                        }`}
                      >
                        {item}
                      </button>

                    )
                  )}

                </div>

              </div>

            </section>


            {/* ALERT LIST */}

            <section className="mt-6">

              <div className="mb-4 flex items-center justify-between">

                <div>

                  <h3 className="text-lg font-semibold">
                    Alert Feed
                  </h3>

                  <p className="mt-1 text-xs text-zinc-600">
                    Live security detections
                  </p>

                </div>

                <span className="text-xs text-zinc-700">
                  {filteredAlerts.length} results
                </span>

              </div>


              {loading ? (

                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8 text-center text-sm text-zinc-600">
                  Loading alerts...
                </div>

              ) : filteredAlerts.length === 0 ? (

                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8 text-center">

                  <p className="text-sm text-zinc-500">
                    No alerts found.
                  </p>

                  <p className="mt-1 text-xs text-zinc-700">
                    Try changing your search or filter.
                  </p>

                </div>

              ) : (

                <div className="space-y-4">

                  {filteredAlerts.map((alert) => (

                    <article
                      key={alert.id}
                      className={`rounded-2xl border bg-zinc-950 p-6 ${
                        alert.severity === "HIGH"
                          ? "border-red-900/40"
                          : "border-yellow-900/30"
                      }`}
                    >

                      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">

                        <div className="min-w-0">

                          <div className="flex flex-wrap items-center gap-3">

                            <span
                              className={`rounded-md px-2 py-1 text-[10px] font-bold tracking-wider ${
                                alert.severity === "HIGH"
                                  ? "bg-red-500/10 text-red-400"
                                  : "bg-yellow-500/10 text-yellow-400"
                              }`}
                            >
                              {alert.severity}
                            </span>

                            <span className="font-semibold">
                              {alert.type}
                            </span>

                          </div>


                          <p className="mt-4 text-sm leading-6 text-zinc-400">
                            {alert.message}
                          </p>


                          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-zinc-600">

                            <span>
                              Source IP:
                              <span className="ml-1 font-mono text-zinc-400">
                                {alert.source_ip}
                              </span>
                            </span>

                            {alert.attempts !== null && (
                              <span>
                                Attempts:
                                <span className="ml-1 text-zinc-400">
                                  {alert.attempts}
                                </span>
                              </span>
                            )}

                            {alert.ports_scanned !== null && (
                              <span>
                                Ports:
                                <span className="ml-1 text-zinc-400">
                                  {alert.ports_scanned}
                                </span>
                              </span>
                            )}

                          </div>

                        </div>


                        <time className="shrink-0 text-xs text-zinc-700">
                          {new Date(
                            alert.created_at
                          ).toLocaleString()}
                        </time>

                      </div>

                    </article>

                  ))}

                </div>

              )}

            </section>


            {/* FOOTER */}

            <footer className="mt-10 border-t border-zinc-900 pt-5 text-center text-[10px] uppercase tracking-widest text-zinc-800">
              SENTINELX • Security Monitoring Platform
            </footer>

          </div>

        </div>

      </div>

    </main>
  );
}