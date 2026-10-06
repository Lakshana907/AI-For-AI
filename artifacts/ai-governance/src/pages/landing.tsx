import { Link } from "wouter";
import { ArrowDownRight, ArrowRight, Check, LockKeyhole, ScanEye, ShieldCheck, Sparkles } from "lucide-react";

const capabilities = [
  {
    n: "01",
    icon: ScanEye,
    title: "Sensitive by design",
    body: "Personal identifiers are detected and masked before a prompt reaches the model. Your question stays useful; the details stay yours.",
  },
  {
    n: "02",
    icon: ShieldCheck,
    title: "Rules you can inspect",
    body: "Set the masking policy that fits your organization, review what was protected, and keep a clear record of every decision.",
  },
  {
    n: "03",
    icon: LockKeyhole,
    title: "Answers, not exposure",
    body: "The assistant works with privacy-preserving context, then safely restores the right details in the response for your team.",
  },
];

export function Landing() {
  return (
    <main className="min-h-[100dvh] overflow-hidden bg-[#0b1215] text-[#eaf5f6]">
      <header className="relative z-10 mx-auto flex max-w-[1320px] items-center justify-between px-6 py-6 lg:px-12">
        <Link href="/" className="flex items-center gap-3" data-testid="link-brand-home">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" className="h-10 w-10" />
          <span className="text-sm font-bold tracking-[.12em] text-[#e9f5f6]">AI FOR AI <span className="text-[#48d9e8]">/</span> GOVERNANCE</span>
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-3">
          <Link href="/sign-in" data-testid="link-sign-in" className="rounded-full px-4 py-2 text-sm font-semibold text-[#c0d3d6] transition-colors hover:text-white">Sign in</Link>
          <Link href="/sign-up" data-testid="link-get-started" className="rounded-full border border-[#4ad9e7]/50 bg-[#48d9e8] px-5 py-2.5 text-sm font-bold text-[#062126] transition-colors hover:bg-[#83eaf1]">Get started</Link>
        </nav>
      </header>

      <section className="relative mx-auto grid max-w-[1320px] items-center gap-12 px-6 pb-24 pt-12 lg:min-h-[660px] lg:grid-cols-[1.02fr_.98fr] lg:px-12 lg:pb-32 lg:pt-14">
        <div className="absolute -right-24 top-0 h-[560px] w-[560px] rounded-full border border-[#36c8d6]/[.09] lg:right-[4%]" aria-hidden="true" />
        <div className="absolute -right-4 top-12 h-[400px] w-[400px] rounded-full border border-[#36c8d6]/[.12]" aria-hidden="true" />
        <div className="relative z-[1]">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#3b555a] bg-[#122025] px-3.5 py-2 font-mono text-[11px] uppercase tracking-[.18em] text-[#9eb8bd]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#58e3bc]" /> Privacy layer active
          </div>
          <h1 className="max-w-[740px] text-[clamp(3.1rem,7.3vw,6.8rem)] font-extrabold leading-[.99] tracking-[-.075em] text-[#f2fbfc]">
            Ask freely.<br /><span className="text-[#50dce8]">Expose less.</span>
          </h1>
          <p className="mt-8 max-w-[540px] text-lg leading-8 text-[#afc3c7]">
            A privacy-first governance layer for AI. Sensitive information is masked before the question goes out—and safely restored when the answer comes back.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-5">
            <Link href="/sign-up" data-testid="link-hero-start" className="group inline-flex items-center gap-3 rounded-full bg-[#50dce8] px-6 py-3.5 text-sm font-extrabold text-[#062126] transition-all hover:bg-[#9af1f5]">
              Start a private session <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <a href="#how-it-works" data-testid="link-how-it-works" className="inline-flex items-center gap-2 py-3 text-sm font-semibold text-[#c0d3d6] hover:text-[#59dfeb]">
              See how it works <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
          <div className="mt-12 flex items-center gap-3 text-xs text-[#81999e]">
            <LockKeyhole className="h-4 w-4 text-[#54ddc0]" aria-hidden="true" />
            <span>Built for teams that take trust personally.</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[550px] lg:ml-auto">
          <div className="absolute -inset-8 rounded-[2rem] bg-[#1a7b83]/10 blur-3xl" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-[22px] border border-[#29464c] bg-[#101a1e] shadow-[0_32px_110px_rgba(0,0,0,.36)]">
            <div className="flex items-center justify-between border-b border-[#26383d] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="grid h-7 w-7 place-items-center rounded-lg bg-[#17393d]"><Sparkles className="h-3.5 w-3.5 text-[#54dce8]" aria-hidden="true" /></div>
                <span className="text-xs font-bold tracking-wide text-[#d9e8e9]">PRIVATE CHAT</span>
              </div>
              <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[#8fa9ad]"><span className="h-1.5 w-1.5 rounded-full bg-[#54dcb7]" /> protected</span>
            </div>
            <div className="space-y-5 p-5 sm:p-7">
              <div className="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm border border-[#344a50] bg-[#19272c] p-4 text-[13px] leading-6 text-[#e4eeee]">
                Summarize the contract for <span className="rounded bg-[#663d3d]/50 px-1.5 py-0.5 font-mono text-[#ffad9b]">[PERSON_01]</span> at <span className="rounded bg-[#663d3d]/50 px-1.5 py-0.5 font-mono text-[#ffad9b]">[ORG_01]</span>.
              </div>
              <div className="flex gap-3">
                <div className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#327e80] bg-[#133438]"><ShieldCheck className="h-3.5 w-3.5 text-[#5ce1d2]" aria-hidden="true" /></div>
                <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-[#254349] bg-[#112126] p-4 text-[13px] leading-6 text-[#c3d4d7]">
                  <div className="mb-2 font-mono text-[10px] uppercase tracking-[.12em] text-[#55dcca]">Context sanitized</div>
                  I found three key obligations, a renewal window, and two clauses that need review. The contract parties remain protected in this session.
                </div>
              </div>
              <div className="rounded-xl border border-[#284247] bg-[#0d171a] px-4 py-3">
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[.12em] text-[#94aaad]">
                  <span>Privacy ledger</span><span className="text-[#5ce1bc]">3 fields masked</span>
                </div>
                <div className="mt-3 flex gap-2">
                  {["Person", "Organization", "Email"].map((item) => <span key={item} className="rounded-md border border-[#344c50] bg-[#172629] px-2.5 py-1 text-[10px] text-[#b8cacc]">{item} <Check className="ml-1 inline h-3 w-3 text-[#55dcb8]" aria-hidden="true" /></span>)}
                </div>
              </div>
            </div>
            <div className="border-t border-[#26383d] px-5 py-3 font-mono text-[10px] text-[#7f979b]">PROMPT → MASK → MODEL → RESTORE</div>
          </div>
          <div className="absolute -bottom-5 -left-4 hidden rounded-xl border border-[#2e4c50] bg-[#132126] px-4 py-3 shadow-xl sm:block">
            <div className="font-mono text-[9px] uppercase tracking-[.14em] text-[#8fa8ac]">Data leaving your prompt</div>
            <div className="mt-1 text-sm font-bold text-[#5ce1bc]">Nothing identifiable</div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-y border-[#223439] bg-[#0e171a]">
        <div className="mx-auto grid max-w-[1320px] gap-12 px-6 py-14 lg:grid-cols-[.78fr_1.22fr] lg:px-12 lg:py-20">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[.18em] text-[#57dce7]">A safer way to ask</p>
            <h2 className="mt-4 max-w-sm text-3xl font-bold leading-tight tracking-[-.04em] text-[#edf7f8] sm:text-4xl">Useful intelligence.<br />Without the trade-off.</h2>
          </div>
          <p className="max-w-2xl self-end text-base leading-7 text-[#9eb4b8]">AI should make work clearer, not make sensitive information harder to control. Governance Layer sits between your team and the model, applying the policies you choose at the moment they matter.</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-6 py-20 lg:px-12 lg:py-28">
        <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div><p className="font-mono text-[11px] uppercase tracking-[.18em] text-[#57dce7]">Protection in practice</p><h2 className="mt-4 text-3xl font-bold tracking-[-.04em] text-[#f0f9fa] sm:text-5xl">Control at every step.</h2></div>
          <p className="max-w-sm text-sm leading-6 text-[#91a9ad]">One clear workflow. Your policies. A record you can stand behind.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {capabilities.map(({ n, icon: Icon, title, body }) => (
            <article key={n} className="group rounded-2xl border border-[#293d42] bg-[#101a1e] p-6 transition-colors hover:border-[#41878d] sm:p-7" data-testid={`card-capability-${n}`}>
              <div className="flex items-center justify-between"><span className="font-mono text-xs tracking-widest text-[#6f8b90]">{n}</span><Icon className="h-5 w-5 text-[#55dce6]" aria-hidden="true" /></div>
              <h3 className="mt-9 text-xl font-bold tracking-tight text-[#e9f4f5]">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-[#9bb1b5]">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden border-y border-[#263d42] bg-[#112125]">
        <div className="absolute -right-24 -top-48 h-[500px] w-[500px] rounded-full border border-[#50dce8]/10" aria-hidden="true" />
        <div className="relative mx-auto flex max-w-[1320px] flex-col justify-between gap-8 px-6 py-16 sm:flex-row sm:items-center lg:px-12 lg:py-20">
          <div><p className="font-mono text-[11px] uppercase tracking-[.18em] text-[#59dce7]">Your workspace, governed</p><h2 className="mt-4 max-w-2xl text-3xl font-extrabold leading-tight tracking-[-.05em] text-[#effafa] sm:text-5xl">Bring your questions.<br />Keep your boundaries.</h2></div>
          <Link href="/sign-up" data-testid="link-bottom-sign-up" className="inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-[#50dce8] px-6 py-3.5 text-sm font-extrabold text-[#062126] transition-colors hover:bg-[#93eff4]">Create your workspace <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1320px] flex-col gap-4 px-6 py-8 text-xs text-[#82999d] sm:flex-row sm:items-center sm:justify-between lg:px-12">
        <div className="flex items-center gap-2"><img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" className="h-6 w-6" /><span className="font-semibold tracking-wide text-[#a9bec1]">AI FOR AI — GOVERNANCE LAYER</span></div>
        <span>Privacy should be part of the prompt.</span>
        <Link href="/sign-in" data-testid="link-footer-sign-in" className="font-semibold text-[#59dce7] hover:text-[#a4f3f7]">Sign in to your workspace</Link>
      </footer>
    </main>
  );
}
