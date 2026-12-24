import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Small building blocks shared by the dashboard pages. */

export const primaryButton =
  "inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary hover:bg-accent-hover transition-colors disabled:opacity-50";
export const secondaryButton =
  "inline-flex items-center justify-center rounded-full border border-outline-variant px-6 py-2.5 text-sm font-semibold text-on-surface hover:bg-surface-container transition-colors";
export const uploadAppearance = {
  button: cn(primaryButton, "ut-uploading:opacity-60"),
  allowedContent: "text-on-surface-variant text-xs mt-2",
};

export function PageTitle({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-10">
      <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] leading-none tracking-[-0.04em]">{title}</h1>
      {description && <p className="mt-3 text-on-surface-variant">{description}</p>}
    </div>
  );
}

export function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="mb-8 rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-6 md:p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="text-2xl">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export type Notice = { type: "success" | "error"; text: string };

export function NoticeBox({ notice }: { notice: Notice | null }) {
  // Always mounted, so screen readers announce the message when it appears.
  return (
    <div role="status" aria-live="polite">
      {notice && (
        <p
          className={`mb-8 rounded-xl p-4 text-sm font-medium ${
            notice.type === "success"
              ? "bg-secondary-container text-on-secondary-container"
              : "bg-error-container text-on-error-container"
          }`}
        >
          {notice.text}
        </p>
      )}
    </div>
  );
}

export function StatusPill({ status, label }: { status: string; label: string }) {
  const tone =
    status === "VERIFIED" || status === "APPROVED"
      ? "bg-secondary-container text-on-secondary-container"
      : status === "PENDING"
        ? "bg-warning-soft text-warning"
        : "bg-error-container text-on-error-container";
  return <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>{label}</span>;
}

export function Stats({ items }: { items: { label: string; value: number }[] }) {
  return (
    <dl className="mb-10 flex flex-wrap gap-x-12 gap-y-6 border-y border-outline-variant py-6">
      {items.map(({ label, value }) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="text-sm text-on-surface-variant">{label}</dt>
          <dd className="text-3xl font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function EmptyState({ title, text, children }: { title?: string; text: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      {title && <h1 className="mb-4 text-4xl">{title}</h1>}
      <p className="mb-8 text-lg leading-relaxed text-on-surface-variant">{text}</p>
      <div className="flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}

export function TextField({
  name,
  label,
  defaultValue,
  type = "text",
}: {
  name: string;
  label: string;
  defaultValue: string;
  type?: "text" | "email" | "tel";
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <input name={name} type={type} defaultValue={defaultValue} className="input-field" />
    </label>
  );
}

/** Checkbox chips submitted as repeated form values. */
export function ChipGroup({
  legend,
  name,
  options,
  selected,
}: {
  legend: string;
  name: string;
  options: { value: string; label: string }[];
  selected: string[];
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(({ value, label }) => (
          <label
            key={value}
            className="cursor-pointer rounded-full border border-outline-variant px-3.5 py-1.5 text-sm text-on-surface-variant transition-colors hover:border-on-surface/40 has-checked:border-on-surface has-checked:bg-on-surface has-checked:text-surface has-focus-visible:ring-2 has-focus-visible:ring-primary"
          >
            <input type="checkbox" name={name} value={value} defaultChecked={selected.includes(value)} className="sr-only" />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Read-only label/value list for the profile summary. */
export function DetailList({ items, empty }: { items: { label: string; value: string }[]; empty: string }) {
  return (
    <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
      {items.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <dt className="text-sm text-on-surface-variant">{label}</dt>
          <dd className={`mt-0.5 break-words whitespace-pre-line ${value ? "" : "text-outline"}`}>{value || empty}</dd>
        </div>
      ))}
    </dl>
  );
}
