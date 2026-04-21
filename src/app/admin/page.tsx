"use client";

import { useEffect, useState } from "react";

type Draw = {
  id: string;
  monthKey: string;
  mode: "random" | "algorithmic";
  published: boolean;
  numbers: number[];
  winners: {
    fiveMatch: string[];
    fourMatch: string[];
    threeMatch: string[];
  };
  prizePools: {
    fiveMatch: number;
    fourMatch: number;
    threeMatch: number;
  };
};

type Proof = {
  id: string;
  userId: string;
  drawId: string;
  imageUrl: string;
  status: "pending" | "approved" | "rejected";
};

type User = {
  id: string;
  name: string;
  email: string;
  subscription: { status: string; plan: string };
};

export default function AdminPage() {
  const [draws, setDraws] = useState<Draw[]>([]);
  const [proofs, setProofs] = useState<Proof[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [mode, setMode] = useState<"random" | "algorithmic">("random");
  const [monthKey, setMonthKey] = useState("2026-04");
  const [publish, setPublish] = useState(false);
  const [jackpot, setJackpot] = useState(0);
  const [error, setError] = useState("");

  const load = async () => {
    setError("");

    const [drawRes, proofRes, userRes] = await Promise.all([
      fetch("/api/admin/draw"),
      fetch("/api/admin/proofs"),
      fetch("/api/dashboard/user-1"),
    ]);

    if (!drawRes.ok || !proofRes.ok || !userRes.ok) {
      setError("Could not load admin data.");
      return;
    }

    const drawJson = (await drawRes.json()) as { draws: Draw[]; jackpotRollover: number };
    const proofJson = (await proofRes.json()) as { proofs: Proof[] };

    const dashboardOne = (await userRes.json()) as {
      user: User;
    };

    setDraws(drawJson.draws);
    setJackpot(drawJson.jackpotRollover);
    setProofs(proofJson.proofs);
    setUsers([dashboardOne.user]);
  };

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void load();
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  const runDraw = async () => {
    setError("");
    const res = await fetch("/api/admin/draw", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ monthKey, mode, publish }),
    });

    if (!res.ok) {
      setError("Draw execution failed.");
      return;
    }

    await load();
  };

  const reviewProof = async (proofId: string, status: "approved" | "rejected") => {
    const res = await fetch("/api/admin/proofs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ proofId, status }),
    });
    if (!res.ok) {
      setError("Could not update proof status.");
      return;
    }
    await load();
  };

  return (
    <main className="hero-grid min-h-screen px-6 py-8 md:px-12">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <div className="glass-panel p-6">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">Administrator</p>
          <h1 className="mt-2 text-3xl font-semibold md:text-4xl">Operations Console</h1>
          <p className="mt-2 text-[var(--muted)]">Current jackpot rollover: ₹{jackpot.toFixed(2)}</p>
        </div>

        {error ? <p className="rounded-xl bg-red-100 p-3 text-red-800">{error}</p> : null}

        <div className="grid gap-6 lg:grid-cols-2">
          <article className="glass-panel p-6">
            <h2 className="text-2xl font-semibold">Draw Management</h2>
            <div className="mt-4 flex flex-col gap-3">
              <input
                className="rounded-xl border border-white/30 bg-white/70 p-3"
                value={monthKey}
                onChange={(e) => setMonthKey(e.target.value)}
                placeholder="YYYY-MM"
              />
              <select
                className="rounded-xl border border-white/30 bg-white/70 p-3"
                value={mode}
                onChange={(e) => setMode(e.target.value as "random" | "algorithmic")}
              >
                <option value="random">Random</option>
                <option value="algorithmic">Algorithmic (frequency-weighted)</option>
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input
                  checked={publish}
                  onChange={(e) => setPublish(e.target.checked)}
                  type="checkbox"
                />
                Publish results immediately
              </label>
              <button className="cta-primary" onClick={() => void runDraw()}>
                Run Simulation / Publish Draw
              </button>
            </div>
          </article>

          <article className="glass-panel p-6">
            <h2 className="text-2xl font-semibold">User Management</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {users.map((u) => (
                <li className="rounded-xl bg-white/70 p-3" key={u.id}>
                  <p className="font-medium">{u.name}</p>
                  <p className="text-[var(--muted)]">{u.email}</p>
                  <p className="text-[var(--muted)]">
                    {u.subscription.status} · {u.subscription.plan}
                  </p>
                </li>
              ))}
            </ul>
          </article>

          <article className="glass-panel p-6 lg:col-span-2">
            <h2 className="text-2xl font-semibold">Draw History</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {draws.map((d) => (
                <div className="rounded-xl bg-white/70 p-4" key={d.id}>
                  <p className="font-medium">
                    {d.monthKey} · {d.mode} · {d.published ? "Published" : "Simulation"}
                  </p>
                  <p className="mt-1 text-sm text-[var(--muted)]">Numbers: {d.numbers.join(", ")}</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Winners (5/4/3): {d.winners.fiveMatch.length}/{d.winners.fourMatch.length}/
                    {d.winners.threeMatch.length}
                  </p>
                </div>
              ))}
              {draws.length === 0 ? <p className="text-sm text-[var(--muted)]">No draw runs yet.</p> : null}
            </div>
          </article>

          <article className="glass-panel p-6 lg:col-span-2">
            <h2 className="text-2xl font-semibold">Winner Verification</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {proofs.map((p) => (
                <div className="rounded-xl bg-white/70 p-4" key={p.id}>
                  <p className="font-medium">Proof #{p.id}</p>
                  <p className="text-sm text-[var(--muted)]">User: {p.userId}</p>
                  <p className="text-sm text-[var(--muted)]">Draw: {p.drawId}</p>
                  <p className="text-sm text-[var(--muted)]">Status: {p.status}</p>
                  <a className="mt-2 inline-block text-sm underline" href={p.imageUrl} target="_blank">
                    View screenshot
                  </a>
                  <div className="mt-3 flex gap-2">
                    <button
                      className="rounded-lg bg-emerald-600 px-3 py-1 text-sm text-white"
                      onClick={() => void reviewProof(p.id, "approved")}
                    >
                      Approve
                    </button>
                    <button
                      className="rounded-lg bg-red-600 px-3 py-1 text-sm text-white"
                      onClick={() => void reviewProof(p.id, "rejected")}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
              {proofs.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">No winner proof submissions yet.</p>
              ) : null}
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}