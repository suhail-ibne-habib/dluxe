"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EditSheet } from "@/components/admin/edit-sheet";
import { Field, RowActions } from "@/components/admin/fields";
import { RecordTable } from "@/components/admin/record-table";
import { useList } from "@/components/admin/use-list";
import { ImageUploadField } from "@/components/admin/image-upload-field";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  pricePerDay: z.coerce.number().min(0, "Daily rate is required"),
  transmission: z.string().min(2, "Transmission is required"),
  seats: z.coerce.number().min(1, "Seats are required"),
  imageUrl: z.string().optional(),
  isActive: z.boolean(),
});

const blank = {
  name: "",
  pricePerDay: 0,
  transmission: "Automatic",
  seats: 5,
  imageUrl: "",
  isActive: true,
};

export default function RentalCarsAdminPage() {
  const { rows, loading, reload } = useList("/api/rental-cars");
  const [editing, setEditing] = useState(null);
  const form = useForm({ resolver: zodResolver(schema), defaultValues: blank });

  useEffect(() => {
    if (!editing) return;
    if (editing === "new") {
      form.reset(blank);
      return;
    }
    form.reset({
      name: editing.name || "",
      pricePerDay: Number(editing.pricePerDay || 0),
      transmission: editing.transmission || "Automatic",
      seats: Number(editing.seats || 5),
      imageUrl: editing.imageUrl || "",
      isActive: Boolean(editing.isActive),
    });
  }, [editing, form]);

  async function onSubmit(values) {
    try {
      if (editing === "new") await api.post("/api/rental-cars", values);
      else await api.put(`/api/rental-cars/${editing.id}`, values);
      toast.success(editing === "new" ? "Car created" : "Car updated");
      setEditing(null);
      reload();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save the car");
    }
  }

  async function remove(id) {
    if (!confirm("Delete this rental car?")) return;
    try {
      await api.delete(`/api/rental-cars/${id}`);
      toast.success("Car deleted");
      reload();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete the car");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end"><Button onClick={() => setEditing("new")}>Add rental car</Button></div>
      <RecordTable
        loading={loading}
        rows={rows}
        empty="No rental cars."
        columns={[
          { key: "name", header: "Car", cell: (row) => row.name },
          { key: "rate", header: "Per day", cell: (row) => `€${Number(row.pricePerDay || 0).toLocaleString()}` },
          { key: "seats", header: "Seats", cell: (row) => row.seats },
          { key: "gear", header: "Transmission", cell: (row) => row.transmission },
          { key: "active", header: "Active", cell: (row) => row.isActive ? "Yes" : "No" },
          { key: "actions", header: "", className: "text-right", cell: (row) => <RowActions onEdit={() => setEditing(row)} onDelete={() => remove(row.id)} /> },
        ]}
      />
      <EditSheet open={!!editing} title={editing === "new" ? "Add rental car" : "Edit rental car"} description="These cars appear after guests search on the Car Rental page." className="data-[side=right]:sm:max-w-xl" onClose={() => setEditing(null)}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-3">
          <Field label="Name" error={form.formState.errors.name?.message}><Input {...form.register("name")} /></Field>
          <Field label="Price per day" error={form.formState.errors.pricePerDay?.message}><Input type="number" step="0.01" {...form.register("pricePerDay")} /></Field>
          <Field label="Transmission" error={form.formState.errors.transmission?.message}>
            <select {...form.register("transmission")} className="h-9 w-full rounded-md border bg-transparent px-3 text-sm">
              <option>Automatic</option>
              <option>Manual</option>
            </select>
          </Field>
          <Field label="Seats" error={form.formState.errors.seats?.message}><Input type="number" {...form.register("seats")} /></Field>
          <ImageUploadField label="Car image" value={form.watch("imageUrl")} onChange={(url) => form.setValue("imageUrl", url)} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...form.register("isActive")} /> Active</label>
          <Button type="submit" disabled={form.formState.isSubmitting}>Save changes</Button>
        </form>
      </EditSheet>
    </div>
  );
}
