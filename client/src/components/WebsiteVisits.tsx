import { useEffect, useState } from "react";

export default function WebsiteVisits() {
  const [stats, setStats] = useState<{ today: number; week: number; month: number; allTime: number; callTapsLast30Days?: number | null }>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function refresh() {
      try {
        const response = await fetch("/api/visits", { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error("Could not load visits");
        const data = await response.json();
        if (controller.signal.aborted) return;
        setStats(data);
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }

    void refresh();
    const interval = window.setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  return (
    <section aria-label="Website traffic" className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-4">
      <h2 className="font-bold">Website visits</h2>
      <p className="mt-1 text-xs text-slate-400">Refreshes every 30 seconds · Daily totals reset at midnight Arizona time.</p>
      {failed ? (
        <p className="mt-2 text-sm text-slate-400">Visit totals are temporarily unavailable.</p>
      ) : stats ? (
        <>
          <dl className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div><dt className="text-sm text-slate-400">Today</dt><dd className="text-2xl font-black">{stats.today}</dd></div>
            <div><dt className="text-sm text-slate-400">Last 7 days</dt><dd className="text-2xl font-black">{stats.week}</dd></div>
            <div><dt className="text-sm text-slate-400">Last 30 days</dt><dd className="text-2xl font-black">{stats.month}</dd></div>
            <div><dt className="text-sm text-slate-400">All-time</dt><dd className="text-2xl font-black">{stats.allTime}</dd></div>
          </dl>
          <div className="mt-4 border-t border-slate-800 pt-3">
            <dl>
              <div>
                <dt className="text-sm text-slate-400">Call taps · Last 30 days</dt>
                <dd className={typeof stats.callTapsLast30Days === "number" ? "text-2xl font-black" : "text-sm text-slate-400"}>
                  {stats.callTapsLast30Days ?? "Temporarily unavailable"}
                </dd>
              </div>
            </dl>
            <p className="mt-1 text-xs text-slate-400">Counts taps, not completed calls. Older totals may miss taps from service pages.</p>
          </div>
        </>
      ) : (
        <p className="mt-2 text-sm text-slate-400">Loading visit totals…</p>
      )}
    </section>
  );
}
