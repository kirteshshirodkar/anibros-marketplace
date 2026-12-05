"use client";

import { useEffect, useState } from "react";
import type { Address } from "@/types/address";
import { Save, X } from "lucide-react";

export interface AddressFormData extends Record<string, string | boolean> {
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

interface AddressFormProps {
  initialAddress?: Address | null;
  onSubmit: (data: AddressFormData) => Promise<void>;
  onCancel?: () => void;
  isSubmitting?: boolean;
  isSaving?: boolean;
  submitLabel?: string;
}

const emptyForm: AddressFormData = {
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  isDefault: false,
};

export default function AddressForm({
  initialAddress,
  onSubmit,
  onCancel,
  isSubmitting = false,
  isSaving = false,
  submitLabel = "Save Address",
}: AddressFormProps) {
  const submitting = isSubmitting || isSaving;
  const [form, setForm] = useState<AddressFormData>(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialAddress) {
      setForm({
        fullName: initialAddress.fullName,
        phone: initialAddress.phone,
        line1: initialAddress.line1,
        line2: initialAddress.line2 ?? "",
        city: initialAddress.city,
        state: initialAddress.state,
        postalCode: initialAddress.postalCode,
        country: initialAddress.country,
        isDefault: initialAddress.isDefault,
      });
    } else {
      setForm(emptyForm);
    }

    setError("");
  }, [initialAddress]);

  function updateField<K extends keyof AddressFormData>(
    field: K,
    value: AddressFormData[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      await onSubmit(form);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save address.");
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-[#EAE3D7] bg-white px-4 py-3 text-sm text-[#292923] outline-none transition focus:border-[#A7835B] focus:ring-2 focus:ring-[#A7835B]/20";

  const labelClass =
    "text-xs font-medium uppercase tracking-wider text-[#8C887F]";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="fullName" className={labelClass}>
            Full Name
          </label>
          <input
            id="fullName"
            required
            minLength={2}
            maxLength={100}
            value={form.fullName}
            onChange={(e) => updateField("fullName", e.target.value)}
            className={inputClass}
            placeholder="Enter full name"
          />
        </div>

        <div>
          <label htmlFor="phone" className={labelClass}>
            Phone Number
          </label>
          <input
            id="phone"
            required
            minLength={7}
            maxLength={20}
            value={form.phone}
            onChange={(e) => updateField("phone", e.target.value)}
            className={inputClass}
            placeholder="Enter phone number"
          />
        </div>
      </div>

      <div>
        <label htmlFor="line1" className={labelClass}>
          Address Line 1
        </label>
        <input
          id="line1"
          required
          minLength={5}
          maxLength={200}
          value={form.line1}
          onChange={(e) => updateField("line1", e.target.value)}
          className={inputClass}
          placeholder="House number, street name"
        />
      </div>

      <div>
        <label htmlFor="line2" className={labelClass}>
          Address Line 2 (Optional)
        </label>
        <input
          id="line2"
          maxLength={200}
          value={form.line2}
          onChange={(e) => updateField("line2", e.target.value)}
          className={inputClass}
          placeholder="Apartment, landmark, etc."
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="city" className={labelClass}>
            City
          </label>
          <input
            id="city"
            required
            minLength={2}
            maxLength={100}
            value={form.city}
            onChange={(e) => updateField("city", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="state" className={labelClass}>
            State
          </label>
          <input
            id="state"
            required
            minLength={2}
            maxLength={100}
            value={form.state}
            onChange={(e) => updateField("state", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="postalCode" className={labelClass}>
            Postal Code
          </label>
          <input
            id="postalCode"
            required
            minLength={3}
            maxLength={15}
            value={form.postalCode}
            onChange={(e) => updateField("postalCode", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="country" className={labelClass}>
            Country
          </label>
          <input
            id="country"
            required
            minLength={2}
            maxLength={100}
            value={form.country}
            onChange={(e) => updateField("country", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <label className="flex itnpm run buildems-center gap-3 text-sm text-[#6F6B63]">
        <input
          type="checkbox"
          checked={form.isDefault}
          onChange={(e) => updateField("isDefault", e.target.checked)}
          className="h-4 w-4 accent-[#A7835B]"
        />
        Set as default delivery address
      </label>

      <div className="flex flex-col-reverse gap-3 border-t border-[#EAE3D7] pt-5 sm:flex-row sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#EAE3D7] px-5 py-3 text-sm font-medium text-[#6F6B63] hover:bg-white disabled:opacity-50"
          >
            <X className="h-4 w-4" />
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#292923] px-5 py-3 text-sm font-medium text-[#F5F1E8] transition hover:bg-[#45453D] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
