export default function Home() {
  return (
    <main className="hero-grid min-h-screen px-6 py-8 md:px-12">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-10">
        <header className="glass-panel flex items-center justify-between px-5 py-4">
          <div>
            <p className="text-sm uppercase tracking-[0.18em] text-[var(--muted)]">
              Digital Heroes
            </p>
            <h1 className="text-xl font-semibold md:text-2xl">Fairway to Impact</h1>
          </div>
          <a className="cta-link" href="/dashboard">
            Subscriber Dashboard
          </a>
        </header>

        <div className="grid gap-6 md:grid-cols-[1.35fr_1fr]">
          <article className="glass-panel p-6 md:p-10">
            <p className="mb-4 text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
              Subscription + Scores + Draw + Charity
            </p>
            <h2 className="max-w-xl text-4xl font-semibold leading-tight md:text-6xl">
              Track your game. Win monthly. Fund real causes.
            </h2>
            <p className="mt-6 max-w-xl text-base text-[var(--muted)] md:text-lg">
              A modern golf performance platform with a purpose-first experience.
              Subscribers enter Stableford scores, join monthly prize draws, and
              direct part of every payment to a chosen charity.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <a className="cta-primary" href="/dashboard">
                Start Subscription Flow
              </a>
              <a className="cta-secondary" href="/admin">
                Open Admin Console
              </a>
            </div>
          </article>

          <aside className="glass-panel p-6 md:p-8">
            <h3 className="text-2xl font-semibold">How it works</h3>
            <ul className="mt-5 space-y-3 text-sm text-[var(--muted)] md:text-base">
              <li>1. Choose monthly or yearly plan and activate access.</li>
              <li>2. Maintain your latest 5 Stableford scores with date validation.</li>
              <li>3. Join monthly draw tiers: 5, 4, and 3-number matches.</li>
              <li>4. Support your selected charity with configurable contribution %.</li>
              <li>5. Upload winner proof for admin verification and payout tracking.</li>
            </ul>
          </aside>
        </div>
      </section>
    </main>
  );
}
