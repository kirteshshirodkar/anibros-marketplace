
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ExternalLink,
  ImagePlus,
  Loader2,
  Save,
  Store,
  AlertCircle,
  Sparkles,
} from "lucide-react";

interface StoreData {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  status: "ACTIVE" | "SUSPENDED";
  createdAt: string;
  updatedAt: string;
}

interface StoreFormData {
  name: string;
  slug: string;
  description: string;
  logo: string;
}

const inputClass =
  "w-full rounded-xl border border-[#E4DFD4] bg-[#F8F6F0] px-4 py-3 text-sm text-[#292923] outline-none transition placeholder:text-[#AAA397] focus:border-[#B69A70] focus:ring-2 focus:ring-[#B69A70]/15";

const labelClass =
  "mb-2 block text-sm font-semibold text-[#454238]";

export default function StoreSettings() {
  const [store, setStore] = useState<StoreData | null>(null);
  const [form, setForm] = useState<StoreFormData>({
    name: "",
    slug: "",
    description: "",
    logo: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchStore = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/seller/store", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load store");
      }

      const data: StoreData = result.store;

      setStore(data);
      setForm({
        name: data.name,
        slug: data.slug,
        description: data.description ?? "",
        logo: data.logo ?? "",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStore();
  }, [fetchStore]);

  const isDirty =
    store !== null &&
    (
      form.name !== store.name ||
      form.slug !== store.slug ||
      form.description !== (store.description ?? "") ||
      form.logo !== (store.logo ?? "")
    );

  useEffect(() => {
    if (!isDirty) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener(
        "beforeunload",
        handleBeforeUnload
      );
    };
  }, [isDirty]);

  function updateField(
    field: keyof StoreFormData,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSuccess("");
    setError("");
  }

  async function handleSave() {
    if (!isDirty || saving) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/seller/store", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          name: form.name.trim(),
          slug: form.slug.trim(),
          description: form.description.trim() || null,
          logo: form.logo.trim() || null,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to update store"
        );
      }

      const updatedStore: StoreData = result.store;

      setStore(updatedStore);
      setForm({
        name: updatedStore.name,
        slug: updatedStore.slug,
        description: updatedStore.description ?? "",
        logo: updatedStore.logo ?? "",
      });

      setSuccess("Your store settings have been saved.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-[#777267]">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading store settings...</span>
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl bg-[#F8F6F0] p-8 text-center shadow-[8px_8px_20px_#dedbd3,-8px_-8px_20px_#ffffff]">
        <AlertCircle className="mx-auto mb-3 h-8 w-8 text-[#B69A70]" />
        <h2 className="text-xl font-semibold text-[#292923]">
          Unable to load your store
        </h2>
        <p className="mt-2 text-sm text-[#777267]">{error}</p>
        <button
          onClick={fetchStore}
          className="mt-5 rounded-xl bg-[#292923] px-5 py-3 text-sm font-semibold text-white hover:bg-[#403D34]"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F3F0E8] px-4 py-6 text-[#292923] sm:px-6 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8">
          <Link
            href="/seller/dashboard"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#777267] transition hover:text-[#292923]"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#A68A60]">
                <Sparkles size={14} />
                Seller Workspace
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Store Settings
              </h1>

              <p className="mt-2 text-sm text-[#777267]">
                Manage your store identity, information and branding.
              </p>
            </div>

            <button
              onClick={handleSave}
              disabled={!isDirty || saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#292923] px-6 py-3 text-sm font-semibold text-[#F8F6F0] shadow-[5px_5px_12px_#d4d0c7,-3px_-3px_10px_#ffffff] transition hover:bg-[#403D34] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {/* Notifications */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
          >
            <Check size={18} />
            {success}
          </div>
        )}

        <div className="grid gap-7 lg:grid-cols-[1fr_320px]">

          {/* Main Form */}
          <div className="space-y-7">

            {/* Store Information */}
            <section className="rounded-2xl border border-white/70 bg-[#F8F6F0] p-5 shadow-[8px_8px_20px_#dedbd3,-8px_-8px_20px_#ffffff] sm:p-8">
              <div className="mb-7">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAE4D8] text-[#A68A60]">
                  <Store size={21} />
                </div>

                <h2 className="text-lg font-bold">
                  Store Information
                </h2>

                <p className="mt-1 text-sm text-[#898477]">
                  Basic information about your online business.
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <label className={labelClass}>
                    Store Name
                  </label>
                  <input
                    value={form.name}
                    onChange={(e) =>
                      updateField("name", e.target.value)
                    }
                    maxLength={100}
                    placeholder="Enter store name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Store URL / Slug
                  </label>

                  <div className="flex overflow-hidden rounded-xl border border-[#E4DFD4] bg-[#F8F6F0] focus-within:border-[#B69A70]">
                    <div className="flex items-center border-r border-[#E4DFD4] px-3 text-xs text-[#898477] sm:px-4">
                      /store/
                    </div>

                    <input
                      value={form.slug}
                      onChange={(e) =>
                        updateField(
                          "slug",
                          e.target.value.toLowerCase()
                        )
                      }
                      maxLength={100}
                      placeholder="your-store-name"
                      className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm outline-none"
                    />
                  </div>

                  <p className="mt-2 text-xs text-[#898477]">
                    Use lowercase letters, numbers and hyphens.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>
                    Store Description
                  </label>

                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      updateField("description", e.target.value)
                    }
                    maxLength={1000}
                    rows={5}
                    placeholder="Tell customers about your store..."
                    className={`${inputClass} resize-none`}
                  />

                  <div className="mt-2 text-right text-xs text-[#898477]">
                    {form.description.length}/1000 characters
                  </div>
                </div>
              </div>
            </section>

            {/* Store Branding */}
            <section className="rounded-2xl border border-white/70 bg-[#F8F6F0] p-5 shadow-[8px_8px_20px_#dedbd3,-8px_-8px_20px_#ffffff] sm:p-8">
              <div className="mb-6">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAE4D8] text-[#A68A60]">
                  <ImagePlus size={21} />
                </div>

                <h2 className="text-lg font-bold">
                  Store Branding
                </h2>

                <p className="mt-1 text-sm text-[#898477]">
                  Customize the visual identity of your store.
                </p>
              </div>

              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E4DFD4] bg-[#EFEBE2] shadow-inner">
                  {form.logo ? (
                    <img
                      src={form.logo}
                      alt="Store logo preview"
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <Store size={35} className="text-[#B69A70]" />
                  )}
                </div>

                <div className="flex-1">
                  <h3 className="text-sm font-semibold">
                    Store Logo
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-[#898477]">
                    Add an image URL to preview your store logo.
                    Actual file uploading will be integrated in
                    our Image Upload milestone.
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <label className={labelClass}>
                  Logo Image URL
                </label>

                <input
                  type="url"
                  value={form.logo}
                  onChange={(e) =>
                    updateField("logo", e.target.value)
                  }
                  placeholder="https://example.com/logo.png"
                  className={inputClass}
                />
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">

            {/* Store Overview */}
            <section className="rounded-2xl border border-white/70 bg-[#F8F6F0] p-6 shadow-[8px_8px_20px_#dedbd3,-8px_-8px_20px_#ffffff]">
              <h2 className="text-sm font-bold">
                Store Overview
              </h2>

              <div className="my-6 flex flex-col items-center text-center">
                <div className="mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-[#E4DFD4] bg-[#EFEBE2]">
                  {form.logo ? (
                    <img
                      src={form.logo}
                      alt="Store logo"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Store size={30} className="text-[#B69A70]" />
                  )}
                </div>

                <h3 className="text-lg font-bold">
                  {form.name || "Your Store"}
                </h3>

                <p className="mt-1 break-all text-xs text-[#898477]">
                  /store/{form.slug}
                </p>

                <span
                  className={`mt-4 rounded-full px-3 py-1 text-xs font-semibold ${
                    store.status === "ACTIVE"
                      ? "bg-[#E5EDDF] text-[#55704C]"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {store.status === "ACTIVE"
                    ? "Active Store"
                    : "Suspended"}
                </span>
              </div>

              <div className="border-t border-[#E8E3D9] pt-4">
                <div className="flex justify-between text-xs">
                  <span className="text-[#898477]">
                    Created on
                  </span>
                  <span className="font-semibold">
                    {new Date(store.createdAt).toLocaleDateString(
                      "en-IN",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }
                    )}
                  </span>
                </div>
              </div>
            </section>

            {/* Tips */}
            <section className="rounded-2xl border border-[#D8CCB7] bg-[#EDE7DB] p-6">
              <div className="mb-3 flex items-center gap-2 text-[#98794E]">
                <Sparkles size={18} />
                <h2 className="text-sm font-bold">
                  Store Tips
                </h2>
              </div>

              <ul className="space-y-3 text-xs leading-5 text-[#6F675A]">
                <li>
                  • Choose a recognizable store name.
                </li>
                <li>
                  • Keep your store URL short and memorable.
                </li>
                <li>
                  • Write a description that explains what you sell.
                </li>
                <li>
                  • Use a clear, high-quality store logo.
                </li>
              </ul>
            </section>
          </aside>
        </div>

        {/* Bottom Save */}
        <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-white/70 bg-[#F8F6F0] p-5 shadow-[5px_5px_15px_#dedbd3,-5px_-5px_15px_#ffffff] sm:flex-row sm:items-center sm:px-7">
          <div>
            <h3 className="text-sm font-bold">
              Ready to update your store?
            </h3>
            <p className="mt-1 text-xs text-[#898477]">
              {isDirty
                ? "You have unsaved changes."
                : "Your store settings are up to date."}
            </p>
          </div>

          <button
            onClick={handleSave}
            disabled={!isDirty || saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#292923] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#403D34] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            Save Changes
          </button>
        </div>
      </div>
    </main>
  );
}
