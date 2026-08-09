import { mockDb } from "@/lib/mock-db";
import { getMaterialById } from "@/lib/mock-api/materials";
import {
  enquirySubmitSchema,
  type EnquirySubmitInput,
} from "@/lib/validations/enquiry";
import type { WebEnquiry, WebEnquiryStatus } from "@/types/dashboard";

function nextReference() {
  const n = mockDb.enquiries.length + 1;
  return `ENQ-${String(n).padStart(4, "0")}`;
}

export function createEnquiry(raw: EnquirySubmitInput): WebEnquiry {
  const data = enquirySubmitSchema.parse(raw);
  const lines = data.lines.map((line) => {
    const material = getMaterialById(line.materialId);
    if (!material || material.status !== "Active") {
      throw new Error("One or more materials are unavailable");
    }
    return {
      materialId: material.id,
      materialName: material.name,
      sku: material.sku,
      unit: material.unit,
      quantity: line.quantity,
    };
  });

  const now = new Date().toISOString();
  const enquiry: WebEnquiry = {
    id: `enq-${Date.now().toString(36)}`,
    reference: nextReference(),
    name: data.name.trim(),
    phone: data.phone.trim(),
    email: data.email?.trim() || undefined,
    village: data.village?.trim() || undefined,
    message: data.message.trim(),
    lines,
    status: "New",
    source: data.source,
    createdAt: now,
    updatedAt: now,
  };

  mockDb.enquiries = [enquiry, ...mockDb.enquiries];
  mockDb.notifications = [
    {
      id: `n-enq-${enquiry.id}`,
      title: `New web enquiry ${enquiry.reference}`,
      body: `${enquiry.name} · ${enquiry.phone}${
        lines.length ? ` · ${lines.length} item(s)` : ""
      }`,
      type: "task",
      time: "Just now",
      read: false,
    },
    ...mockDb.notifications,
  ];

  return enquiry;
}

export function listEnquiries() {
  return [...mockDb.enquiries].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export function getEnquiryByReference(reference: string) {
  const ref = reference.trim().toUpperCase();
  return (
    mockDb.enquiries.find((e) => e.reference.toUpperCase() === ref) ?? null
  );
}

export function findEnquiriesByPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return mockDb.enquiries
    .filter((e) => e.phone.replace(/\D/g, "").endsWith(digits.slice(-10)))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function updateEnquiryStatus(id: string, status: WebEnquiryStatus) {
  const row = mockDb.enquiries.find((e) => e.id === id);
  if (!row) throw new Error("Enquiry not found");
  row.status = status;
  row.updatedAt = new Date().toISOString();
  mockDb.enquiries = [...mockDb.enquiries];
  return row;
}
