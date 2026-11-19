"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ConfirmButton } from "@/components/admin/ui/ConfirmButton";
import { useToast } from "@/components/admin/ui/Toast";

/**
 * The one way a history check runs: a person presses this, reads the
 * confirmation, and presses again. The action re-checks everything —
 * signed in, provider set, lead accepted — so this button is the
 * prompt, not the guard.
 */
export function HistoryCheckButton({
  reg,
  run,
}: {
  reg: string;
  run: () => Promise<{ ok: boolean; message: string }>;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const { show } = useToast();

  return (
    <ConfirmButton
      title={`Run a history check on ${reg}?`}
      body="This is a paid check, charged per run. It looks for outstanding finance, write-off markers, a stolen marker, mileage anomalies and plate changes."
      confirmLabel="Run history check"
      pending={pending}
      onConfirm={() =>
        startTransition(async () => {
          const result = await run();
          show(result.message, result.ok ? undefined : "error");
          if (result.ok) router.refresh();
        })
      }
      className="w-full rounded border border-line px-4 py-2 text-sm transition-colors duration-200 enabled:hover:border-oxblood disabled:opacity-50"
    >
      {pending ? "Running…" : "Run history check"}
    </ConfirmButton>
  );
}
