"use client";

import { useEffect, useMemo, useState, useActionState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { PublicMaterial } from "@/lib/public-catalog";
import { formatINR } from "@/lib/mock-db/utils";
import { Button } from "@/components/ui/button";
import { submitEnquiryAction, type EnquiryActionState } from "@/app/actions/enquiries";
import { cn } from "@/lib/helpers";

type QuoteLine = { materialId: string; quantity: number };

type Props = {
  materials: PublicMaterial[];
  initialAddId?: string;
};

const empty: EnquiryActionState = {};

export function QuoteBuilder({ materials, initialAddId }: Props) {
  const [lines, setLines] = useState<QuoteLine[]>([]);
  const [pickId, setPickId] = useState("");
  const [state, action, pending] = useActionState(submitEnquiryAction, empty);

  useEffect(() => {
    if (!initialAddId) return;
    const exists = materials.some((m) => m.id === initialAddId);
    if (!exists) return;
    setLines((prev) => {
      if (prev.some((l) => l.materialId === initialAddId)) return prev;
      return [...prev, { materialId: initialAddId, quantity: 1 }];
    });
  }, [initialAddId, materials]);

  useEffect(() => {
    if (state.success && state.reference) {
      toast.success(`Quote request sent — ${state.reference}`, {
        description: "Save this reference to track status anytime.",
      });
      setLines([]);
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state]);

  const byId = useMemo(
    () => new Map(materials.map((m) => [m.id, m])),
    [materials],
  );

  const estimate = lines.reduce((sum, line) => {
    const m = byId.get(line.materialId);
    if (!m) return sum;
    return sum + m.sellingPrice * line.quantity;
  }, 0);

  function addLine() {
    if (!pickId) return;
    setLines((prev) => {
      if (prev.some((l) => l.materialId === pickId)) return prev;
      return [...prev, { materialId: pickId, quantity: 1 }];
    });
    setPickId("");
  }

  function bump(id: string, delta: number) {
    setLines((prev) =>
      prev
        .map((l) =>
          l.materialId === id
            ? { ...l, quantity: Math.max(0, l.quantity + delta) }
            : l,
        )
        .filter((l) => l.quantity > 0),
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="space-y-4">
        <div className="card-3d card-3d-static p-4 sm:p-5">
          <div className="module-panel-title mb-2">Add materials</div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={pickId}
              onChange={(e) => setPickId(e.target.value)}
              className="field-control bg-background"
            >
              <option value="">Choose a material…</option>
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} · {formatINR(m.sellingPrice)}/{m.unit}
                </option>
              ))}
            </select>
            <Button type="button" variant="secondary" onClick={addLine}>
              Add
            </Button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Or browse{" "}
            <Link href="/products" className="font-semibold text-primary hover:underline">
              products
            </Link>{" "}
            /{" "}
            <Link href="/rates" className="font-semibold text-primary hover:underline">
              rates
            </Link>{" "}
            and tap Add to quote.
          </p>
        </div>

        {lines.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center text-sm text-muted-foreground">
            Your quote list is empty. Add materials to continue.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {lines.map((line) => {
              const m = byId.get(line.materialId);
              if (!m) return null;
              return (
                <article key={line.materialId} className="card-3d card-3d-static overflow-hidden">
                  <div className="relative aspect-[4/3] bg-gradient-to-b from-muted/50 to-muted/20">
                    {m.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={m.imageUrl}
                        alt={m.name}
                        className="h-full w-full object-contain p-3"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-3xl">
                        {m.imageEmoji || "📦"}
                      </div>
                    )}
                  </div>
                  <div className="space-y-3 p-3">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wide text-primary">
                        {m.brand}
                      </div>
                      <div className="mt-0.5 line-clamp-2 text-[15px] font-bold leading-snug">
                        {m.name}
                      </div>
                      <div className="mt-1 text-sm font-bold">
                        {formatINR(m.sellingPrice)}
                        <span className="ml-1 text-[11px] font-medium text-muted-foreground">
                          / {m.unit}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex h-9 flex-1 items-center overflow-hidden rounded-xl border border-primary/30 bg-primary/5">
                        <button
                          type="button"
                          className="flex h-full w-10 items-center justify-center text-primary hover:bg-primary/10"
                          onClick={() => bump(line.materialId, -1)}
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="flex-1 text-center text-sm font-bold tabular-nums">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          className="flex h-full w-10 items-center justify-center text-primary hover:bg-primary/10"
                          onClick={() => bump(line.materialId, 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        className={cn(
                          "flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted-foreground hover:bg-muted",
                        )}
                        onClick={() =>
                          setLines((prev) =>
                            prev.filter((l) => l.materialId !== line.materialId),
                          )
                        }
                        aria-label="Remove"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="card-3d card-3d-static flex items-end justify-between px-5 py-4">
          <p className="text-sm text-muted-foreground">Indicative subtotal (ex-GST)</p>
          <p className="font-display text-2xl font-bold text-foreground">
            {formatINR(estimate)}
          </p>
        </div>
      </div>

      <form action={action} className="card-3d card-3d-static h-fit space-y-4 p-5 sm:p-6">
        <h2 className="font-display text-xl font-bold text-foreground">
          Your details
        </h2>
        <input type="hidden" name="source" value="quote" />
        <input type="hidden" name="linesJson" value={JSON.stringify(lines)} />
        <Field label="Name" name="name" required placeholder="Full name" />
        <Field label="Phone" name="phone" required placeholder="+91 …" />
        <Field label="Village / area" name="village" placeholder="Optional" />
        <Field label="Email" name="email" type="email" placeholder="Optional" />
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-foreground">Notes</span>
          <textarea
            name="message"
            required
            rows={4}
            defaultValue="Please confirm stock, GST invoice, and delivery."
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--primary)_18%,transparent)]"
          />
        </label>
        {state.success && state.reference ? (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            Submitted as <strong>{state.reference}</strong>.{" "}
            <Link href={`/track?ref=${state.reference}`} className="underline">
              Track status
            </Link>
          </p>
        ) : null}
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={pending || lines.length === 0}
        >
          {pending ? "Sending…" : "Request quote"}
        </Button>
      </form>
    </div>
  );
}

function Field({
  label,
  name,
  required,
  placeholder,
  type = "text",
}: {
  label: string;
  name: string;
  required?: boolean;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="field-control bg-background"
      />
    </label>
  );
}
