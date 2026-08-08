"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  Layers,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  createCounterSale,
  ensureWalkInCustomer,
  getActiveCustomersForSale,
  getSellableMaterialsTree,
} from "@/lib/mock-api/sales";
import {
  PAYMENT_MODES,
  type CounterSaleInput,
} from "@/lib/validations/counter-sale";
import { formatINR } from "@/lib/mock-db/utils";
import { cn } from "@/lib/helpers";

type Tree = ReturnType<typeof getSellableMaterialsTree>;
type SellableMaterial = Tree[number]["subCategories"][number]["materials"][number];
type Customer = ReturnType<typeof getActiveCustomersForSale>[number];

type CartLine = {
  material: SellableMaterial;
  categoryName: string;
  subCategoryName: string;
  quantity: number;
  discount: number;
};

type FloorItem = {
  material: SellableMaterial;
  categoryId: string;
  categoryName: string;
  subCategoryId: string;
  subCategoryName: string;
};

type Props = {
  customers: Customer[];
  tree: Tree;
  /** Portal prefix, e.g. `/super-admin` */
  basePath?: string;
};

const ACCENTS = [
  "bg-teal-600",
  "bg-sky-600",
  "bg-amber-600",
  "bg-rose-600",
  "bg-violet-600",
];

function lineAmount(qty: number, price: number) {
  return qty * price;
}

function lineGst(qty: number, price: number, gstPercent: number) {
  return lineAmount(qty, price) * (gstPercent / 100);
}

function lineTotal(
  qty: number,
  price: number,
  gstPercent: number,
  discount: number,
) {
  return Math.max(
    0,
    lineAmount(qty, price) + lineGst(qty, price, gstPercent) - discount,
  );
}

