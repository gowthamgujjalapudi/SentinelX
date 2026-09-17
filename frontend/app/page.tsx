"use client";

import { useEffect, useState } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const API_URL = "http://127.0.0.1:8000";
const WS_URL = "ws://127.0.0.1:8000/ws";

type Stats = {
  total_events: number;
  total_alerts: number;
  high_severity: number;
  medium_severity: number;
  brute_force: number;
  port_scan: number;
  event_types: {
    type: string;
    count: number;
  }[];
  alert_types: {
    type: string;
    count: number;
  }[];
  severity_distribution: {
    severity: string;
    count: number;
  }[];
  top_source_ips: {
    source_ip: string;
    count: number;
  }[];
};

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

type Event = {
  id: number;
  timestamp: string;
  event_type: string;
  source_ip: string;
  username: string | null;
  status: string;
  message: string;
  destination_port: number | null;
};

type AIAnalysis = {
  summary: string;
  analysis: string;
  severity: string;
  recommendations: string[];
};

export default function Home() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [events, setEvents] = useState<Event[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");
  const [wsConnected, setWsConnected] = useState(false);

  // AI Analyst
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  // ==========================================
  // FETCH DASHBOARD DATA
  // ==========================================

  async function fetchData() {
    try {
      const [
        statsResponse,
        alertsResponse,
        eventsResponse,
      ] = await Promise.all([
        fetch(`${API_URL}/stats`, {
          cache: "no-store",
        }),

        fetch(`${API_URL}/alerts`, {
          cache: "no-store",
        }),

        fetch(`${API_URL}/events`, {
          cache: "no-store",
        }),
      ]);

      if (!statsResponse.ok) {
        throw new Error("Stats request failed");
      }

      if (!alertsResponse.ok) {
        throw new Error("Alerts request failed");
      }

      if (!eventsResponse.ok) {
        throw new Error("Events request failed");
      }

      const statsData: Stats = await statsResponse.json();
      const alertsData = await alertsResponse.json();
      const eventsData = await eventsResponse.json();

      setStats(statsData);
      setAlerts(alertsData.alerts ?? []);
      setEvents(eventsData.events ?? []);

      setError("");

      setLastUpdated(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    } catch (err) {
      console.error("Dashboard fetch error:", err);

      setError(
        "Unable to connect to SentinelX backend."
      );
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // AI ANALYST
  // ==========================================

  async function analyzeWithAI(alert: Alert) {
    setSelectedAlert(alert);
    setAiAnalysis(null);
    setAiError("");
    setAiLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/ai/analyze`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            type: alert.type,
            severity: alert.severity,
            source_ip: alert.source_ip,
            attempts: alert.attempts,
            ports_scanned: alert.ports_scanned,
            message: alert.message,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          "AI analysis request failed"
        );
      }

      const data = await response.json();

      setAiAnalysis(data.analysis);
    } catch (err) {
      console.error("AI Analyst error:", err);

      setAiError(
        "Unable to generate AI analysis."
      );
    } finally {
      setAiLoading(false);
    }
  }

  // ==========================================
  // WEBSOCKET
  // ==========================================

  useEffect(() => {
    let socket: WebSocket | null = null;

    let reconnectTimer:
      | ReturnType<typeof setTimeout>
      | null = null;

    let stopped = false;

    fetchData();

    const connectWebSocket = () => {
      if (stopped) {
        return;
      }

      console.log(
        "Connecting to SentinelX WebSocket..."
      );

      socket = new WebSocket(WS_URL);

      socket.onopen = () => {
        if (stopped) {
          return;
        }

        console.log(
          "SentinelX WebSocket connected"
        );

        setWsConnected(true);
      };

      socket.onmessage = (message) => {
        if (stopped) {
          return;
        }

        try {
          const data = JSON.parse(
            message.data
          );

          console.log(
            "Real-time security event:",
            data
          );

          fetchData();
        } catch (err) {
          console.warn(
            "Invalid WebSocket message:",
            err
          );
        }
      };

      socket.onerror = () => {
        if (stopped) {
          return;
        }

        setWsConnected(false);
      };

      socket.onclose = () => {
        if (stopped) {
          return;
        }

        console.log(
          "SentinelX WebSocket disconnected"
        );

        setWsConnected(false);

        reconnectTimer = setTimeout(() => {
          connectWebSocket();
        }, 2000);
      };
    };

    connectWebSocket();

    return () => {
      stopped = true;

      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }

      if (socket) {
        socket.close();
      }
    };
  }, []);

  // ==========================================
  // UI
  // ==========================================

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      <div className="flex min-h-screen">

        {/* ======================================
            SIDEBAR
        ====================================== */}

        <aside className="hidden w-64 shrink-0 border-r border-zinc-900 bg-[#080808] md:flex md:flex-col">

          <div className="border-b border-zinc-900 px-6 py-6">

            <h1 className="text-2xl font-bold">
              SENTINEL
              <span className="text-red-500">
                X
              </span>
            </h1>

            <p className="mt-1 text-xs text-zinc-600">
              Security Operations Center
            </p>

          </div>

          <nav className="flex-1 px-3 py-6">

            <p className="mb-3 px-3 text-[10px] uppercase tracking-widest text-zinc-700">
              Monitoring
            </p>

            <div className="space-y-1">

              <div className="rounded-lg bg-zinc-900 px-3 py-2.5 text-sm">
                Overview
              </div>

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
                className="block rounded-lg px-3 py-2.5 text-sm text-zinc-500 transition hover:bg-zinc-900 hover:text-white"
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
                    error
                      ? "bg-red-500"
                      : "bg-green-500"
                  }`}
                />

                <span className="text-xs text-zinc-400">
                  {error
                    ? "Backend Offline"
                    : "System Online"}
                </span>

              </div>

              <p className="mt-2 text-[10px] text-zinc-700">
                API: 127.0.0.1:8000
              </p>

              <p className="mt-1 text-[10px] text-zinc-700">
                WS:{" "}
                {wsConnected
                  ? "Connected"
                  : "Reconnecting"}
              </p>

            </div>

          </div>

        </aside>

        {/* ======================================
            MAIN CONTENT
        ====================================== */}

        <div className="min-w-0 flex-1">

          {/* HEADER */}

          <header className="flex items-center justify-between border-b border-zinc-900 px-6 py-5 lg:px-8">

            <div>

              <p className="text-xs uppercase tracking-widest text-zinc-600">
                Security Operations
              </p>

              <h2 className="mt-1 text-xl font-semibold">
                Overview
              </h2>

            </div>

            <div className="flex items-center gap-4">

              <div className="hidden text-right sm:block">

                <p className="text-[10px] uppercase tracking-wider text-zinc-700">
                  Last updated
                </p>

                <p className="text-xs text-zinc-500">
                  {lastUpdated || "—"}
                </p>

              </div>

              <div className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-950 px-3 py-2">

                <span
                  className={`h-2 w-2 rounded-full ${
                    error
                      ? "bg-red-500"
                      : "bg-green-500"
                  }`}
                />

                <span className="text-xs text-zinc-400">
                  {error
                    ? "Offline"
                    : "Online"}
                </span>

              </div>

            </div>

          </header>

          {/* CONTENT */}

          <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">

            {/* ERROR */}

            {error && (
              <div className="mb-6 rounded-xl border border-red-900/50 bg-red-950/20 p-4 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* ==================================
                STAT CARDS
            ================================== */}

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              {/* TOTAL EVENTS */}

              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">

                <p className="text-xs uppercase tracking-wider text-zinc-600">
                  Total Events
                </p>

                <h3 className="mt-3 text-4xl font-bold">
                  {loading
                    ? "..."
                    : stats?.total_events ?? 0}
                </h3>

                <p className="mt-2 text-xs text-zinc-600">
                  Recorded security events
                </p>

              </div>

              {/* TOTAL ALERTS */}

              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">

                <p className="text-xs uppercase tracking-wider text-zinc-600">
                  Security Alerts
                </p>

                <h3 className="mt-3 text-4xl font-bold">
                  {loading
                    ? "..."
                    : stats?.total_alerts ?? 0}
                </h3>

                <p className="mt-2 text-xs text-zinc-600">
                  Detected incidents
                </p>

              </div>

              {/* HIGH */}

              <div className="rounded-2xl border border-red-900/40 bg-red-950/10 p-6">

                <p className="text-xs uppercase tracking-wider text-zinc-600">
                  High Severity
                </p>

                <h3 className="mt-3 text-4xl font-bold text-red-500">
                  {loading
                    ? "..."
                    : stats?.high_severity ?? 0}
                </h3>

                <p className="mt-2 text-xs text-zinc-600">
                  Requires attention
                </p>

              </div>

              {/* MEDIUM */}

              <div className="rounded-2xl border border-yellow-900/30 bg-yellow-950/5 p-6">

                <p className="text-xs uppercase tracking-wider text-zinc-600">
                  Medium Severity
                </p>

                <h3 className="mt-3 text-4xl font-bold text-yellow-500">
                  {loading
                    ? "..."
                    : stats?.medium_severity ?? 0}
                </h3>

                <p className="mt-2 text-xs text-zinc-600">
                  Monitoring required
                </p>

              </div>

            </section>

            {/* ==================================
                ATTACK TYPE CARDS
            ================================== */}

            <section className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">

              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">

                <div className="flex items-center justify-between">

                  <div>

                    <p className="text-xs uppercase tracking-wider text-zinc-600">
                      Brute Force
                    </p>

                    <p className="mt-1 text-sm text-zinc-500">
                      Authentication attacks
                    </p>

                  </div>

                  <span className="text-2xl font-bold text-red-400">
                    {stats?.brute_force ?? 0}
                  </span>

                </div>

              </div>

              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">

                <div className="flex items-center justify-between">

                  <div>

                    <p className="text-xs uppercase tracking-wider text-zinc-600">
                      Port Scans
                    </p>

                    <p className="mt-1 text-sm text-zinc-500">
                      Network reconnaissance
                    </p>

                  </div>

                  <span className="text-2xl font-bold text-yellow-400">
                    {stats?.port_scan ?? 0}
                  </span>

                </div>

              </div>

            </section>

            {/* ==================================
                ATTACK ANALYTICS
            ================================== */}

            <section className="mt-8">

              <div className="mb-5">

                <h3 className="text-lg font-semibold">
                  Attack Analytics
                </h3>

                <p className="mt-1 text-xs text-zinc-600">
                  Security activity from the detection engine
                </p>

              </div>

              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                {/* DETECTION TYPES */}

                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">

                  <h4 className="mb-5 text-sm font-semibold">
                    Detection Types
                  </h4>

                  <div className="h-64">

                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >

                      <BarChart
                        data={
                          stats?.alert_types ?? []
                        }
                      >

                        <CartesianGrid
                          stroke="#1f1f1f"
                          vertical={false}
                        />

                        <XAxis
                          dataKey="type"
                          tick={{
                            fill: "#71717a",
                            fontSize: 11,
                          }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <YAxis
                          allowDecimals={false}
                          tick={{
                            fill: "#71717a",
                            fontSize: 11,
                          }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <Tooltip
                          contentStyle={{
                            background: "#09090b",
                            border: "1px solid #27272a",
                            borderRadius: "10px",
                            color: "#fff",
                          }}
                        />

                        <Bar
                          dataKey="count"
                          fill="#ef4444"
                          radius={[
                            6,
                            6,
                            0,
                            0,
                          ]}
                        />

                      </BarChart>

                    </ResponsiveContainer>

                  </div>

                </div>

                {/* SEVERITY */}

                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">

                  <h4 className="mb-5 text-sm font-semibold">
                    Severity Distribution
                  </h4>

                  <div className="h-64">

                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >

                      <BarChart
                        data={
                          stats?.severity_distribution ??
                          []
                        }
                      >

                        <CartesianGrid
                          stroke="#1f1f1f"
                          vertical={false}
                        />

                        <XAxis
                          dataKey="severity"
                          tick={{
                            fill: "#71717a",
                            fontSize: 11,
                          }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <YAxis
                          allowDecimals={false}
                          tick={{
                            fill: "#71717a",
                            fontSize: 11,
                          }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <Tooltip
                          contentStyle={{
                            background: "#09090b",
                            border: "1px solid #27272a",
                            borderRadius: "10px",
                            color: "#fff",
                          }}
                        />

                        <Bar
                          dataKey="count"
                          fill="#eab308"
                          radius={[
                            6,
                            6,
                            0,
                            0,
                          ]}
                        />

                      </BarChart>

                    </ResponsiveContainer>

                  </div>

                </div>

              </div>

            </section>

            {/* ==================================
                TOP SOURCE IPS
            ================================== */}

            <section className="mt-5 rounded-2xl border border-zinc-800 bg-zinc-950 p-6">

              <div className="mb-6">

                <h3 className="text-lg font-semibold">
                  Top Source IPs
                </h3>

                <p className="mt-1 text-xs text-zinc-600">
                  Sources generating the most events
                </p>

              </div>

              <div className="space-y-4">

                {stats?.top_source_ips
                  ?.slice(0, 5)
                  .map((item, index) => {

                    const max =
                      stats.top_source_ips[0]
                        ?.count || 1;

                    const percentage =
                      (item.count / max) * 100;

                    return (
                      <div
                        key={item.source_ip}
                        className="space-y-2"
                      >

                        <div className="flex items-center justify-between">

                          <div className="flex items-center gap-3">

                            <span className="text-xs text-zinc-700">
                              {String(
                                index + 1
                              ).padStart(
                                2,
                                "0"
                              )}
                            </span>

                            <span className="font-mono text-sm text-zinc-400">
                              {item.source_ip}
                            </span>

                          </div>

                          <span className="text-xs text-zinc-500">
                            {item.count} events
                          </span>

                        </div>

                        <div className="h-1.5 overflow-hidden rounded-full bg-zinc-900">

                          <div
                            className="h-full rounded-full bg-red-500"
                            style={{
                              width: `${percentage}%`,
                            }}
                          />

                        </div>

                      </div>
                    );
                  })}

              </div>

            </section>

            {/* ==================================
                SECURITY ALERTS
            ================================== */}

            <section className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-950 p-6">

              <div className="mb-6 flex items-end justify-between">

                <div>

                  <h3 className="text-lg font-semibold">
                    Security Alerts
                  </h3>

                  <p className="mt-1 text-xs text-zinc-600">
                    Detected security incidents
                  </p>

                </div>

                <span className="text-xs text-zinc-700">
                  {alerts.length} total
                </span>

              </div>

              {alerts.length === 0 ? (

                <div className="rounded-xl border border-zinc-800 p-6 text-sm text-zinc-600">
                  No security alerts detected.
                </div>

              ) : (

                <div className="space-y-3">

                  {alerts
                    .slice(0, 10)
                    .map((alert) => (

                      <div
                        key={alert.id}
                        className="rounded-xl border border-red-900/40 bg-red-950/10 p-5"
                      >

                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                          <div className="min-w-0">

                            <div className="flex flex-wrap items-center gap-3">

                              <span className="rounded-md bg-red-500/10 px-2 py-1 text-[10px] font-bold tracking-wider text-red-400">
                                {alert.severity}
                              </span>

                              <span className="text-sm font-semibold">
                                {alert.type}
                              </span>

                            </div>

                            <p className="mt-3 text-sm leading-6 text-zinc-400">
                              {alert.message}
                            </p>

                            <p className="mt-2 text-xs text-zinc-700">
                              Source IP:{" "}
                              {alert.source_ip}
                            </p>

                            {/* AI BUTTON */}

                            <button
                              onClick={() =>
                                analyzeWithAI(
                                  alert
                                )
                              }
                              disabled={
                                aiLoading &&
                                selectedAlert?.id ===
                                  alert.id
                              }
                              className="mt-4 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-300 transition hover:border-red-500 hover:bg-red-500/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {aiLoading &&
                              selectedAlert?.id ===
                                alert.id
                                ? "Analyzing..."
                                : "🤖 Analyze with AI"}
                            </button>

                          </div>

                          <div className="text-xs text-zinc-600 sm:text-right">

                            {alert.attempts !==
                              null && (
                              <p>
                                {alert.attempts}{" "}
                                attempts
                              </p>
                            )}

                            {alert.ports_scanned !==
                              null && (
                              <p>
                                {
                                  alert.ports_scanned
                                }{" "}
                                ports
                              </p>
                            )}

                          </div>

                        </div>

                      </div>

                    ))}

                </div>

              )}

            </section>

            {/* ==================================
                AI SECURITY ANALYST
            ================================== */}

            <section className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-950 p-6">

              {/* AI HEADER */}

              <div className="mb-6">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-lg">
                    🤖
                  </div>

                  <div>

                    <h3 className="text-lg font-semibold">
                      AI Security Analyst
                    </h3>

                    <p className="mt-1 text-xs text-zinc-600">
                      Automated security alert analysis
                    </p>

                  </div>

                </div>

              </div>

              {/* NOTHING SELECTED */}

              {!selectedAlert &&
                !aiLoading && (
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-8 text-center">

                    <div className="mb-3 text-3xl">
                      🤖
                    </div>

                    <p className="text-sm text-zinc-500">
                      Select a security alert
                      and click{" "}
                      <span className="text-zinc-300">
                        Analyze with AI
                      </span>
                      .
                    </p>

                  </div>
                )}

              {/* LOADING */}

              {aiLoading && (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-8">

                  <div className="flex items-center gap-3">

                    <div className="h-2 w-2 animate-pulse rounded-full bg-red-500" />

                    <p className="text-sm text-zinc-400">
                      AI Analyst is analyzing
                      the security alert...
                    </p>

                  </div>

                </div>
              )}

              {/* ERROR */}

              {aiError && !aiLoading && (
                <div className="rounded-xl border border-red-900/50 bg-red-950/20 p-5">

                  <p className="text-sm text-red-400">
                    {aiError}
                  </p>

                </div>
              )}

              {/* AI RESULT */}

              {aiAnalysis &&
                selectedAlert &&
                !aiLoading && (

                  <div className="space-y-5">

                    {/* SELECTED ALERT */}

                    <div className="rounded-xl border border-red-900/40 bg-red-950/10 p-5">

                      <div className="flex flex-wrap items-center gap-3">

                        <span className="rounded-md bg-red-500/10 px-2 py-1 text-[10px] font-bold tracking-wider text-red-400">
                          {selectedAlert.severity}
                        </span>

                        <span className="text-sm font-semibold">
                          {selectedAlert.type}
                        </span>

                        <span className="font-mono text-xs text-zinc-600">
                          {selectedAlert.source_ip}
                        </span>

                      </div>

                      <p className="mt-3 text-sm leading-6 text-zinc-400">
                        {selectedAlert.message}
                      </p>

                    </div>

                    {/* SUMMARY */}

                    <div>

                      <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-zinc-600">
                        Threat Summary
                      </p>

                      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">

                        <p className="text-sm leading-6 text-zinc-300">
                          {aiAnalysis.summary}
                        </p>

                      </div>

                    </div>

                    {/* ANALYSIS */}

                    <div>

                      <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-zinc-600">
                        Analysis
                      </p>

                      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">

                        <p className="text-sm leading-6 text-zinc-400">
                          {aiAnalysis.analysis}
                        </p>

                      </div>

                    </div>

                    {/* SEVERITY */}

                    <div>

                      <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-zinc-600">
                        Assessed Severity
                      </p>

                      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">

                        <span className="rounded-md bg-red-500/10 px-3 py-1.5 text-xs font-bold tracking-wider text-red-400">
                          {aiAnalysis.severity}
                        </span>

                      </div>

                    </div>

                    {/* RECOMMENDATIONS */}

                    <div>

                      <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-zinc-600">
                        Recommended Actions
                      </p>

                      <div className="space-y-2">

                        {aiAnalysis.recommendations?.map(
                          (
                            recommendation,
                            index
                          ) => (

                            <div
                              key={index}
                              className="flex gap-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-4"
                            >

                              <span className="shrink-0 text-xs text-red-500">
                                {String(
                                  index + 1
                                ).padStart(
                                  2,
                                  "0"
                                )}
                              </span>

                              <p className="text-sm leading-6 text-zinc-400">
                                {recommendation}
                              </p>

                            </div>

                          )
                        )}

                      </div>

                    </div>

                  </div>
                )}

            </section>

            {/* ==================================
                RECENT EVENTS
            ================================== */}

            <section className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-950 p-6">

              <div className="mb-6">

                <h3 className="text-lg font-semibold">
                  Recent Events
                </h3>

                <p className="mt-1 text-xs text-zinc-600">
                  Latest security activity
                </p>

              </div>

              <div className="overflow-x-auto">

                <table className="w-full min-w-[700px] text-left text-sm">

                  <thead className="border-b border-zinc-800">

                    <tr className="text-xs uppercase tracking-wider text-zinc-600">

                      <th className="pb-4">
                        Event
                      </th>

                      <th className="pb-4">
                        Source IP
                      </th>

                      <th className="pb-4">
                        User
                      </th>

                      <th className="pb-4">
                        Status
                      </th>

                      <th className="pb-4">
                        Port
                      </th>

                    </tr>

                  </thead>

                  <tbody>

                    {events
                      .slice(0, 10)
                      .map((event) => (

                        <tr
                          key={event.id}
                          className="border-b border-zinc-900 last:border-0"
                        >

                          <td className="py-4 font-medium">
                            {event.event_type}
                          </td>

                          <td className="py-4 font-mono text-zinc-500">
                            {event.source_ip}
                          </td>

                          <td className="py-4 text-zinc-500">
                            {event.username ??
                              "—"}
                          </td>

                          <td
                            className={`py-4 ${
                              event.status.toLowerCase() ===
                              "failed"
                                ? "text-red-400"
                                : "text-green-400"
                            }`}
                          >
                            {event.status}
                          </td>

                          <td className="py-4 text-zinc-600">
                            {event.destination_port ??
                              "—"}
                          </td>

                        </tr>

                      ))}

                  </tbody>

                </table>

              </div>

            </section>

            {/* ==================================
                FOOTER
            ================================== */}

            <footer className="mt-10 border-t border-zinc-900 pt-5 text-center text-[10px] uppercase tracking-widest text-zinc-800">
              SENTINELX • Security Monitoring Platform
            </footer>

          </div>

        </div>

      </div>

    </main>
  );
}