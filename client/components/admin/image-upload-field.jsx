"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/admin/fields";
import { API_BASE_URL } from "@/lib/api";
import { absoluteUrl } from "@/lib/media";

const SESSION_KEY = "dluxe_session";

export function ImageUploadField({ label = "Image", value = "", onChange, error }) {
  const [uploading, setUploading] = useState(false);

  async function onFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const token = typeof window !== "undefined" ? localStorage.getItem(SESSION_KEY) || "" : "";
      const res = await fetch(`${API_BASE_URL}/uploads`, {
        method: "POST",
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Upload failed");
      onChange(data.url);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <Field label={label} error={error}>
      <div className="grid gap-2">
        <Input
          value={value || ""}
          onChange={(event) => onChange(event.target.value)}
          placeholder="https:// or upload a file"
        />
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex h-7 cursor-pointer items-center rounded-lg border border-border bg-background px-2.5 text-[0.8rem] font-medium hover:bg-muted">
            <input type="file" accept="image/*" className="hidden" onChange={onFileChange} disabled={uploading} />
            {uploading ? "Uploading..." : "Upload from computer"}
          </label>
          {value ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
              Clear
            </Button>
          ) : null}
        </div>
        {value ? (
          <img src={absoluteUrl(value)} alt="" className="mt-1 h-28 w-full rounded-md border object-cover" />
        ) : null}
      </div>
    </Field>
  );
}
