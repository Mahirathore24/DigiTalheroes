"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type DashboardPayload = {
  user: {
    id: string;
    name: string;
    selectedCharityId: string;
    subscription: {
      status: "active" | "inactive" | "lapsed" | "cancelled";
      plan: "monthly" | "yearly";
      renewalDate: string;
      charityPercent: number;
    };
    scores: { date: string; value: number }[];
    totalWinnings: number;
    payoutStatus: "pending" | "paid";
  };
  charity: { id: string; name: string } | null;
  draws: { id: string; monthKey: string; published: boolean }[];
  proofs: { id: string; status: "pending" | "approved" | "rejected" }[];
};

type Charity = {
  id: string;
  name: string;
};

const DEMO_USER_ID = "user-1";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [charities, setCharities] = useState<Charity[]>([]);
  const [date, setDate] = useState("");
  const [score, setScore] = useState<number>(30);
  const [charityId, setCharityId] = useState("");
  const [charityPercent, setCharityPercent] = useState<number>(10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setError("");

    const [dashboardRes, charitiesRes] = await Promise.all([
      fetch(`/api/dashboard/${DEMO_USER_ID}`),
      fetch("/api/charities"),
    ]);

    if (!dashboardRes.ok || !charitiesRes.ok) {
      setError("Could not load dashboard data.");
      return;
    }

    const dashboardJson = (await dashboardRes.json()) as DashboardPayload;
    const charitiesJson = (await charitiesRes.json()) as { charities: Charity[] };

    setData(dashboardJson);
    setCharities(charitiesJson.charities);
    setCharityId(dashboardJson.user.selectedCharityId);
    setCharityPercent(dashboardJson.user.subscription.charityPercent);
  };

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void load();
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  const upcomingDraw = useMemo(
    () => data?.draws.find((d) => !d.published)?.monthKey ?? "Next monthly cycle",
    [data],
  );

  const saveScore = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");

    const res = await fetch(`/api/user/${DEMO_USER_ID}/score`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, value: Number(score) }),
    });

    setBusy(false);
    if (!res.ok) {
      const body = (await res.json()) as { error?: string };
      setError(body.error ?? "Score update failed");
      return;
    }

    setDate("");
    await load();
  };

  const deleteScore = async (targetDate: string) => {
    setBusy(true);
    setError("");

    const res = await fetch(
      `/api/user/${DEMO_USER_ID}/score?date=${encodeURIComponent(targetDate)}`,
      {
        method: "DELETE",
      },
    );

    setBusy(false);
    if (!res.ok) {
      setError("Could not delete score");
      return;
    }

    await load();
  };

  const saveCharity = async () => {
    setBusy(true);
    setError("");

    const res = await fetch(`/api/user/${DEMO_USER_ID}/charity`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ charityId, charityPercent }),
    });

    setBusy(false);
    if (!res.ok) {
      const body = (await res.json()) as { error?: string };
      setError(body.error ?? "Could not update charity");
      return;
    }

    await load();
  };

  if (!data) {
    return <main className="p-8 text-center">Loading dashboard...</main>;
  }

  return (
    <main className="hero-grid min-h-screen px-6 py-8 md:px-12">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <div className="glass-panel p-6">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">Subscriber Panel</p>
          <h1 className="mt-2 text-3xl font-semibold md:text-4xl">Welcome back, {data.user.name}</h1>
          <p className="mt-2 text-[var(--muted)]">
            Subscription: {data.user.subscription.status} ({data.user.subscription.plan}) · Renewal: {" "}
            {data.user.subscription.renewalDate}
          </p>
        </div>

        {error ? <p className="rounded-xl bg-red-100 p-3 text-red-800">{error}</p> : null}

        <div className="grid gap-6 lg:grid-cols-2">
          <article className="glass-panel p-6">
            <h2 className="text-2xl font-semibold">Score Entry</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Stableford only. One score per date. Latest 5 scores retained.
            </p>

            <form className="mt-4 flex flex-col gap-3" onSubmit={saveScore}>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="rounded-xl border border-white/30 bg-white/70 p-3"
              />
              <input
                type="number"
                min={1}
                max={45}
                value={score}
                onChange={(e) => setScore(Number(e.target.value))}
                required
                className="rounded-xl border border-white/30 bg-white/70 p-3"
              />
              <button className="cta-primary" disabled={busy} type="submit">
                Save Score
              </button>
            </form>

            <ul className="mt-5 space-y-2 text-sm">
              {data.user.scores.map((s) => (
                <li
                  className="flex items-center justify-between rounded-xl bg-white/70 px-3 py-2"
                  key={s.date}
                >
                  <span>
                    {s.date} · {s.value}
                  </span>
                  <button
                    className="rounded-lg border border-black/10 px-2 py-1 text-xs"
                    onClick={() => void deleteScore(s.date)}
                    type="button"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          </article>

          <article className="glass-panel p-6">
            <h2 className="text-2xl font-semibold">Charity Selection</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">Minimum contribution is 10%.</p>

            <div className="mt-4 flex flex-col gap-3">
              <select
                className="rounded-xl border border-white/30 bg-white/70 p-3"
                value={charityId}
                onChange={(e) => setCharityId(e.target.value)}
              >
                {charities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={10}
                max={100}
                value={charityPercent}
                onChange={(e) => setCharityPercent(Number(e.target.value))}
                className="rounded-xl border border-white/30 bg-white/70 p-3"
              />
              <button className="cta-secondary" disabled={busy} onClick={() => void saveCharity()}>
                Save Charity Preference
              </button>
            </div>

            <div className="mt-6 rounded-xl bg-white/70 p-4 text-sm">
              <p>
                Selected: <strong>{data.charity?.name ?? "Not selected"}</strong>
              </p>
              <p>Contribution: {data.user.subscription.charityPercent}%</p>
            </div>
          </article>

          <article className="glass-panel p-6">
            <h2 className="text-2xl font-semibold">Participation Summary</h2>
            <ul className="mt-4 space-y-2 text-sm text-[var(--muted)]">
              <li>Draws entered: {data.draws.length}</li>
              <li>Upcoming draw: {upcomingDraw}</li>
              <li>Winner submissions: {data.proofs.length}</li>
            </ul>
          </article>

          <article className="glass-panel p-6">
            <h2 className="text-2xl font-semibold">Winnings</h2>
            <p className="mt-3 text-4xl font-semibold">₹{data.user.totalWinnings.toFixed(2)}</p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Current payout status: {data.user.payoutStatus}
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}