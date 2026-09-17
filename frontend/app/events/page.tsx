"use client";

import { useEffect, useMemo, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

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

type Filter = "ALL" | "LOGIN_FAILURE" | "PORT_CONNECTION";

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  async function fetchEvents() {
    try {
      setError("");

      const response = await fetch(`${API_URL}/events`);

      if (!response.ok) {
        throw new Error("Failed to fetch events");
      }

      const data = await response.json();

      setEvents(data.events);

      setLastUpdated(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    } catch (err) {
      console.error(err);
      setError("Unable to connect to SentinelX backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchEvents();

    const interval = setInterval(fetchEvents, 5000);

    return () => clearInterval(interval);
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesFilter =
        filter === "ALL" || event.event_type === filter;

      const searchText = search.toLowerCase();

      const matchesSearch =
        event.event_type.toLowerCase().includes(searchText) ||
        event.source_ip.toLowerCase().includes(searchText) ||
        (event.username ?? "")
          .toLowerCase()
          .includes(searchText) ||
        event.message.toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [events, filter, search]);

  const loginFailures = events.filter(
    (event) => event.event_type === "LOGIN_FAILURE"
  ).length;

  const portConnections = events.filter(
    (event) => event.event_type === "PORT_CONNECTION"
  ).length;

  const failedEvents = events.filter(
    (event) => event.status === "failed"
  ).length;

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
                className="block rounded-lg bg-zinc-900 px-3 py-2.5 text-sm text-white"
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


        {/* =========================================
            MAIN CONTENT
        ========================================= */}

        <div className="min-w-0 flex-1">

          {/* HEADER */}

          <header className="flex items-center justify-between border-b border-zinc-900 px-6 py-5 lg:px-8">

            <div>

              <p className="text-xs uppercase tracking-widest text-zinc-600">
                Security Operations
              </p>

              <h2 className="mt-1 text-xl font-semibold">
                Security Events
              </h2>

            </div>

            <div className="text-right">

              <p className="text-[10px] uppercase tracking-wider text-zinc-700">
                Last updated
              </p>

              <p className="text-xs text-zinc-500">
                {lastUpdated || "—"}
              </p>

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


            {/* SUMMARY CARDS */}

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">

                <p className="text-xs uppercase tracking-wider text-zinc-600">
                  Total Events
                </p>

                <p className="mt-2 text-3xl font-bold">
                  {events.length}
                </p>

              </div>


              <div className="rounded-2xl border border-red-900/30 bg-red-950/5 p-5">

                <p className="text-xs uppercase tracking-wider text-zinc-600">
                  Login Failures
                </p>

                <p className="mt-2 text-3xl font-bold text-red-400">
                  {loginFailures}
                </p>

              </div>


              <div className="rounded-2xl border border-yellow-900/30 bg-yellow-950/5 p-5">

                <p className="text-xs uppercase tracking-wider text-zinc-600">
                  Port Connections
                </p>

                <p className="mt-2 text-3xl font-bold text-yellow-400">
                  {portConnections}
                </p>

              </div>


              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">

                <p className="text-xs uppercase tracking-wider text-zinc-600">
                  Failed Events
                </p>

                <p className="mt-2 text-3xl font-bold text-red-400">
                  {failedEvents}
                </p>

              </div>

            </section>


            {/* SEARCH + FILTER */}

            <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-950 p-5">

              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                <input
                  type="text"
                  placeholder="Search IP, username, event type..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#080808] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-700 focus:border-zinc-600 lg:max-w-md"
                />

                <div className="flex flex-wrap rounded-xl border border-zinc-800 bg-[#080808] p-1">

                  {(
                    [
                      "ALL",
                      "LOGIN_FAILURE",
                      "PORT_CONNECTION",
                    ] as Filter[]
                  ).map((item) => (

                    <button
                      key={item}
                      onClick={() => setFilter(item)}
                      className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                        filter === item
                          ? "bg-zinc-800 text-white"
                          : "text-zinc-600 hover:text-zinc-300"
                      }`}
                    >
                      {item === "ALL"
                        ? "ALL"
                        : item === "LOGIN_FAILURE"
                        ? "LOGIN"
                        : "PORT"}
                    </button>

                  ))}

                </div>

              </div>

            </section>


            {/* EVENT FEED */}

            <section className="mt-6">

              <div className="mb-4 flex items-center justify-between">

                <div>

                  <h3 className="text-lg font-semibold">
                    Event Stream
                  </h3>

                  <p className="mt-1 text-xs text-zinc-600">
                    Incoming security activity
                  </p>

                </div>

                <span className="text-xs text-zinc-700">
                  {filteredEvents.length} results
                </span>

              </div>


              {loading ? (

                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8 text-center text-sm text-zinc-600">
                  Loading events...
                </div>

              ) : filteredEvents.length === 0 ? (

                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8 text-center">

                  <p className="text-sm text-zinc-500">
                    No events found.
                  </p>

                  <p className="mt-1 text-xs text-zinc-700">
                    Try changing your search or filter.
                  </p>

                </div>

              ) : (

                <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">

                  <div className="overflow-x-auto">

                    <table className="w-full min-w-[900px] text-left text-sm">

                      <thead className="border-b border-zinc-800 bg-[#080808]">

                        <tr className="text-[10px] uppercase tracking-wider text-zinc-600">

                          <th className="px-5 py-4">
                            ID
                          </th>

                          <th className="px-5 py-4">
                            Event
                          </th>

                          <th className="px-5 py-4">
                            Source IP
                          </th>

                          <th className="px-5 py-4">
                            User
                          </th>

                          <th className="px-5 py-4">
                            Status
                          </th>

                          <th className="px-5 py-4">
                            Port
                          </th>

                          <th className="px-5 py-4">
                            Time
                          </th>

                        </tr>

                      </thead>


                      <tbody>

                        {filteredEvents.map((event) => (

                          <tr
                            key={event.id}
                            className="border-b border-zinc-900 transition hover:bg-zinc-900/40"
                          >

                            <td className="px-5 py-4 text-xs text-zinc-700">
                              #{event.id}
                            </td>


                            <td className="px-5 py-4">

                              <span
                                className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
                                  event.event_type ===
                                  "LOGIN_FAILURE"
                                    ? "bg-red-500/10 text-red-400"
                                    : "bg-yellow-500/10 text-yellow-400"
                                }`}
                              >
                                {event.event_type}
                              </span>

                            </td>


                            <td className="px-5 py-4 font-mono text-xs text-zinc-400">
                              {event.source_ip}
                            </td>


                            <td className="px-5 py-4 text-zinc-500">
                              {event.username ?? "—"}
                            </td>


                            <td
                              className={`px-5 py-4 text-xs font-medium ${
                                event.status === "failed"
                                  ? "text-red-400"
                                  : "text-green-400"
                              }`}
                            >
                              {event.status}
                            </td>


                            <td className="px-5 py-4 text-zinc-600">
                              {event.destination_port ?? "—"}
                            </td>


                            <td className="px-5 py-4 text-xs text-zinc-600">
                              {new Date(
                                event.timestamp
                              ).toLocaleString()}
                            </td>

                          </tr>

                        ))}

                      </tbody>

                    </table>

                  </div>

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