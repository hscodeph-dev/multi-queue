import Link from "next/link";
import { features, steps } from "@/lib/site";
import { Faq } from "@/components/Faq";
import { btnGhost, btnPrimary, card, container, muted } from "@/lib/ui";

const waiting = ["B-008", "G-012", "T-016", "T-017"];

function QueueBoard() {
  return (
    <div className="rounded-2xl bg-slate-900 p-6 text-white shadow-xl ring-1 ring-slate-700" role="img" aria-label="Example queue display: T-015 now serving at Counter 2">
      <p className="text-sm text-slate-400">Sample display, ABC Dental Clinic</p>
      <div className="mt-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-300">Now serving</p>
          <p className="board-flash text-7xl font-bold tracking-tight">T-015</p>
        </div>
        <p className="rounded-xl bg-primary px-4 py-2 text-lg font-semibold">Counter 2</p>
      </div>
      <div className="mt-6 border-t border-slate-700 pt-4">
        <p className="text-sm text-slate-400">Next in line</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {waiting.map((w) => <li key={w} className="rounded-lg bg-slate-800 px-3 py-1.5 font-mono text-lg">{w}</li>)}
        </ul>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <section className={`${container} grid items-center gap-10 pb-16 pt-14 sm:pt-20 lg:grid-cols-2`}>
        <div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Queues that run themselves, for every business you serve.</h1>
          <p className={`mt-5 max-w-xl text-lg ${muted}`}>Customers scan a QR code, get a number and watch their turn on their phone. Your staff call, skip and complete tickets from one live screen.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/book-appointment" className={btnPrimary}>Book an appointment</Link>
            <Link href="/how-it-works" className={btnGhost}>See how it works</Link>
          </div>
        </div>
        <QueueBoard />
      </section>

      <section className={`${container} py-12`}>
        <h2 className="text-3xl font-bold tracking-tight">Everything a front desk needs</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <article key={title} className={card}>
              <Icon className="text-primary" aria-hidden />
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className={`mt-2 ${muted}`}>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={`${container} py-12`}>
        <h2 className="text-3xl font-bold tracking-tight">From booking to first customer</h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="border-l-4 border-primary pl-4">
              <p className="text-sm font-medium text-primary">Step {i + 1}</p>
              <h3 className="font-semibold">{s.title}</h3>
              <p className={`mt-1 text-sm ${muted}`}>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${container} max-w-3xl py-12`}>
        <h2 className="mb-6 text-3xl font-bold tracking-tight">Common questions</h2>
        <Faq limit={4} />
        <Link href="/faq" className="mt-4 inline-block font-medium text-primary hover:underline">Read all questions</Link>
      </section>

      <section className={`${container} py-12`}>
        <div className="rounded-2xl bg-primary px-8 py-12 text-white">
          <h2 className="text-3xl font-bold tracking-tight">Ready to retire the paper tickets?</h2>
          <p className="mt-3 max-w-xl text-blue-100">Book a short appointment and we will set up your business.</p>
          <Link href="/book-appointment" className="mt-6 inline-flex rounded-xl bg-white px-5 py-2.5 font-medium text-primary transition hover:bg-blue-50">Book an appointment</Link>
        </div>
      </section>
    </>
  );
}
