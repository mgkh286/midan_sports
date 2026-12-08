"use client";

import { useRef } from "react";
import { markAttendanceAction } from "@/app/trainer/sessions/[id]/actions";

const options = [
  { value: "", label: "لم يُسجَّل" },
  { value: "present", label: "حاضر" },
  { value: "absent", label: "غائب" },
  { value: "late", label: "متأخر" },
  { value: "excused", label: "معذور" },
] as const;

export function AttendanceSelect({
  sessionId,
  bookingParticipantId,
  current,
}: {
  sessionId: string;
  bookingParticipantId: string;
  current: string | null;
}) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form ref={formRef} action={markAttendanceAction}>
      <input type="hidden" name="sessionId" value={sessionId} />
      <input type="hidden" name="bookingParticipantId" value={bookingParticipantId} />
      <select
        name="status"
        defaultValue={current ?? ""}
        onChange={() => formRef.current?.requestSubmit()}
        className="h-9 rounded-md border border-border bg-surface px-2 text-xs font-semibold"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.value === ""}>
            {o.label}
          </option>
        ))}
      </select>
    </form>
  );
}
