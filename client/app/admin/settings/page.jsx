"use client";

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminGet, adminMutate } from '@/lib/admin-api';
import { queryKeys } from '@/lib/query-keys';
import Skeleton from '@/components/ui/Skeleton';
import LoadingViewer from '@/components/ui/LoadingViewer';

const defaultSettings = {
  smtp_host: '',
  smtp_port: '',
  smtp_user: '',
  smtp_pass: '',
  smtp_pass_configured: false,
  smtp_secure: 'true',
  mail_from: '',
  whatsapp_number: '',
  contact_email: '',
};

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState(defaultSettings);
  const [message, setMessage] = useState('');

  const { data, isPending } = useQuery({
    queryKey: queryKeys.settings,
    queryFn: () => adminGet('/api/settings'),
  });

  useEffect(() => {
    if (data) {
      setSettings((prev) => ({
        ...prev,
        ...data,
        smtp_pass: '',
      }));
    }
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: (body) => adminMutate('/api/settings', { method: 'PUT', body }),
    onSuccess: () => {
      setMessage('Settings saved successfully!');
      queryClient.invalidateQueries({ queryKey: queryKeys.settings });
    },
    onError: () => {
      setMessage('Error saving settings.');
    },
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage('');
    saveMutation.mutate(settings);
  };

  if (isPending) {
    return (
      <LoadingViewer
        isPending
        skeleton={
          <div className="max-w-4xl mx-auto space-y-6 p-4">
            <Skeleton className="h-9 w-64" />
            <Skeleton className="h-[28rem] w-full rounded-xl" />
          </div>
        }
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">System Settings</h1>
      </div>

      {message && (
        <div className={`p-4 rounded mb-6 ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-100">
        
        {/* Contact info setting */}
        <div className="p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Contact Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Number</label>
                <input
                    type="text"
                    name="whatsapp_number"
                    value={settings.whatsapp_number}
                    onChange={handleChange}
                    placeholder="+590 690 69 50 79"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ea580c] focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">Include country code (e.g. +590)</p>
                </div>
                <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reservations Email</label>
                <input
                    type="email"
                    name="contact_email"
                    value={settings.contact_email || ''}
                    onChange={handleChange}
                    placeholder="reservations@yourdomain.com"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ea580c] focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">Shown on booking pages. Leave blank to hide it.</p>
                </div>
            </div>
            <div className="mt-6 rounded-lg bg-gray-50 border border-gray-100 p-4 text-sm text-gray-600">
              <p className="font-semibold text-gray-900 mb-2">Edit site content yourself</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Reservations email and WhatsApp: this Settings page</li>
                <li>Service packages and prices: Admin → Packages</li>
                <li>Airports and locations: Admin → Airport VIP</li>
                <li>Airport page copy: Admin → Pages</li>
                <li>Reviews: Admin → Testimonials</li>
              </ul>
            </div>
        </div>

        {/* Mail Mailer setting */}
        <div className="p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">SMTP Email Configuration</h2>
            <p className="text-sm text-gray-500 mb-6">These settings override the .env defaults for the mailing system.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">SMTP Host</label>
                <input
                    type="text"
                    name="smtp_host"
                    value={settings.smtp_host}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ea580c] focus:border-transparent"
                    placeholder="smtp.gmail.com"
                />
                </div>
                <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">SMTP Port</label>
                <input
                    type="text"
                    name="smtp_port"
                    value={settings.smtp_port}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ea580c] focus:border-transparent"
                    placeholder="465"
                />
                </div>
                <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">SMTP Username</label>
                <input
                    type="text"
                    name="smtp_user"
                    value={settings.smtp_user}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ea580c] focus:border-transparent"
                    placeholder="user@example.com"
                />
                </div>
                <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">SMTP Password / App Password</label>
                <input
                    type="password"
                    name="smtp_pass"
                    value={settings.smtp_pass}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ea580c] focus:border-transparent"
                    placeholder={settings.smtp_pass_configured ? 'Leave blank to keep current password' : '••••••••••••'}
                />
                {settings.smtp_pass_configured && (
                  <p className="mt-1 text-xs text-gray-500">A password is already saved. Enter a new one only to replace it.</p>
                )}
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">From Name & Email</label>
                <input
                    type="text"
                    name="mail_from"
                    value={settings.mail_from}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ea580c] focus:border-transparent"
                    placeholder="&quot;D'LUXE&quot; <no-reply@dluxe.com>"
                />
                </div>
                <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Use Secure Connection (SSL/TLS)</label>
                <select
                    name="smtp_secure"
                    value={settings.smtp_secure}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ea580c] focus:border-transparent"
                >
                    <option value="true">Yes (True)</option>
                    <option value="false">No (False)</option>
                </select>
                </div>
            </div>
        </div>

        <div className="p-6 bg-gray-50 flex justify-end">
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="px-6 py-2 bg-[#ea580c] text-white rounded-lg hover:bg-orange-700 disabled:opacity-50"
          >
            {saveMutation.isPending ? 'Saving...' : 'Save Settings'}
          </button>
        </div>

      </form>
    </div>
  );
}