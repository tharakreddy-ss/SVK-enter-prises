"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MATERIAL_UNITS } from "@/lib/constants";
import type { Material } from "@prisma/client";
import {
  createMaterialAction,
  updateMaterialAction,
  type ActionState,
} from "@/app/actions/materials";

type Props = {
  material?: Material;
};

const initialState: ActionState = {};

export function MaterialForm({ material }: Props) {
  const action = material
    ? updateMaterialAction.bind(null, material.id)
    : createMaterialAction;

  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="max-w-xl space-y-5">
      {state.error ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {state.error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="sku">SKU</Label>
          <Input
            id="sku"
            name="sku"
            required
            defaultValue={material?.sku}
            placeholder="MAT-001"
          />
        </div>
        <div>
          <Label htmlFor="unit">Unit</Label>
          <select
            id="unit"
            name="unit"
            defaultValue={material?.unit ?? "pcs"}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          >
            {MATERIAL_UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          name="name"
          required
          defaultValue={material?.name}
          placeholder="Mild steel rod 12mm"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="quantityOnHand">Quantity</Label>
          <Input
            id="quantityOnHand"
            name="quantityOnHand"
            type="number"
            step="any"
            min="0"
            required
            defaultValue={material?.quantityOnHand ?? 0}
          />
        </div>
        <div>
          <Label htmlFor="costPrice">Cost price</Label>
          <Input
            id="costPrice"
            name="costPrice"
            type="number"
            step="0.01"
            min="0"
            required
            defaultValue={material?.costPrice ?? 0}
          />
        </div>
        <div>
          <Label htmlFor="sellPrice">Sell price</Label>
          <Input
            id="sellPrice"
            name="sellPrice"
            type="number"
            step="0.01"
            min="0"
            required
            defaultValue={material?.sellPrice ?? 0}
          />
        </div>
      </div>

      {material ? (
        <div className="flex items-center gap-2">
          <input
            id="isActive"
            name="isActive"
            type="checkbox"
            defaultChecked={material.isActive}
            value="true"
            className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
          />
          <Label htmlFor="isActive" className="mb-0">
            Active
          </Label>
        </div>
      ) : (
        <input type="hidden" name="isActive" value="true" />
      )}

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={pending}>
          {pending
            ? "Saving…"
            : material
              ? "Save changes"
              : "Create material"}
        </Button>
      </div>
    </form>
  );
}
