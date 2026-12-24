"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { toggleMarketingConsent } from "@/actions/consent.actions";

interface MarketingConsentToggleProps {
  initial: boolean;
}

export function MarketingConsentToggle({
  initial,
}: MarketingConsentToggleProps) {
  const [value, setValue] = useState(initial);
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const t = useTranslations("dashboard");

  const handleToggle = async () => {
    const next = !value;
    setValue(next);
    setSaving(true);
    const result = await toggleMarketingConsent(next).catch(() => ({ success: false }));
    if (!result.success) {
      setValue(!next); // revert
    }
    setSaving(false);
    router.refresh();
  };

  return (
    <section className="bg-surface-container-lowest rounded-2xl p-6 md:p-8 border border-outline-variant/60 mb-8">
      <h2 className="text-2xl mb-2">
        {t("notifications")}
      </h2>
      <p className="text-sm text-on-surface-variant/60 mb-4">
        {t("notificationsDesc")}
      </p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-labelledby="marketing-label"
          aria-checked={value}
          onClick={handleToggle}
          disabled={saving}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            value ? "bg-primary" : "bg-outline"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              value ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
        <span id="marketing-label" className="text-sm">{t("marketingEmails")}</span>
      </div>
    </section>
  );
}
