"use client";

import { useState } from "react";
import Link from "next/link";
import { ModuleHeader } from "@/components/layout/module-header";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { KpiDetailDialog } from "@/components/dashboard/kpi-detail-dialog";
import { DashboardCharts } from "@/components/dashboard/dashboard-charts";
import { RecentActivities } from "@/components/dashboard/recent-activities";
import { Button } from "@/components/ui/button";
import type { DashboardAnalytics } from "@/services/dashboard-analytics.service";
import type { ManagedUser } from "@/services/admin.service";
import type { KpiCardData } from "@/types/dashboard";

type Props = {
  analytics: DashboardAnalytics;
  recentAdmins: ManagedUser[];
};

export function SuperAdminDashboard({ analytics, recentAdmins }: Props) {
  const [selectedKpi, setSelectedKpi] = useState<KpiCardData | null>(null);

  return (
    <div className="module-page">
      <ModuleHeader
        title="Super Admin Dashboard"
        description="System-wide control for SVK Enterprises — admins, access, and trading operations."
        breadcrumbs={[
          { label: "Super Admin" },
          { label: "Dashboard" },
        ]}
      />

      <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        {analytics.kpis.map((kpi, index) => (
          <KpiCard
            key={kpi.id}
            data={kpi}
            index={index}
            onClick={() => setSelectedKpi(kpi)}
          />
        ))}
      </section>

      <div className="mb-6 grid gap-6 xl:grid-cols-[1fr_320px]">
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Trading Overview
          </h2>
          <DashboardCharts data={analytics} />
        </div>

        <aside className="space-y-4">
          <div className="card-3d card-3d-static p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold tracking-tight">
                Recent Admins
              </h3>
              <Link href="/super-admin/admins">
                <Button variant="ghost" size="sm">
                  View all
                </Button>
              </Link>
            </div>
            <ul className="space-y-3">
              {recentAdmins.length === 0 ? (
                <li className="text-sm text-muted-foreground">
                  No admin accounts yet. Create one to get started.
                </li>
              ) : (
                recentAdmins.map((u) => (
                  <li key={u.id} className="flex items-center gap-3">
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold text-white"
                      style={{ backgroundColor: u.avatarColor }}
                    >
                      {u.name.charAt(0)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {u.name}
                      </span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {u.email}
                      </span>
                    </span>
                    <span
                      className={
                        u.isActive
                          ? "text-[10px] font-semibold text-success"
                          : "text-[10px] font-semibold text-muted-foreground"
                      }
                    >
                      {u.isActive ? "Active" : "Off"}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>
          <RecentActivities activities={analytics.activities.slice(0, 6)} />
        </aside>
      </div>

      <KpiDetailDialog
        kpi={selectedKpi}
        analytics={analytics}
        open={!!selectedKpi}
        onClose={() => setSelectedKpi(null)}
      />
    </div>
  );
}
