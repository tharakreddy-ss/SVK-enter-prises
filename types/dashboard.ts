export type MaterialCategory =
  | "Cement"
  | "Iron"
  | "Fertilizer"
  | "Sand"
  | "Bricks"
  | "Pipes"
  | "Paint"
  | "Hardware";

export type UserRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "MANAGER"
  | "SALES_EXECUTIVE";

export interface Customer {
  id: string;
  name: string;
  phone: string;
  village: string;
  gst: string;
  totalPurchased: number;
  paidAmount: number;
  pendingAmount: number;
  lastPaymentDate: string;
  avatarColor: string;
  status: "Active" | "Inactive" | "Credit Hold";
  creditLimit: number;
  address: string;
  email: string;
}

export interface Material {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: MaterialCategory;
  purchasePrice: number;
  sellingPrice: number;
  /** Actual / opening stock */
  openingStock: number;
  /** Baseline sold qty entered manually (invoices add on top) */
  recordedSoldStock: number;
  /** Cached on-hand; prefer computed remaining from sales in services */
  stock: number;
  minStock: number;
  unit: string;
  status: "Active" | "Inactive";
  imageEmoji: string;
  gstPercent: number;
  supplier: string;
  supplierPhone?: string;
  supplierAddress?: string;
  lastUpdated: string;
  lastUpdatedBy?: string;
  description?: string;
  notes?: string;
  imageUrl?: string;
  imageName?: string;
  imageSize?: number;
}

export type InventoryCategory = "Cement" | "Iron" | "Fertilizer";

export interface MaterialInventoryRow extends Material {
  actualStock: number;
  soldStock: number;
  remainingStock: number;
  profitPerUnit: number;
  purchaseValue: number;
  sellingValue: number;
  totalProfit: number;
  stockStatus: "Healthy" | "Low" | "Out";
}

export interface Sale {
  id: string;
  invoiceNumber: string;
  customerId: string;
  materialId: string;
  date: string;
  quantity: number;
  purchasePrice: number;
  sellingPrice: number;
  gstPercent: number;
  /** Line discount in INR */
  discount: number;
  paid: number;
  pending: number;
  createdBy: string;
  status: "Paid" | "Partial" | "Unpaid";
  /** Cash | UPI | Bank Transfer | Cheque | Credit */
  paymentMode?: string;
  remarks?: string;
}

export interface LedgerEntry {
  id: string;
  customerId: string;
  saleId?: string;
  type: "Invoice" | "Payment" | "Adjustment";
  description: string;
  debit: number;
  credit: number;
  balance: number;
  date: string;
  createdBy: string;
  paymentType?: string;
  referenceNumber?: string;
}

export interface PriceUpdate {
  id: string;
  materialId: string;
  oldPurchase: number;
  newPurchase: number;
  oldSell: number;
  newSell: number;
  changedAt: string;
  updatedBy: string;
  reason: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: "Active" | "Inactive";
  lastLogin: string;
  permissions: string[];
  avatarColor: string;
}

export interface Activity {
  id: string;
  type:
    | "customer"
    | "price"
    | "ledger"
    | "invoice"
    | "payment"
    | "stock"
    | "user"
    | "settings";
  message: string;
  timestamp: string;
  user: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  type: "payment" | "stock" | "task" | "info";
  time: string;
  read: boolean;
}

export interface KpiCardData {
  id: string;
  label: string;
  value: number;
  format: "currency" | "number";
  yesterdayValue: number;
  changePercent: number;
  sparkline: number[];
  icon: string;
  tone: "primary" | "success" | "warning" | "danger" | "neutral";
}
