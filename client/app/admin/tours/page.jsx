"use client";

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Edit, X, Check } from 'lucide-react';
import ImageUploader from '@/components/ui/ImageUploader';
import Skeleton from '@/components/ui/Skeleton';
import { adminGet, adminMutate } from '@/lib/admin-api';
import { queryKeys } from '@/lib/query-keys';

const categories = ['Scooter tours', 'Scooter rental', 'ATV tours', 'ATV rental', 'Hiking tours'];

const blank = {
  name: '',
  category: categories[0],
  summary: '',
  description: '',
  duration: '',
  price: '',
  imageUrl: '',
  isActive: true,
  isPopular: false,
};

export default function ToursAdminPage() {
  const queryClient = useQueryClient();
  const { data: rows = [], isPending: loading } = useQuery({
    queryKey: queryKeys.tours.all,
    queryFn: () => adminGet('/api/tours'),
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState(blank);

  const saveMutation = useMutation({
    mutationFn: ({ url, method, body }) => adminMutate(url, { method, body }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tours.all });
      setIsModalOpen(false);
    },
    onError: (err) => alert(err.message || 'Could not save tour'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => adminMutate(`/api/tours/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.tours.all }),
    onError: (err) => console.error(err),
  });

  const openModal = (row = null) => {
    if (row) {
      setEditing(row);
      setFormData({
        name: row.name || '',
        category: row.category || categories[0],
        summary: row.summary || '',
        description: row.description || '',
        duration: row.duration || '',
        price: row.price ?? '',
        imageUrl: row.imageUrl || '',
        isActive: row.isActive !== false,
        isPopular: Boolean(row.isPopular),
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
    const url = editing ? `/api/tours/${id}` : '/api/tours';
    saveMutation.mutate({
      url,
      method,
      body: { ...formData, price: Number(formData.price || 0) },
    });
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this tour?')) return;
    deleteMutation.mutate(id);
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-gray-900 uppercase italic">Tours</h1>
          <p className="text-gray-500 mt-2 font-medium">Manage tour catalog, pricing, and popularity flags.</p>
        </div>
        <button
          onClick={() => openModal()}
          className="bg-gray-900 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-orange-600 transition-all shadow-lg"
        >
          <Plus className="h-5 w-5" />
          Create Tour
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
              <Skeleton className="h-44 w-full rounded-none" />
              <div className="p-8 flex-1 space-y-4">
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-8 w-1/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-16 w-full" />
                <div className="flex justify-between pt-6 mt-6 border-t border-gray-50">
                  <Skeleton className="h-6 w-16 rounded-full" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </div>
            </div>
          ))
        ) : rows.length === 0 ? (
          <div className="col-span-full py-20 text-center text-gray-400 font-medium">No tours yet.</div>
        ) : (
          rows.map((tour) => {
            const id = tour.id || tour._id;
            return (
              <div key={id} className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden flex flex-col">
                {tour.imageUrl ? (
                  <div className="h-44 w-full relative overflow-hidden bg-gray-100">
                    <img src={tour.imageUrl} alt={tour.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                ) : null}
                <div className="p-8 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-black text-gray-900 uppercase italic leading-none">{tour.name}</h3>
                        {tour.isPopular ? (
                          <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[8px] font-black uppercase tracking-widest rounded-full">Popular</span>
                        ) : null}
                      </div>
                      <p className="text-[#ea580c] font-black text-2xl mt-2">${Number(tour.price || 0)}</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                        {tour.category} · {tour.duration || 'Flexible'} · {tour.totalBookings || 0} bookings
                      </p>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openModal(tour)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDelete(id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 font-medium flex-1">{tour.summary || tour.description || 'No summary'}</p>
                  <div className="flex items-center justify-between pt-6 mt-6 border-t border-gray-50">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${tour.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {tour.isActive ? 'Active' : 'Disabled'}
                    </span>
                    <span className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">{tour.slug}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl border border-gray-100 overflow-hidden">
            <div className="p-10 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
              <div>
                <h2 className="text-3xl font-black text-gray-900 uppercase italic">{editing ? 'Edit Tour' : 'New Tour'}</h2>
                <p className="text-gray-500 text-sm font-medium mt-1">Configure tour details and pricing.</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-900">
                <X className="h-6 w-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-10 max-h-[70vh] overflow-y-auto space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Name</label>
                  <input required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full h-12 px-4 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Category</label>
                  <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="w-full h-12 px-4 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-bold">
                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Duration</label>
                  <input value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} placeholder="3 hours" className="w-full h-12 px-4 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Price (USD)</label>
                  <input required type="number" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="w-full h-12 px-4 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-bold" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Summary</label>
                <input value={formData.summary} onChange={(e) => setFormData({ ...formData, summary: e.target.value })} className="w-full h-12 px-4 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-bold" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={4} className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-medium" />
              </div>
              <ImageUploader
                value={formData.imageUrl}
                onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                label="Tour Image"
                description="Upload a photo or paste a URL"
                previewHeight="h-36"
              />
              <div className="flex flex-col gap-4">
                <label className="flex items-center gap-3 text-sm font-bold text-gray-900">
                  <input type="checkbox" checked={formData.isActive} onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} />
                  Active
                </label>
                <label className="flex items-center gap-3 text-sm font-bold text-gray-900">
                  <input type="checkbox" checked={formData.isPopular} onChange={(e) => setFormData({ ...formData, isPopular: e.target.checked })} />
                  Mark as popular
                </label>
              </div>
              <div className="flex justify-end gap-4 pt-4 border-t border-gray-50">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Discard</button>
                <button type="submit" className="px-10 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-orange-600 flex items-center gap-2">
                  <Check className="h-4 w-4" />
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
