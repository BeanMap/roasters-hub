"use client"

import { useState } from "react"
import { adminUpdateRoaster } from "@/actions/admin.actions"
import { OpeningHoursPicker } from "@/components/shared/OpeningHoursPicker"
import type { OpeningHours } from "@/types/opening-hours"
import { toEditableHours } from "@/lib/opening-hours"
import { Prisma } from "@prisma/client"
import { SectionHeader, SaveButton } from "./_shared"

interface Props {
  roasterId: string
  initialHours: Prisma.JsonValue | null
}

export function HoursSection({ roasterId, initialHours }: Props) {
  const [hours, setHours] = useState<OpeningHours>(() => toEditableHours(initialHours).hours)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  async function handleSave() {
    setSaving(true)
    setSaveError(null)
    const result = await adminUpdateRoaster(roasterId, { openingHours: hours as unknown as Prisma.InputJsonValue })
    setSaving(false)
    if (result.success) {
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } else {
      setSaveError(result.error ?? "Save failed")
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <SectionHeader title="Opening hours" hint="Set hours for each day of the week" />
      {toEditableHours(initialHours).lossy && (
        <p className="rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning">
          Stored as text and shown on the profile as is; saving replaces it: <q>{String(initialHours)}</q>
        </p>
      )}
      <OpeningHoursPicker value={hours} onChange={setHours} />
      <SaveButton saving={saving} saved={saved} onClick={handleSave} />
      {saveError && (
        <p className="text-sm text-red-600">{saveError}</p>
      )}
    </div>
  )
}
