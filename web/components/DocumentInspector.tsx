"use client";

import { Check, Eye, Warning, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

type FieldKey = "vendor" | "date" | "subtotal" | "tax" | "total";

const fields: Array<{
  key: FieldKey;
  label: string;
  value: string;
  source: string;
  note: string;
  status: "verified" | "review";
}> = [
  {
    key: "vendor",
    label: "Vendor",
    value: "Northstar Office Supply",
    source: "OCR + vision agree",
    note: "The vendor name appears in the header crop and matches both extraction approaches.",
    status: "verified",
  },
  {
    key: "date",
    label: "Invoice date",
    value: "2026-09-18",
    source: "OCR supported",
    note: "The printed date is normalized to ISO format before it enters the parsed document.",
    status: "verified",
  },
  {
    key: "subtotal",
    label: "Subtotal",
    value: "$2,622.00",
    source: "Vision extraction",
    note: "The line-item sum agrees with the extracted subtotal after Decimal normalization.",
    status: "verified",
  },
  {
    key: "tax",
    label: "Tax",
    value: "$225.20",
    source: "Approaches disagree",
    note: "One approach reads 8.6% while the printed tax line suggests 8.58%. This field is held for review.",
    status: "review",
  },
  {
    key: "total",
    label: "Total",
    value: "$2,847.20",
    source: "Reconciled + validated",
    note: "Subtotal + tax matches the printed total. The previous balance is excluded from this equation.",
    status: "verified",
  },
];

export function DocumentInspector() {
  const [selectedKey, setSelectedKey] = useState<FieldKey>("total");
  const selected = fields.find((field) => field.key === selectedKey) ?? fields[0];

  return (
    <div className="inspector-shell">
      <div className="document-preview" aria-label="Illustrative invoice fixture">
        <div className="document-topline">
          <span>NORTHSTAR</span>
          <span>INVOICE 004218</span>
        </div>
        <div className="document-heading">
          <div className="doc-brand-mark">N</div>
          <div>
            <strong>Office supply invoice</strong>
            <span>Illustrative document fixture</span>
          </div>
        </div>
        <div className="document-lines">
          <span /><span /><span className="wide" />
        </div>
        <div className="document-table">
          <div className="table-head"><span>DESCRIPTION</span><span>AMOUNT</span></div>
          <div><span>Archive folders, pack of 25</span><b>$840.00</b></div>
          <div><span>Desk organizers, graphite</span><b>$1,260.00</b></div>
          <div><span>Shipping and handling</span><b>$522.00</b></div>
        </div>
        <div className="document-totals">
          <div><span>Subtotal</span><b>$2,622.00</b></div>
          <div><span>Tax</span><b>$225.20</b></div>
          <div className="document-total"><span>Total</span><b>$2,847.20</b></div>
        </div>
        <span className="previous-balance">Previous balance: $1,240.00</span>
      </div>

      <div className="field-panel">
        <div className="panel-heading">
          <div>
            <span className="mono-label">FIELD INSPECTION</span>
            <h3>Every value has a trail.</h3>
          </div>
          <span className="review-status"><span className="status-dot" /> Review suggested</span>
        </div>

        <div className="field-list" role="list">
          {fields.map((field) => (
            <button
              className={`field-row ${selectedKey === field.key ? "is-selected" : ""}`}
              type="button"
              key={field.key}
              onClick={() => setSelectedKey(field.key)}
              role="listitem"
            >
              <span className="field-name">
                {field.status === "verified" ? <Check size={15} weight="bold" /> : <Warning size={15} weight="fill" />}
                {field.label}
              </span>
              <span className="field-value">{field.value}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            className={`field-detail ${selected.status === "review" ? "is-review" : ""}`}
            key={selected.key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24 }}
          >
            <div className="field-detail-topline">
              <span className="detail-icon">{selected.status === "review" ? <Warning size={16} weight="fill" /> : <Eye size={16} weight="regular" />}</span>
              <strong>{selected.source}</strong>
              {selected.status === "review" ? <X size={15} weight="bold" /> : <Check size={15} weight="bold" />}
            </div>
            <p>{selected.note}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
