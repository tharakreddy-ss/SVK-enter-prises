"use client";

import { useEffect, useMemo, useState, useActionState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { PublicMaterial } from "@/lib/public-catalog";
import { formatINR } from "@/lib/mock-db/utils";
import { Button } from "@/components/ui/button";
import {
  submitWebOrderAction,
  type CustomerActionState,
} from "@/app/actions/customer";
import { cn } from "@/lib/helpers";

type OrderLine = { materialId: string; quantity: number };

type Props = {
  materials: PublicMaterial[];
  initialAddId?: string;
  signedIn: boolean;
  customerName?: string;
};

const empty: CustomerActionState = {};

export function OrderMaterialsBuilder({
  materials,
  initialAddId,
  signedIn,
  customerName,
}: Props) {
  const [lines, setLines] = useState<OrderLine[]>([]);
  const [pickId, setPickId] = useState("");
  const [state, action, pending] = useActionState(submitWebOrderAction, empty);

  useEffect(() => {
    if (!initialAddId) return;
    if (!materials.some((m) => m.id === initialAddId)) return;
    setLines((prev) => {
      if (prev.some((l) => l.materialId === initialAddId)) return prev;
      return [...prev, { materialId: initialAddId, quantity: 1 }];
    });
  }, [initialAddId, materials]);

  useEffect(() => {
    if (state.success && state.reference) {
      toast.success(`Order placed — ${state.reference}`, {
        description: "Visible to Admin & Super Admin under Website Orders.",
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
        <div className="card-3d card-3d-static border-primary/15 p-4 sm:p-5">
          <div className="module-panel-title text-primary">Build order</div>
          {!signedIn ? (
            <p className="mt-2 rounded-xl bg-primary/10 px-3 py-2 text-sm text-primary">
              <Link href="/account" className="font-semibold underline">
                Sign in
              </Link>{" "}
              to submit. Demo: phone <strong>9876543201</strong>, PIN{" "}
              <strong>3201</strong>.
            </p>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              Ordering as <strong className="text-foreground">{customerName}</strong>
            </p>
          )}
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <select
              value={pickId}
              onChange={(e) => setPickId(e.target.value)}
              className="field-control border-primary/20 bg-background"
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
            Or open the{" "}
            <Link href="/store" className="font-semibold text-primary hover:underline">
              store
            </Link>{" "}
            and tap Add to order.
          </p>
        </div>

        {lines.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-primary/25 bg-card px-6 py-14 text-center text-sm text-muted-foreground">
            Your order list is empty.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {lines.map((line) => {
              const m = byId.get(line.materialId);
              if (!m) return null;
              return (
                <article
                  key={line.materialId}
                  className="card-3d card-3d-static overflow-hidden border-primary/10"
                >
                  <div className="relative aspect-[4/3] bg-gradient-to-b from-primary/10 to-muted/30">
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

        <div className="card-3d card-3d-static flex items-end justify-between border-primary/15 px-5 py-4">
          <p className="text-sm text-muted-foreground">Indicative subtotal (ex-GST)</p>
          <p className="font-display text-2xl font-bold text-primary">
            {formatINR(estimate)}
          </p>
        </div>
      </div>

      <form
        action={action}
        className="card-3d card-3d-static h-fit space-y-4 border-primary/15 p-5 sm:p-6"
      >
        <h2 className="font-display text-xl font-bold text-foreground">
          Confirm order
        </h2>
        <input type="hidden" name="linesJson" value={JSON.stringify(lines)} />
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-foreground">
            Delivery / notes
          </span>
          <textarea
            name="notes"
            rows={4}
            defaultValue="Please confirm stock, GST invoice, and delivery window."
            className="w-full rounded-xl border border-primary/20 bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--primary)_18%,transparent)]"
          />
        </label>
        {state.success && state.reference ? (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            Placed as <strong>{state.reference}</strong>.{" "}
            <Link href="/orders" className="underline">
              View my orders
            </Link>
          </p>
        ) : null}
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={pending || lines.length === 0 || !signedIn}
        >
          {pending ? "Placing…" : "Place material order"}
        </Button>
        {!signedIn ? (
          <p className="text-xs text-muted-foreground">
            Sign in required. Staff will see this under Website Orders.
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            Order syncs to Admin & Super Admin Website Orders for fulfillment.
          </p>
        )}
      </form>
    </div>
  );
}
