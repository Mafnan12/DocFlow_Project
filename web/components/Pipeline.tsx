"use client";

import {
  ArrowRight,
  ArrowsMerge,
  CheckCircle,
  Crosshair,
  GitBranch,
  Scan,
  ShieldCheck,
  UserFocus,
} from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useState } from "react";

const steps = [
  {
    name: "Ingest",
    detail: "Validate the file, hash it for deduplication, and place it in a traceable job.",
    icon: "scan",
  },
  {
    name: "Extract",
    detail: "Read the document through two independent approaches: OCR with text reasoning and direct vision.",
    icon: "branch",
  },
  {
    name: "Reconcile",
    detail: "Compare the two readings field by field. When they disagree, let arithmetic pick the combination that adds up, and record where every value came from.",
    icon: "merge",
  },
  {
    name: "Validate",
    detail: "Normalize values, then check money with deterministic Decimal rules instead of trusting prose.",
    icon: "shield",
  },
  {
    name: "Correct",
    detail: "If a rule still fails, crop and zoom the suspect region, re-read it, and accept a fix only when the new value is visible in that crop.",
    icon: "target",
  },
  {
    name: "Route",
    detail: "Approve only when critical fields and rules pass. Send uncertain documents to a human queue.",
    icon: "review",
  },
] as const;

function StepIcon({ name }: { name: (typeof steps)[number]["icon"] }) {
  if (name === "scan") return <Scan size={21} weight="regular" />;
  if (name === "branch") return <GitBranch size={21} weight="regular" />;
  if (name === "merge") return <ArrowsMerge size={21} weight="regular" />;
  if (name === "target") return <Crosshair size={21} weight="regular" />;
  if (name === "shield") return <ShieldCheck size={21} weight="regular" />;
  return <UserFocus size={21} weight="regular" />;
}

export function Pipeline() {
  const [active, setActive] = useState(3);
  const selected = steps[active];

  return (
    <div className="pipeline-shell">
      <div className="pipeline-steps" role="tablist" aria-label="DocFlow pipeline">
        {steps.map((step, index) => (
          <div className="pipeline-item" key={step.name}>
            <button
              className={`pipeline-step ${active === index ? "is-active" : ""}`}
              type="button"
              role="tab"
              id={`pipeline-tab-${index}`}
              aria-controls="pipeline-panel"
              aria-selected={active === index}
              onClick={() => setActive(index)}
            >
              <span className="step-icon"><StepIcon name={step.icon} /></span>
              <span>{step.name}</span>
            </button>
            {index < steps.length - 1 ? <ArrowRight className="pipeline-arrow" size={16} /> : null}
          </div>
        ))}
      </div>

      <motion.div
        className="pipeline-detail"
        id="pipeline-panel"
        role="tabpanel"
        aria-labelledby={`pipeline-tab-${active}`}
        key={selected.name}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <div className="detail-label">
          <CheckCircle size={15} weight="fill" />
          <span>What happens here</span>
        </div>
        <strong>{selected.name}</strong>
        <p>{selected.detail}</p>
      </motion.div>
    </div>
  );
}
