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
  pricePerHour: z.coerce.number().min(0, "Hourly rate is required"),
  seats: z.coerce.number().min(1, "Seats are required"),
  chairType: z.string().optional(),
  exteriorColor: z.string().optional(),
  summary: z.string().optional(),
  imageUrl: z.string().optional(),
  isActive: z.boolean(),
});

const blank = {
  name: "",
  pricePerHour: 0,
  seats: 5,
  chairType: "",
  exteriorColor: "",
  summary: "",
  imageUrl: "",
  isActive: true,
};

export default function CarServiceVehiclesPage() {
  const { rows, loading, reload } = useList("/api/car-service/vehicles");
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
      pricePerHour: Number(editing.pricePerHour || 0),
      seats: Number(editing.seats || 5),
      chairType: editing.chairType || "",
      exteriorColor: editing.exteriorColor || "",
      summary: editing.summary || "",
      imageUrl: editing.imageUrl || "",
      isActive: Boolean(editing.isActive),
    });
  }, [editing, form]);

  async function onSubmit(values) {
    try {
      if (editing === "new") await api.post("/api/car-service/vehicles", values);
      else await api.put(`/api/car-service/vehicles/${editing.id}`, values);
      toast.success(editing === "new" ? "Vehicle created" : "Vehicle updated");
      setEditing(null);
      reload();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save the vehicle");
    }
  }

  async function remove(id) {
    if (!confirm("Delete this vehicle?")) return;
    try {
      await api.delete(`/api/car-service/vehicles/${id}`);
      toast.success("Vehicle deleted");
      reload();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete the vehicle");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end"><Button onClick={() => setEditing("new")}>Add vehicle</Button></div>
      <RecordTable
        loading={loading}
        rows={rows}
        empty="No car service vehicles."
        columns={[
          { key: "name", header: "Vehicle", cell: (row) => row.name },
          { key: "rate", header: "Per hour", cell: (row) => `$${Number(row.pricePerHour || 0).toLocaleString()}` },
          { key: "seats", header: "Seats", cell: (row) => row.seats },
          { key: "color", header: "Color", cell: (row) => row.exteriorColor || "—" },
          { key: "active", header: "Active", cell: (row) => row.isActive ? "Yes" : "No" },
          { key: "actions", header: "", className: "text-right", cell: (row) => <RowActions onEdit={() => setEditing(row)} onDelete={() => remove(row.id)} /> },
        ]}
      />
      <EditSheet open={!!editing} title={editing === "new" ? "Add vehicle" : "Edit vehicle"} description="Shown on the public Car Service page with hourly rates." className="data-[side=right]:sm:max-w-xl" onClose={() => setEditing(null)}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-3">
          <Field label="Name" error={form.formState.errors.name?.message}><Input {...form.register("name")} /></Field>
          <Field label="Price per hour (USD)" error={form.formState.errors.pricePerHour?.message}><Input type="number" step="0.01" {...form.register("pricePerHour")} /></Field>
          <Field label="Seating capacity" error={form.formState.errors.seats?.message}><Input type="number" {...form.register("seats")} /></Field>
          <Field label="Chair type"><Input {...form.register("chairType")} placeholder="Leather captain seats" /></Field>
          <Field label="Exterior color"><Input {...form.register("exteriorColor")} placeholder="Black" /></Field>
          <Field label="Short summary"><Input {...form.register("summary")} /></Field>
          <ImageUploadField label="Vehicle image" value={form.watch("imageUrl")} onChange={(url) => form.setValue("imageUrl", url)} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...form.register("isActive")} /> Active</label>
          <Button type="submit" disabled={form.formState.isSubmitting}>Save changes</Button>
        </form>
      </EditSheet>
    </div>
  );
}
