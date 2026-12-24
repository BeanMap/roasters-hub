"use client";

import { useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import {
  addCafeRoasterRelation,
  removeCafeRoasterRelation,
  searchVerifiedRoasters,
} from "@/actions/cafe-relation.actions";
import { NoticeBox, Panel, type Notice } from "./ui";

export type ServedRoaster = { id: string; name: string; slug: string; city: string };

export function ServedRoasters({ cafe, initial }: { cafe: { id: string; slug: string }; initial: ServedRoaster[] }) {
  const t = useTranslations("dashboard");
  const [linked, setLinked] = useState(initial);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ServedRoaster[]>([]);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isPending, startTransition] = useTransition();
  const latest = useRef("");

  const search = async (q: string) => {
    setQuery(q);
    latest.current = q;
    const found = q.trim().length < 2 ? [] : await searchVerifiedRoasters(q.trim()).catch(() => []);
    // Slow answers to earlier keystrokes must not replace newer ones.
    if (latest.current === q) setResults(found);
  };

  const change = (roaster: ServedRoaster, add: boolean) =>
    startTransition(async () => {
      const action = add ? addCafeRoasterRelation : removeCafeRoasterRelation;
      const result = await action(cafe.id, roaster.id, cafe.slug, roaster.slug).catch(() => null);
      if (!result?.success) return setNotice({ type: "error", text: t("error") });
      setLinked((prev) => (add ? [...prev, roaster] : prev.filter((r) => r.id !== roaster.id)));
      setNotice({ type: "success", text: t(add ? "roasterAdded" : "roasterRemoved", { name: roaster.name }) });
      if (add) void search("");
    });

  return (
    <Panel title={t("servedRoasters")}>
      <NoticeBox notice={notice} />
      {linked.length > 0 && (
        <ul className="mb-6 divide-y divide-outline-variant/60">
          {linked.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-4 py-3">
              <span>
                <span className="font-semibold">{r.name}</span> <span className="text-sm text-on-surface-variant">{r.city}</span>
              </span>
              <button type="button" onClick={() => change(r, false)} disabled={isPending} className="text-sm text-error hover:underline disabled:opacity-50">
                {t("remove")}
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        type="search"
        value={query}
        onChange={(e) => void search(e.target.value)}
        aria-label={t("searchRoasters")}
        placeholder={t("searchRoasters")}
        className="input-field"
      />
      {results.length > 0 && (
        <ul className="mt-2 divide-y divide-outline-variant/60 rounded-xl border border-outline-variant">
          {results.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                onClick={() => change(r, true)}
                disabled={isPending || linked.some((l) => l.id === r.id)}
                className="w-full px-4 py-3 text-left hover:bg-surface-container disabled:opacity-40"
              >
                <span className="font-semibold">{r.name}</span> <span className="text-sm text-on-surface-variant">{r.city}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
