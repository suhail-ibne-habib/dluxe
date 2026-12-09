"use client";

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Edit, X } from 'lucide-react';
import ImageUploader from '@/components/ui/ImageUploader';
import Skeleton from '@/components/ui/Skeleton';
import { adminGet, adminMutate } from '@/lib/admin-api';
import { queryKeys } from '@/lib/query-keys';

const blank = {
  name: '',
  category: '',
  seats: 4,
  transmission: 'Automatic',
  pricePerDay: '',
  imageUrl: '',
  isActive: true,
};

export default function RentalCarsAdminPage() {
  const queryClient = useQueryClient();
  const { data: rows = [], isPending: loading } = useQuery({
    queryKey: queryKeys.rentalCars.all,
    queryFn: () => adminGet('/api/rental-cars'),
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState(blank);

  const saveMutation = useMutation({
    mutationFn: ({ url, method, body }) => adminMutate(url, { method, body }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.rentalCars.all });
      setIsModalOpen(false);
    },
    onError: (err) => alert(err.message || 'Could not save car'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => adminMutate(`/api/rental-cars/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.rentalCars.all }),
    onError: (err) => console.error(err),
  });

  const openModal = (row = null) => {
    if (row) {
      setEditing(row);
      setFormData({
        name: row.name || '',
        category: row.category || '',
        seats: row.seats || 4,
        transmission: row.transmission || 'Automatic',
        pricePerDay: row.pricePerDay ?? '',
        imageUrl: row.imageUrl || '',
        isActive: row.isActive !== false,
      });
    } else {
      setEditing(null);
      setFormData(blank);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const id = editing?.id || editing?._id;
    const method = editing ? 'PUT' : 'POST';
    const url = editing ? `/api/rental-cars/${id}` : '/api/rental-cars';
    saveMutation.mutate({
      url,
      method,
      body: {
        ...formData,
        seats: Number(formData.seats || 4),
        pricePerDay: Number(formData.pricePerDay || 0),
      },
    });
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this rental car?')) return;
    deleteMutation.mutate(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Rental Cars</h1>
          <p className="text-gray-500 mt-1">Catalog of vehicles available for rental requests.</p>
        </div>
        <button
          onClick={() => openModal()}
          className="bg-gray-900 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-orange-600 transition-all"
        >
          <Plus className="h-5 w-5" />
          Add Car
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-xs uppercase tracking-wider">
                <th className="p-4 font-semibold">Car</th>
                <th className="p-4 font-semibold">Category</th>
                <th className="p-4 font-semibold">Seats</th>
                <th className="p-4 font-semibold">Price / Day</th>
                <th className="p-4 font-semibold">Active</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-12 w-12 rounded-lg shrink-0" />
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-20" />
                        </div>
                      </div>
                    </td>
                    <td className="p-4"><Skeleton className="h-4 w-20" /></td>
                    <td className="p-4"><Skeleton className="h-4 w-8" /></td>
                    <td className="p-4"><Skeleton className="h-4 w-16" /></td>
                    <td className="p-4"><Skeleton className="h-6 w-14 rounded-full" /></td>
                    <td className="p-4 text-right flex justify-end gap-1">
                      <Skeleton className="h-8 w-8 rounded-lg" />
                      <Skeleton className="h-8 w-8 rounded-lg" />
                    </td>
                  </tr>
                ))
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-16 text-center text-gray-400 font-medium">No rental cars yet.</td>
                </tr>
              ) : rows.map((row) => {
                const id = row.id || row._id;
                return (
                  <tr key={id} className="hover:bg-gray-50">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {row.imageUrl ? (
                          <img src={row.imageUrl} alt="" className="w-12 h-12 rounded-lg object-cover bg-gray-100" />
                        ) : null}
                        <div>
                          <div className="font-bold text-gray-900">{row.name}</div>
                          <div className="text-xs text-gray-400">{row.transmission}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-gray-600">{row.category || '—'}</td>
                    <td className="p-4 text-gray-600">{row.seats}</td>
                    <td className="p-4 font-bold text-[#ea580c]">${Number(row.pricePerDay || 0).toLocaleString()}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${row.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {row.isActive ? 'Active' : 'Off'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button onClick={() => openModal(row)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDelete(id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-2xl overflow-hidden">
            <div className="p-8 border-b border-gray-50 flex justify-between items-center">
              <h2 className="text-2xl font-black text-gray-900 uppercase italic">{editing ? 'Edit Car' : 'Add Car'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-900">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-5 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Name</label>
                  <input required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full h-12 px-4 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Category</label>
                  <input value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} placeholder="SUV, Compact..." className="w-full h-12 px-4 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Seats</label>
                  <input type="number" value={formData.seats} onChange={(e) => setFormData({ ...formData, seats: e.target.value })} className="w-full h-12 px-4 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Transmission</label>
                  <input value={formData.transmission} onChange={(e) => setFormData({ ...formData, transmission: e.target.value })} className="w-full h-12 px-4 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Price / Day (USD)</label>
                  <input type="number" value={formData.pricePerDay} onChange={(e) => setFormData({ ...formData, pricePerDay: e.target.value })} className="w-full h-12 px-4 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-bold" />
                </div>
              </div>
              <ImageUploader
                value={formData.imageUrl}
                onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                label="Car Image"
                description="Upload a photo or paste a URL"
                previewHeight="h-36"
              />
              <label className="flex items-center gap-3 text-sm font-bold text-gray-900">
                <input type="checkbox" checked={formData.isActive} onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} />
                Active in catalog
              </label>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 text-xs font-black uppercase tracking-widest text-gray-400">Discard</button>
                <button type="submit" className="px-8 py-3 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-orange-600">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
