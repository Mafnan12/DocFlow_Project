import Image from "next/image";
import {
  ArrowUpRight,
  BracketsCurly,
  CheckCircle,
  Database,
  GithubLogo,
  LockKeyOpen,
  SlidersHorizontal,
} from "@phosphor-icons/react/dist/ssr";
import { DocumentInspector } from "@/components/DocumentInspector";
import { Pipeline } from "@/components/Pipeline";
import { Reveal } from "@/components/Reveal";
import { ThemeToggle } from "@/components/ThemeToggle";

const buildLog = [
  {
    ticket: "T01",
    title: "Repository foundation",
    detail: "Settings, CI, environment contracts, and a clean Python package boundary.",
    status: "complete",
  },
  {
    ticket: "T02",
    title: "Project specification",
    detail: "Requirements, decisions, data rules, and a handover that keeps the work explainable.",
    status: "complete",
  },
  {
    ticket: "T03",
    title: "LLM client layer",
    detail: "Structured outputs, caching, retries, fallbacks, and multimodal message support.",
    status: "complete",
  },
  {
    ticket: "T04",
    title: "Ground truth conversion",
    detail: "CORD and SROIE records mapped into one evaluation schema with field masks.",
    status: "complete",
  },
  {
    ticket: "T05",
    title: "Synthetic invoices",
    detail: "Four layouts, exact source data, multi-page hard cases, and image degradations.",
    status: "complete",
  },
  {
    ticket: "T06",
    title: "Evaluation splits",
    detail: "Seeded dev, test, and smoke manifests with source boundaries and leakage checks.",
    status: "complete",
  },
  {
    ticket: "T07",
    title: "Normalization",
    detail: "Strict and lenient amount parsing, locale-aware dates, and currency mapping, all unit tested.",
    status: "next",
  },
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#top">Skip to content</a>
      <header className="site-header">
        <a className="brand-lockup" href="#top" aria-label="DocFlow home">
          <span className="brand-mark">D</span>
          <span className="brand-name">DocFlow</span>
          <span className="brand-type">case study</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#pipeline">Method</a>
          <a href="#gate">Anti-gaming gate</a>
          <a href="#inspection">Inspection</a>
          <a href="#build">Build log</a>
        </nav>
        <div className="header-actions">
          <ThemeToggle />
          <a className="header-link" href="https://github.com/Mafnan12/DocFlow_Project" target="_blank" rel="noreferrer">
            Source <ArrowUpRight size={15} weight="bold" />
          </a>
        </div>
      </header>

      <main id="top">
        <section className="hero section-shell">
          <Reveal className="hero-copy">
            <span className="eyebrow">Portfolio engineering case study</span>
            <h1>From pixels to <em>verified records.</em></h1>
            <p className="hero-lede">
              DocFlow turns uncertain invoice extraction into an auditable decision.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#pipeline">
                Explore the method <ArrowUpRight size={17} weight="bold" />
              </a>
              <a className="button button-quiet" href="https://github.com/Mafnan12/DocFlow_Project" target="_blank" rel="noreferrer">
                Open source <GithubLogo size={17} weight="regular" />
              </a>
            </div>
          </Reveal>

          <Reveal className="hero-visual" delay={0.12}>
            <figure className="hero-figure">
              <Image
                src="/document-lab.jpg"
                alt="An anonymized invoice under a document camera on a graphite desk"
                width={1440}
                height={1080}
                priority
              />
              <figcaption>
                The input is visual. The decision needs a chain of evidence.
              </figcaption>
            </figure>
          </Reveal>
        </section>

        <section className="statement-section section-shell" id="idea">
          <Reveal className="statement">
            <p className="statement-mark">“</p>
            <h2>The model reads.<br />The rules decide.</h2>
            <p className="statement-copy">
              A strong demo returns a number. A dependable system can explain where that number came from and when it should not be trusted.
            </p>
          </Reveal>
        </section>

        <section className="section-shell pipeline-section" id="pipeline">
          <Reveal className="section-heading">
            <h2>A document becomes a decision.</h2>
            <p>
              DocFlow separates perception from verification. Select a stage to see the responsibility it owns.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <Pipeline />
          </Reveal>
        </section>

        <section className="section-shell gate-section" id="gate">
          <Reveal className="section-heading">
            <h2>The agent is not allowed to cheat.</h2>
            <p>
              A model told to &ldquo;make the numbers add up&rdquo; can simply change the total. Validation would pass while the data is wrong. DocFlow only accepts a correction if the new value is visible in the zoomed crop.
            </p>
          </Reveal>
          <div className="gate-compare">
            <Reveal className="gate-card is-unsafe" delay={0.06}>
              <span className="mono-label">WITHOUT A GATE</span>
              <h3>Passes the check. Wrong data.</h3>
              <ol className="gate-steps">
                <li><span>Extracted</span><b>subtotal 2622.00 + tax 252.20 = 2874.20</b></li>
                <li><span>Printed total</span><b>2847.20</b></li>
                <li><span>Rule fails</span><b>2874.20 &ne; 2847.20</b></li>
                <li><span>&ldquo;Fix&rdquo;</span><b>change total to 2874.20</b></li>
              </ol>
              <p className="gate-verdict">
                <strong>The sum now matches.</strong> The real total on the page was never 2874.20. The misread tax is still in the ledger.
              </p>
            </Reveal>
            <Reveal className="gate-card is-safe" delay={0.12}>
              <span className="mono-label">WITH THE OCR-SUPPORT GATE</span>
              <h3>Only visible values get through.</h3>
              <ol className="gate-steps">
                <li><span>Crop</span><b>totals region, zoomed and re-read</b></li>
                <li><span>Proposal A</span><b>total &rarr; 2874.20 (not in crop text)</b></li>
                <li><span>Verdict A</span><b>rejected, kept as a suggestion</b></li>
                <li><span>Proposal B</span><b>tax &rarr; 225.20 (found in crop)</b></li>
              </ol>
              <p className="gate-verdict">
                <strong>Accepted: tax 225.20.</strong> Errors drop and the value is physically on the page. If nothing can be supported, the document goes to a human with both values shown.
              </p>
            </Reveal>
          </div>
          <p className="gate-note">Illustrative scenario. Amounts are fixture values, not benchmark results.</p>
        </section>

        <section className="section-shell inspection-section" id="inspection">
          <Reveal className="section-heading">
            <h2>Every value has a trail.</h2>
            <p>
              This illustrative fixture shows the review moment: a field, its provenance, and the rule that decides whether it can pass.
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <DocumentInspector />
          </Reveal>
        </section>

        <section className="section-shell method-section">
          <Reveal className="method-intro">
            <div className="section-heading">
              <h2>Reliability is a design choice.</h2>
              <p>
                The architecture is deliberately split into model work and deterministic code. That boundary is the point.
              </p>
            </div>
            <div className="formula-card">
              <span className="mono-label">VALIDATION RULE</span>
              <code>
                <span>subtotal</span>
                <b>- discount</b>
                <b>+ tax</b>
                <b>+ service_charge</b>
                <strong>= total</strong>
              </code>
              <p>Money is normalized as strings, then checked with Python Decimal arithmetic.</p>
            </div>
          </Reveal>

          <div className="method-grid">
            <Reveal className="method-card method-card-large" delay={0.06}>
              <div className="method-icon"><LockKeyOpen size={23} weight="regular" /></div>
              <h3>Uncertainty stays visible.</h3>
              <p>Disagreement, low-quality prints, and arithmetic violations become review reasons, not hidden model behavior.</p>
              <a href="#inspection" className="text-link">Inspect an example <ArrowUpRight size={15} weight="bold" /></a>
            </Reveal>
            <Reveal className="method-card" delay={0.12}>
              <div className="method-icon"><BracketsCurly size={23} weight="regular" /></div>
              <h3>Structured by design.</h3>
              <p>Models return canonical strings and typed schemas. Application code owns parsing and validation.</p>
            </Reveal>
            <Reveal className="method-card" delay={0.18}>
              <div className="method-icon"><SlidersHorizontal size={23} weight="regular" /></div>
              <h3>Correction is targeted.</h3>
              <p>When a rule fails, the system re-examines the relevant crop instead of asking the model to guess again.</p>
            </Reveal>
          </div>
        </section>

        <section className="section-shell evidence-section">
          <Reveal className="section-heading">
            <h2>Evidence before confidence.</h2>
            <p>
              The benchmark is designed to make impressive claims harder to fake. Results appear here only after the evaluation runs.
            </p>
          </Reveal>
          <div className="evidence-grid">
            <Reveal className="evidence-feature" delay={0.06}>
              <div className="feature-topline">
                <span className="mono-label">BENCHMARK STATUS</span>
                <span className="status-tag">Pending benchmark</span>
              </div>
              <h3>Auto-approval precision is the north star.</h3>
              <p>
                The system is not optimized to accept everything. It is optimized to approve only what the evidence can support, while making the review queue useful.
              </p>
              <a className="text-link" href="https://github.com/Mafnan12/DocFlow_Project/blob/main/docs/RESULTS.md" target="_blank" rel="noreferrer">
                Read the measurement plan <ArrowUpRight size={15} weight="bold" />
              </a>
            </Reveal>
            <Reveal className="evidence-stat stat-dev" delay={0.12}>
              <Database size={22} weight="regular" />
              <strong>180</strong>
              <span>dev records for tuning</span>
            </Reveal>
            <Reveal className="evidence-stat stat-test" delay={0.18}>
              <CheckCircle size={22} weight="regular" />
              <strong>340</strong>
              <span>held-out test records</span>
            </Reveal>
          </div>
        </section>

        <section className="section-shell build-section" id="build">
          <Reveal className="section-heading">
            <h2>Built in explainable steps.</h2>
            <p>
              A public build log makes the project easier to review, reproduce, and defend in an interview.
            </p>
          </Reveal>
          <div className="build-grid">
            {buildLog.map((item, index) => (
              <Reveal
                className={`build-card ${item.status === "next" ? "is-next" : ""}`}
                delay={index * 0.045}
                key={item.ticket}
              >
                <div className="build-card-topline">
                  <span className="ticket-label">{item.ticket}</span>
                  {item.status === "next" ? (
                    <span className="next-label">Up next</span>
                  ) : (
                    <span className="complete-label"><CheckCircle size={14} weight="fill" /> Complete</span>
                  )}
                </div>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="closing-section section-shell">
          <Reveal className="closing-copy">
            <span className="eyebrow">The project in one sentence</span>
            <h2>Read broadly.<br />Verify narrowly.</h2>
            <p>DocFlow is an in-progress portfolio system for making multimodal document AI accountable.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="https://github.com/Mafnan12/DocFlow_Project" target="_blank" rel="noreferrer">
                Visit the repository <ArrowUpRight size={17} weight="bold" />
              </a>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="site-footer section-shell">
        <span>DocFlow / Muhammad Afnan</span>
        <span>Portfolio engineering case study</span>
        <a href="https://github.com/Mafnan12" target="_blank" rel="noreferrer">Mafnan12 <ArrowUpRight size={14} weight="bold" /></a>
      </footer>
    </>
  );
}
