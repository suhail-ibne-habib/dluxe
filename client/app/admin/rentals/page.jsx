"use client";

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, RefreshCcw } from 'lucide-react';
import Skeleton from '@/components/ui/Skeleton';
import { adminGet, adminMutate } from '@/lib/admin-api';
import { queryKeys } from '@/lib/query-keys';

const STATUSES = ['Inquiry', 'Confirmed', 'Cancelled'];

function RequestTableSkeleton({ cols }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-50/50 border-b border-gray-200">
            {Array.from({ length: cols }).map((_, i) => (
              <th key={i} className="px-6 py-4"><Skeleton className="h-3 w-16" /></th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {Array.from({ length: 6 }).map((_, i) => (
            <tr key={i}>
              {Array.from({ length: cols }).map((_, j) => (
                <td key={j} className="px-6 py-5"><Skeleton className="h-4 w-full max-w-[100px]" /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function RentalRequestsPage() {
  const queryClient = useQueryClient();
  const { data: rows = [], isPending: loading } = useQuery({
    queryKey: queryKeys.rentals.all,
    queryFn: () => adminGet('/api/rental-requests'),
  });
  const [savingId, setSavingId] = useState(null);

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) =>
      adminMutate(`/api/rental-requests/${id}`, { method: 'PUT', body: { status } }),
    onMutate: ({ id }) => setSavingId(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.rentals.all }),
    onSettled: () => setSavingId(null),
    onError: () => console.error('Failed to update rental request'),
  });

  const updateStatus = (id, status) => {
    statusMutation.mutate({ id, status });
  };

  const refreshRows = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.rentals.all });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Rental Requests</h1>
          <p className="text-gray-500 mt-1">Track car rental inquiries and confirmation status.</p>
        </div>
        <button
          onClick={refreshRows}
          className="px-5 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-50 flex items-center gap-2"
        >
          <RefreshCcw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
        {loading ? (
          <RequestTableSkeleton cols={6} />
        ) : rows.length === 0 ? (
          <div className="p-16 text-center text-gray-400 font-medium">No rental requests.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-200">
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Car</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Guest</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Pickup / Return</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Flight / Stay</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((row) => {
                  const id = row.id || row._id;
                  return (
                    <tr key={id} className="hover:bg-gray-50/80">
                      <td className="px-6 py-5 font-bold text-gray-900">{row.carName}</td>
                      <td className="px-6 py-5">
                        <div className="font-bold text-gray-900">{row.name || '—'}</div>
                        <div className="text-xs text-gray-400">{row.email || row.phone || ''}</div>
                      </td>
                      <td className="px-6 py-5 text-sm">
                        <div>{row.pickupLocation} → {row.returnLocation}</div>
                        <div className="text-xs text-gray-400 mt-1">
                          {row.pickupDate}{row.pickupTime ? ` ${row.pickupTime}` : ''} → {row.returnDate}{row.returnTime ? ` ${row.returnTime}` : ''}
                        </div>
                      </td>
                      <td className="px-6 py-5 text-sm">
                        <div className="font-medium">{row.flightNumber}</div>
                        <div className="text-xs text-gray-400">{row.placeOfStay}</div>
                      </td>
                      <td className="px-6 py-5">
                        <select
                          value={row.status}
                          disabled={savingId === id}
                          onChange={(e) => updateStatus(id, e.target.value)}
                          className={`text-[11px] font-black px-3 py-1.5 rounded-full border cursor-pointer outline-none ${
                            row.status === 'Confirmed'
                              ? 'bg-green-50 text-green-700 border-green-200'
                              : row.status === 'Cancelled'
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-orange-50 text-orange-700 border-orange-200'
                          }`}
                        >
                          {STATUSES.map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-5 text-xs text-gray-400 font-bold uppercase">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5" />
                          {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '—'}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}