export function PlaceOrderModule({
  customers: initialCustomers,
  tree,
  basePath = "",
}: Props) {
  const salesHref = basePath ? `${basePath}/sales` : "/sales";
  const router = useRouter();
  const [customers, setCustomers] = useState(initialCustomers);
  const [customerMode, setCustomerMode] = useState<"existing" | "walkin">(
    "existing",
  );
  const [customerId, setCustomerId] = useState("");
  const [walkInName, setWalkInName] = useState("");
  const [walkInPhone, setWalkInPhone] = useState("");
  const [walkInVillage, setWalkInVillage] = useState("");
  const [walkInGst, setWalkInGst] = useState("");
  const [categoryId, setCategoryId] = useState<string>(tree[0]?.id ?? "all");
  const [subCategoryId, setSubCategoryId] = useState<string>("all");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMode, setPaymentMode] =
    useState<(typeof PAYMENT_MODES)[number]>("Cash");
  const [paidAmount, setPaidAmount] = useState(0);
  const [remarks, setRemarks] = useState("Walk-in order");
  const [saving, setSaving] = useState(false);

  const selectedCustomer = customers.find((c) => c.id === customerId) ?? null;
  const selectedCategory =
    categoryId === "all"
      ? null
      : (tree.find((c) => c.id === categoryId) ?? null);

  const totalMaterials = useMemo(
    () =>
      tree.reduce(
        (n, c) =>
          n + c.subCategories.reduce((m, s) => m + s.materials.length, 0),
        0,
      ),
    [tree],
  );

  const categoryCards = useMemo(
    () =>
      tree.map((c, index) => ({
        id: c.id,
        name: c.name,
        description: `${c.subCategories.length} sub categories`,
        count: c.subCategories.reduce((n, s) => n + s.materials.length, 0),
        accent: ACCENTS[index % ACCENTS.length],
      })),
    [tree],
  );

  const subCategoryCards = useMemo(() => {
    if (!selectedCategory) {
      return tree.flatMap((c, ci) =>
        c.subCategories.map((s, si) => ({
          id: s.id,
          name: s.name,
          categoryId: c.id,
          categoryName: c.name,
          count: s.materials.length,
          accent: ACCENTS[(ci + si) % ACCENTS.length],
        })),
      );
    }
    return selectedCategory.subCategories.map((s, si) => ({
      id: s.id,
      name: s.name,
      categoryId: selectedCategory.id,
      categoryName: selectedCategory.name,
      count: s.materials.length,
      accent: ACCENTS[si % ACCENTS.length],
    }));
  }, [tree, selectedCategory]);

  const floorItems = useMemo(() => {
    const items: FloorItem[] = [];
    for (const cat of tree) {
      if (categoryId !== "all" && cat.id !== categoryId) continue;
      for (const sub of cat.subCategories) {
        if (subCategoryId !== "all" && sub.id !== subCategoryId) continue;
        for (const material of sub.materials) {
          items.push({
            material,
            categoryId: cat.id,
            categoryName: cat.name,
            subCategoryId: sub.id,
            subCategoryName: sub.name,
          });
        }
      }
    }
    return items;
  }, [tree, categoryId, subCategoryId]);

  const bill = useMemo(() => {
    const taxable = cart.reduce(
      (sum, l) => sum + lineAmount(l.quantity, l.material.sellingPrice),
      0,
    );
    const gst = cart.reduce(
      (sum, l) =>
        sum +
        lineGst(l.quantity, l.material.sellingPrice, l.material.gstPercent),
      0,
    );
    const discount = cart.reduce((sum, l) => sum + l.discount, 0);
    const grandTotal = cart.reduce(
      (sum, l) =>
        sum +
        lineTotal(
          l.quantity,
          l.material.sellingPrice,
          l.material.gstPercent,
          l.discount,
        ),
      0,
    );
    const units = cart.reduce((sum, l) => sum + l.quantity, 0);
    return { taxable, gst, discount, grandTotal, count: cart.length, units };
  }, [cart]);

  const paid = Math.min(Math.max(0, paidAmount), bill.grandTotal);
  const pending = Math.max(0, bill.grandTotal - paid);
  const status =
    bill.grandTotal === 0
      ? "—"
      : pending === 0
        ? "Paid"
        : paid === 0
          ? "Unpaid"
          : "Partial";

  function selectCategory(id: string) {
    setCategoryId(id);
    setSubCategoryId("all");
  }

  function selectSubCategory(id: string, parentCategoryId?: string) {
    setSubCategoryId(id);
    if (parentCategoryId && categoryId === "all") {
      setCategoryId(parentCategoryId);
    }
  }

  function addToCart(item: FloorItem) {
    if (item.material.stock <= 0) {
      toast.error("Out of stock");
      return;
    }
    setCart((prev) => {
      const existing = prev.find((l) => l.material.id === item.material.id);
      if (existing) {
        if (existing.quantity >= item.material.stock) {
          toast.error("No more stock available");
          return prev;
        }
        return prev.map((l) =>
          l.material.id === item.material.id
            ? { ...l, quantity: l.quantity + 1 }
            : l,
        );
      }
      return [
        ...prev,
        {
          material: item.material,
          categoryName: item.categoryName,
          subCategoryName: item.subCategoryName,
          quantity: 1,
          discount: 0,
        },
      ];
    });
  }

  function bumpQty(id: string, delta: number) {
    setCart((prev) => {
      const line = prev.find((l) => l.material.id === id);
      if (!line) return prev;
      if (delta > 0 && line.quantity >= line.material.stock) {
        queueMicrotask(() => toast.error("No more stock available"));
        return prev;
      }
      return prev
        .map((l) => {
          if (l.material.id !== id) return l;
          const quantity = Math.max(
            0,
            Math.min(l.material.stock, l.quantity + delta),
          );
          if (quantity === 0) return { ...l, quantity };
          const maxDiscount =
            lineAmount(quantity, l.material.sellingPrice) +
            lineGst(quantity, l.material.sellingPrice, l.material.gstPercent);
          return {
            ...l,
            quantity,
            discount: Math.min(l.discount, maxDiscount),
          };
        })
        .filter((l) => l.quantity > 0);
    });
  }

  function removeFromCart(id: string) {
    setCart((prev) => prev.filter((l) => l.material.id !== id));
  }

  function setLineDiscount(id: string, value: number) {
    setCart((prev) =>
      prev.map((l) => {
        if (l.material.id !== id) return l;
        const maxDiscount =
          lineAmount(l.quantity, l.material.sellingPrice) +
          lineGst(l.quantity, l.material.sellingPrice, l.material.gstPercent);
        return {
          ...l,
          discount: Math.max(0, Math.min(maxDiscount, value)),
        };
      }),
    );
  }

  function fillFromCustomer(id: string) {
    setCustomerId(id);
    const customer = customers.find((c) => c.id === id);
    if (!customer) return;
    setWalkInName(customer.name);
    setWalkInPhone(customer.phone);
    setWalkInVillage(customer.village);
    setWalkInGst(customer.gst);
  }

  function openCheckout() {
    if (cart.length === 0) {
      toast.error("Add materials to the cart first");
      return;
    }
    setCustomers(getActiveCustomersForSale());
    const defaultPaid =
      paymentMode === "Credit" ? 0 : Number(bill.grandTotal.toFixed(2));
    setPaidAmount(defaultPaid);
    setCartOpen(false);
    setCheckoutOpen(true);
  }

  const previousOutstanding =
    customerMode === "existing" && selectedCustomer
      ? selectedCustomer.pendingAmount
      : 0;
  const projectedOutstanding = previousOutstanding + pending;

  function resolveCustomerId(): string {
    if (customerMode === "existing") {
      if (!customerId) throw new Error("Select a customer");
      return customerId;
    }

    const created = ensureWalkInCustomer({
      name: walkInName,
      phone: walkInPhone,
      village: walkInVillage,
      gst: walkInGst,
    });
    setCustomers(getActiveCustomersForSale());
    setCustomerId(created.id);
    return created.id;
  }

  async function submitSale() {
    setSaving(true);
    try {
      const resolvedCustomerId = resolveCustomerId();
      const payload: CounterSaleInput = {
        customerId: resolvedCustomerId,
        lines: cart.map((l) => ({
          materialId: l.material.id,
          quantity: l.quantity,
          discount: l.discount,
        })),
        paymentMode,
        paidAmount: paid,
        remarks,
      };

      await new Promise((r) => setTimeout(r, 350));
      const result = createCounterSale(payload);
      setCustomers(getActiveCustomersForSale());
      toast.success(`Order ${result.invoiceNumber} placed`);
      setCheckoutOpen(false);
      setCart([]);
      setCustomerId("");
      setWalkInName("");
      setWalkInPhone("");
      setWalkInVillage("");
      setWalkInGst("");
      setCustomerMode("existing");
      router.push(salesHref);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not place order",
      );
    } finally {
      setSaving(false);
    }
  }

  function cartQty(materialId: string) {
    return cart.find((l) => l.material.id === materialId)?.quantity ?? 0;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-transparent">
      <div className="shrink-0 border-b border-border/70 bg-card/90 px-4 py-3 backdrop-blur-md md:px-6 md:py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xl font-bold tracking-tight text-foreground md:text-2xl">
              Place an Order
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Walk-in store billing with category → sub category → material mapping
            </p>
          </div>
          <Button type="button" size="sm" onClick={() => setCartOpen(true)}>
            <ShoppingCart className="h-4 w-4" />
            Cart
            {bill.units > 0 ? (
              <span className="rounded-md bg-white/20 px-1.5 text-[11px] font-bold">
                {bill.units}
              </span>
            ) : null}
          </Button>
        </div>

        <div className="mt-3 border-t border-border/60 pt-3">
          <div className="module-panel-title mb-2">Categories</div>
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => selectCategory("all")}
              className={cn(
                "card-3d flex min-w-[11rem] shrink-0 items-center justify-between gap-3 px-4 py-3 text-left sm:min-w-[12.5rem]",
                categoryId === "all"
                  ? "border-primary bg-gradient-to-br from-primary to-[#0d9488] text-primary-foreground shadow-[var(--shadow-lift)]"
                  : "card-3d-interactive",
              )}
            >
              <span className="text-sm font-semibold">All</span>
              <span
                className={cn(
                  "rounded-md px-2 py-0.5 text-xs font-semibold",
                  categoryId === "all"
                    ? "bg-white/20"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {totalMaterials}
              </span>
            </button>
            {categoryCards.map((cat) => {
              const active = categoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => selectCategory(cat.id)}
                  className={cn(
                    "card-3d flex min-w-[12.5rem] shrink-0 items-center gap-3 px-4 py-3 text-left sm:min-w-[14rem]",
                    active
                      ? "border-primary/50 bg-primary/10 ring-2 ring-primary/25 shadow-[var(--shadow-lift)]"
                      : "card-3d-interactive",
                  )}
                >
                  <span
                    className={cn("h-9 w-1.5 shrink-0 rounded-full shadow-sm", cat.accent)}
                  />
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block truncate text-sm font-semibold",
                        active && "text-primary",
                      )}
                    >
                      {cat.name}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {cat.count} materials
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <aside className="flex w-48 shrink-0 flex-col overflow-hidden border-r border-border/80 bg-card/70 backdrop-blur-sm sm:w-56 lg:w-60">
          <div className="flex items-center justify-between gap-2 border-b border-border/80 px-3 py-2.5">
            <div className="min-w-0">
              <div className="module-panel-title">Sub categories</div>
              <p className="truncate text-[11px] font-medium text-muted-foreground">
                {selectedCategory
                  ? selectedCategory.name
                  : "All categories"}
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="h-7 shrink-0 px-2 text-[11px]"
              onClick={() => setSubCategoryId("all")}
              disabled={subCategoryId === "all"}
            >
              All
            </Button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {subCategoryCards.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                No sub categories
              </div>
            ) : (
              <div className="space-y-1">
                {subCategoryCards.map((sub) => {
                  const active = subCategoryId === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => selectSubCategory(sub.id, sub.categoryId)}
                      className={cn(
                        "flex w-full items-start gap-2.5 rounded-xl border px-2.5 py-2 text-left transition",
                        active
                          ? "border-primary/40 bg-primary/10 shadow-sm"
                          : "border-transparent hover:bg-muted/70",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white shadow-sm",
                          sub.accent,
                        )}
                      >
                        <Layers className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block truncate text-sm font-semibold leading-tight",
                            active && "text-primary",
                          )}
                        >
                          {sub.name}
                        </span>
                        <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                          {sub.categoryName} · {sub.count}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-5">
          <section>
            <div className="mb-3">
              <h2 className="text-sm font-bold tracking-tight">Materials</h2>
              <p className="text-xs text-muted-foreground">
                {floorItems.length} item{floorItems.length === 1 ? "" : "s"}{" "}
                matching the current mapping
              </p>
            </div>

            {tree.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center text-sm text-muted-foreground">
                No materials available. Add categories, sub categories, and
                materials first.
              </div>
            ) : floorItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center text-sm text-muted-foreground">
                No materials for this category / sub category.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                <AnimatePresence mode="popLayout">
                  {floorItems.map((item, index) => {
                    const qty = cartQty(item.material.id);
                    const out = item.material.stock <= 0;
                    return (
                      <motion.article
                        key={item.material.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(index * 0.02, 0.2) }}
                        whileHover={{ y: -4 }}
                        className="card-3d card-3d-interactive"
                      >
                        <div className="relative aspect-[4/3] bg-gradient-to-b from-muted/50 to-muted/20">
                          {item.material.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.material.imageUrl}
                              alt={item.material.name}
                              className="h-full w-full object-contain p-3"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-3xl drop-shadow-sm">
                              <span>{item.material.imageEmoji || "📦"}</span>
                            </div>
                          )}
                          <span className="absolute left-2 top-2 max-w-[calc(100%-1rem)] truncate rounded-md bg-card/95 px-2 py-0.5 text-[10px] font-bold text-primary shadow-md ring-1 ring-border">
                            {item.material.stock.toLocaleString("en-IN")} in
                            stock
                          </span>
                        </div>

                        <div className="space-y-2 p-3">
                          <div>
                            <div className="text-[11px] font-bold uppercase tracking-wide text-primary">
                              {item.material.brand}
                            </div>
                            <div className="mt-0.5 line-clamp-2 text-[15px] font-bold leading-snug">
                              {item.material.name}
                            </div>
                          </div>

                          <div className="flex items-baseline justify-between gap-2">
                            <div className="text-base font-bold text-foreground">
                              {formatINR(item.material.sellingPrice)}
                            </div>
                            <div className="text-xs font-medium text-muted-foreground">
                              GST {item.material.gstPercent}%
                            </div>
                          </div>

                          {out ? (
                            <Button
                              type="button"
                              className="h-9 w-full text-xs"
                              variant="secondary"
                              size="sm"
                              disabled
                            >
                              Out of stock
                            </Button>
                          ) : qty > 0 ? (
                            <div className="flex h-9 w-full items-center overflow-hidden rounded-xl border border-primary/30 bg-primary/5 shadow-inner">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                className="flex h-full w-10 items-center justify-center text-primary transition hover:bg-primary/10"
                                onClick={() => bumpQty(item.material.id, -1)}
                              >
                                <Minus className="h-4 w-4" />
                              </button>
                              <span className="flex-1 text-center text-sm font-bold tabular-nums text-foreground">
                                {qty}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                className="flex h-full w-10 items-center justify-center text-primary transition hover:bg-primary/10 disabled:opacity-40"
                                disabled={qty >= item.material.stock}
                                onClick={() => bumpQty(item.material.id, 1)}
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
                          ) : (
                            <Button
                              type="button"
                              className="h-9 w-full text-xs"
                              size="sm"
                              onClick={() => addToCart(item)}
                            >
                              <ShoppingCart className="h-3.5 w-3.5" />
                              Add to cart
                            </Button>
                          )}
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </section>
        </div>
      </div>

      <AnimatePresence>
        {cartOpen ? (
          <>
            <motion.button
              type="button"
              aria-label="Close cart"
              className="fixed inset-0 z-40 bg-slate-950/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-card shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-border px-4 py-4">
                <div>
                  <div className="text-sm font-semibold">Cart</div>
                  <div className="text-xs text-muted-foreground">
                    {bill.units} item{bill.units === 1 ? "" : "s"} selected
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="rounded-full p-2 text-muted-foreground hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
                {cart.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
                    Your cart is empty. Add materials from the store.
                  </div>
                ) : (
                  cart.map((line) => (
                    <div
                      key={line.material.id}
                      className="rounded-xl border border-border bg-background p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold">
                            {line.material.name}
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {line.categoryName} → {line.subCategoryName}
                          </div>
                          <div className="mt-1 text-sm font-medium text-primary">
                            {formatINR(line.material.sellingPrice)} /{" "}
                            {line.material.unit}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(line.material.id)}
                          className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center overflow-hidden rounded-lg border border-border">
                          <button
                            type="button"
                            className="px-2 py-1 hover:bg-muted"
                            onClick={() => bumpQty(line.material.id, -1)}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-8 text-center text-sm font-semibold">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            className="px-2 py-1 hover:bg-muted"
                            onClick={() => bumpQty(line.material.id, 1)}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="font-semibold">
                          {formatINR(
                            lineTotal(
                              line.quantity,
                              line.material.sellingPrice,
                              line.material.gstPercent,
                              line.discount,
                            ),
                          )}
                        </div>
                      </div>
                      <div className="mt-3">
                        <Label className="mb-1 text-[11px] text-muted-foreground">
                          Discount (₹)
                        </Label>
                        <Input
                          type="number"
                          min={0}
                          step="0.01"
                          value={line.discount}
                          onChange={(e) =>
                            setLineDiscount(
                              line.material.id,
                              Math.max(0, Number(e.target.value) || 0),
                            )
                          }
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-3 border-t border-border p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Taxable</span>
                  <span>{formatINR(bill.taxable)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">GST</span>
                  <span>{formatINR(bill.gst)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Discount</span>
                  <span className="text-success">
                    −{formatINR(bill.discount)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold">
                  <span>Total</span>
                  <span className="text-primary">
                    {formatINR(bill.grandTotal)}
                  </span>
                </div>
                <Button
                  className="w-full"
                  disabled={cart.length === 0}
                  onClick={openCheckout}
                >
                  Checkout
                </Button>
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Checkout</DialogTitle>
            <DialogDescription>
              Enter customer details, then confirm payment to place the order.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 text-sm">
            <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Customer details
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCustomerMode("existing")}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-sm font-medium transition",
                    customerMode === "existing"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background hover:bg-muted",
                  )}
                >
                  Existing customer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCustomerMode("walkin");
                    setCustomerId("");
                  }}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-sm font-medium transition",
                    customerMode === "walkin"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background hover:bg-muted",
                  )}
                >
                  New / walk-in
                </button>
              </div>

              {customerMode === "existing" ? (
                <div>
                  <Label className="mb-1.5">Select customer</Label>
                  <select
                    className={fieldClass}
                    value={customerId}
                    onChange={(e) => fillFromCustomer(e.target.value)}
                  >
                    <option value="">Choose customer…</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} · {c.phone}
                      </option>
                    ))}
                  </select>
                  {selectedCustomer ? (
                    <div className="mt-2 rounded-lg bg-background px-3 py-2 text-xs text-muted-foreground">
                      {selectedCustomer.village}
                      {selectedCustomer.gst
                        ? ` · GSTIN ${selectedCustomer.gst}`
                        : ""}
                      {" · "}
                      Pending {formatINR(selectedCustomer.pendingAmount)}
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Label className="mb-1.5">Customer name</Label>
                    <Input
                      value={walkInName}
                      onChange={(e) => setWalkInName(e.target.value)}
                      placeholder="Full name / shop name"
                    />
                  </div>
                  <div>
                    <Label className="mb-1.5">Phone</Label>
                    <Input
                      value={walkInPhone}
                      onChange={(e) =>
                        setWalkInPhone(
                          e.target.value.replace(/\D/g, "").slice(0, 10),
                        )
                      }
                      placeholder="10-digit mobile"
                      inputMode="numeric"
                    />
                  </div>
                  <div>
                    <Label className="mb-1.5">Village / city</Label>
                    <Input
                      value={walkInVillage}
                      onChange={(e) => setWalkInVillage(e.target.value)}
                      placeholder="Location"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="mb-1.5">GSTIN (optional)</Label>
                    <Input
                      value={walkInGst}
                      onChange={(e) =>
                        setWalkInGst(e.target.value.toUpperCase())
                      }
                      placeholder="Optional"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-border bg-muted/30 p-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Items</span>
                <span>{bill.count}</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span className="text-muted-foreground">Taxable</span>
                <span>{formatINR(bill.taxable)}</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span className="text-muted-foreground">GST</span>
                <span>{formatINR(bill.gst)}</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span className="text-muted-foreground">Discount</span>
                <span className="text-success">−{formatINR(bill.discount)}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-border pt-2 font-semibold">
                <span>Grand total</span>
                <span>{formatINR(bill.grandTotal)}</span>
              </div>
              {previousOutstanding > 0 ? (
                <>
                  <div className="mt-2 flex justify-between text-xs">
                    <span className="text-muted-foreground">
                      Previous outstanding
                    </span>
                    <span className="text-warning">
                      {formatINR(previousOutstanding)}
                    </span>
                  </div>
                  <div className="mt-1 flex justify-between text-xs font-medium">
                    <span className="text-muted-foreground">
                      Total after this bill
                    </span>
                    <span className="text-warning">
                      {formatINR(projectedOutstanding)}
                    </span>
                  </div>
                </>
              ) : null}
            </div>
            <div>
              <Label className="mb-1.5">Payment mode</Label>
              <select
                className={fieldClass}
                value={paymentMode}
                onChange={(e) => {
                  const mode = e.target
                    .value as (typeof PAYMENT_MODES)[number];
                  setPaymentMode(mode);
                  if (mode === "Credit") {
                    setPaidAmount(0);
                  } else if (paidAmount === 0) {
                    setPaidAmount(Number(bill.grandTotal.toFixed(2)));
                  }
                }}
              >
                {PAYMENT_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label className="mb-1.5">Paid now (this bill)</Label>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={paidAmount}
                disabled={paymentMode === "Credit"}
                onChange={(e) =>
                  setPaidAmount(Math.max(0, Number(e.target.value) || 0))
                }
              />
              <p className="mt-1 text-[11px] text-muted-foreground">
                {paymentMode === "Credit"
                  ? "Credit mode records the full bill as outstanding. Collect later from the customer page."
                  : "Enter 0 to pay later. Remaining can be collected from the customer page."}
              </p>
              {selectedCustomer && pending > 0 ? (
                <p
                  className={`mt-1 text-[11px] ${
                    projectedOutstanding > selectedCustomer.creditLimit
                      ? "font-medium text-danger"
                      : "text-muted-foreground"
                  }`}
                >
                  Credit limit {formatINR(selectedCustomer.creditLimit)} · After
                  this bill {formatINR(projectedOutstanding)}
                  {projectedOutstanding > selectedCustomer.creditLimit
                    ? " — exceeds limit"
                    : ""}
                </p>
              ) : null}
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                This bill pending {formatINR(pending)}
              </span>
              {status !== "—" ? <StatusBadge value={status} /> : null}
            </div>
            <div>
              <Label className="mb-1.5">Remarks</Label>
              <textarea
                rows={2}
                className={fieldClass}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="secondary"
              onClick={() => setCheckoutOpen(false)}
              disabled={saving}
            >
              Back
            </Button>
            <Button onClick={submitSale} disabled={saving}>
              {saving ? "Placing…" : "Place order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const fieldClass = "field-control";
