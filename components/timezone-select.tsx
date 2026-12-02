"use client";

import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

/** All IANA time zones the browser knows, plus `value` if it's missing from that list. */
export function TimezoneSelect({ id, value, onChange }: { id?: string; value: string; onChange: (tz: string) => void }) {
  const timezones = Intl.supportedValuesOf("timeZone");
  if (!timezones.includes(value)) timezones.unshift(value);

  return (
    <NativeSelect id={id} value={value} onChange={(e) => onChange(e.target.value)} className="w-full">
      {timezones.map((tz) => (
        <NativeSelectOption key={tz} value={tz}>
          {tz.replaceAll("_", " ")}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
}
