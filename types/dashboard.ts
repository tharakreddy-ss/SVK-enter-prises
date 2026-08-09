export type MaterialCategory =
  | "Cement"
  | "Iron"
  | "Fertilizer"
  | "Sand"
  | "Bricks"
  | "Pipes"
  | "Paint"
  | "Hardware"
  | (string & {});

export type UserRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "MANAGER"
  | "SALES_EXECUTIVE";

export interface CatalogCategory {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export interface CatalogSubCategory {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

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
  categoryId?: string;
  subCategoryId?: string;
  subCategory?: string;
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

/** Public website quote / contact enquiries (mock-backed) */
export type WebEnquiryStatus = "New" | "Contacted" | "Quoted" | "Closed";

export interface WebEnquiryLine {
  materialId: string;
  materialName: string;
  sku: string;
  unit: string;
  quantity: number;
}

export interface WebEnquiry {
  id: string;
  reference: string;
  name: string;
  phone: string;
  email?: string;
  village?: string;
  message: string;
  lines: WebEnquiryLine[];
  status: WebEnquiryStatus;
  source: "contact" | "quote" | "product";
  createdAt: string;
  updatedAt: string;
}

/** Customer website material orders — mapped into Admin / Super Admin portals */
export type WebOrderStatus =
  | "New"
  | "Confirmed"
  | "Preparing"
  | "Ready"
  | "Dispatched"
  | "Completed"
  | "Cancelled";

export interface WebOrderLine {
  materialId: string;
  materialName: string;
  sku: string;
  unit: string;
  quantity: number;
  unitPrice: number;
}

export interface WebOrder {
  id: string;
  reference: string;
  customerId: string;
  customerName: string;
  phone: string;
  village?: string;
  address?: string;
  notes: string;
  lines: WebOrderLine[];
  status: WebOrderStatus;
  estimateTotal: number;
  createdAt: string;
  updatedAt: string;
  /** Links staff portal fulfillment */
  portalHref?: string;
}

export type InventoryCategory = string;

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

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  email: string;
  gst: string;
  address: string;
  contactPerson: string;
  status: "Active" | "Inactive";
  avatarColor: string;
  notes?: string;
  createdAt: string;
}

export interface SupplierOrder {
  id: string;
  orderNumber: string;
  supplierId: string;
  materialId: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  status: "Ordered" | "Received" | "Cancelled";
  orderedAt: string;
  receivedAt?: string;
  notes?: string;
  createdBy: string;
}

export interface ReceivedStock {
  id: string;
  receiptNumber: string;
  orderId: string;
  supplierId: string;
  materialId: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  receivedAt: string;
  receivedBy: string;
  notes?: string;
}

/** HR / payroll staff (distinct from login AppUser accounts) */
export type StaffWorkType = "Monthly" | "Weekly" | "Daily" | "Hourly";
export type StaffStatus = "Active" | "Inactive" | "On Leave";

export interface StaffMember {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: string;
  department: string;
  workType: StaffWorkType;
  /** Base pay for the work period (monthly salary / weekly wage / daily / hourly rate) */
  basicSalary: number;
  allowances: number;
  deductions: number;
  joinDate: string;
  lastPaidDate: string;
  status: StaffStatus;
  avatarColor: string;
  bankAccount?: string;
  pan?: string;
  address?: string;
  notes?: string;
}
