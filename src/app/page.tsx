import Link from "next/link";

const setupSteps = [
  {
    title: "Repository foundation",
    description:
      "Client and server are separate projects with strict TypeScript and linting in place.",
  },
  {
    title: "Secure architecture",
    description:
      "Better Auth, JWT verification, and server-side validation will own all sensitive operations.",
  },
  {
    title: "CareSync experience",
    description:
      "Specialist discovery, appointments, payments, and AI guidance are planned as focused stages.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f6fbf9] text-slate-900">
      <header className="border-b border-emerald-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-emerald-600 text-lg font-bold text-white">
              +
            </span>
            <div>
              <p className="text-lg font-semibold tracking-tight">CareSync</p>
              <p className="text-xs text-slate-500">Specialist care, simplified</p>
            </div>
          </div>
          <nav aria-label="Primary" className="hidden items-center gap-6 text-sm text-slate-600 md:flex">
            <Link href="#platform" className="hover:text-emerald-700">
              Platform
            </Link>
            <Link href="#workflow" className="hover:text-emerald-700">
              Workflow
            </Link>
            <Link href="#setup" className="hover:text-emerald-700">
              Setup
            </Link>
          </nav>
        </div>
      </header>

      <section id="platform" className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-2 md:items-center">
        <div>
          <p className="mb-4 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-800 uppercase">
            Telehealth foundation
          </p>
          <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-slate-950 md:text-5xl">
            A calmer way to find verified specialist care
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-slate-600">
            CareSync is being built as a role-based healthcare booking platform with secure appointments,
            transparent payments, and AI-assisted guidance. This homepage confirms the frontend runs
            independently while the core features are prepared in later stages.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#workflow"
              className="rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Explore the plan
            </a>
            <a
              href="#setup"
              className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:border-emerald-400"
            >
              View setup status
            </a>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-8 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Implementation status</h2>
          <p className="mt-2 text-sm text-slate-600">
            Stage 2 foundation: repository setup, environment validation, and development tooling.
          </p>
          <ul className="mt-6 space-y-4">
            {setupSteps.map((step) => (
              <li key={step.title} className="rounded-xl bg-[#f6fbf9] p-4">
                <p className="text-sm font-semibold text-slate-900">{step.title}</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">{step.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="workflow" className="border-t border-emerald-100 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Planned care workflow</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {["Find a specialist", "Choose a slot", "Verify payment", "Attend consultation"].map((step, index) => (
              <div key={step} className="rounded-xl border border-slate-200 p-5">
                <p className="text-xs font-semibold text-emerald-700">Step {index + 1}</p>
                <p className="mt-2 font-medium text-slate-900">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="setup" className="bg-emerald-950 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-12 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Client foundation is ready</h2>
            <p className="mt-2 text-sm text-emerald-100">
              Strict TypeScript, ESLint, Tailwind CSS v4, and validated public environment variables.
            </p>
          </div>
          <code className="rounded-lg bg-emerald-900 px-4 py-2 text-sm text-emerald-50">npm run check</code>
        </div>
      </section>
    </main>
  );
}
