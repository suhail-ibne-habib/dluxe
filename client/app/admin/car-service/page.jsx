"use client";

import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { RecordTable } from "@/components/admin/record-table";
import { useList } from "@/components/admin/use-list";
import { formatUsd } from "@/lib/currency";

const statuses = ["Inquiry", "Confirmed", "Cancelled"];

export default function CarServiceRequestsPage() {
  const { rows, loading, reload } = useList("/api/car-service/requests");
  const [savingId, setSavingId] = useState(null);

  async function updateStatus(id, status) {
    setSavingId(id);
    try {
      await api.put(`/api/car-service/requests/${id}`, { status });
      toast.success("Request updated");
      reload();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update the request");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <RecordTable
      loading={loading}
      rows={rows}
      empty="No car service requests."
      columns={[
        { key: "car", header: "Vehicle", cell: (row) => row.vehicleName },
        { key: "guest", header: "Guest", cell: (row) => row.name || row.email },
        { key: "pickup", header: "Pickup", cell: (row) => row.pickupLocation || "—" },
        { key: "dropoff", header: "Drop-off", cell: (row) => row.dropoffLocation || "—" },
        { key: "when", header: "When", cell: (row) => `${row.serviceDate || "—"} ${row.serviceTime || ""}`.trim() },
        { key: "hours", header: "Hours", cell: (row) => row.hours || "—" },
        { key: "total", header: "Estimate", cell: (row) => formatUsd(row.estimatedTotal || 0) },
        {
          key: "status",
          header: "Status",
          cell: (row) => (
            <select
              className="h-8 rounded-md border bg-transparent px-2 text-sm"
              value={row.status}
              disabled={savingId === row.id}
              onChange={(event) => updateStatus(row.id, event.target.value)}
            >
              {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          ),
        },
      ]}
    />
  );
}
