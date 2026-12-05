
"use client";

import { useState, type FormEvent } from "react";

interface AddressFormProps {
  onCancel: () => void;
  onSubmit: (address: Record<string, string | boolean>) => Promise<void>;
  isSaving: boolean;
}

export default function AddressForm({
  onCancel,
  onSubmit,
  isSaving,
}: AddressFormProps) {
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
    isDefault: false,
  });

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit(form);
  }

  const inputClass =
    "w-full rounded-xl border border-[#EAE3D7] bg-[#F5F1E8] px-4 py-3 text-sm text-[#292923] outline-none transition focus:border-[#A7835B] focus:ring-2 focus:ring-[#A7835B]/10";

  const labelClass = "mb-1.5 block text-sm font-medium text-[#55534B]";

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-5 rounded-2xl border border-[#EAE3D7] bg-[#FAF8F3] p-5 sm:p-6"
    >
      <div className="mb-5">
        <h3 className="text-lg font-semibold text-[#292923]">
          Add delivery address
        </h3>
        <p className="mt-1 text-sm text-[#8C887F]">
          Enter the address where you want your order delivered.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="fullName" className={labelClass}>
            Full Name *
          </label>
          <input
            id="fullName"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            required
            minLength={2}
            maxLength={100}
            className={inputClass}
            placeholder="Enter your full name"
          />
        </div>

        <div>
          <label htmlFor="phone" className={labelClass}>
            Phone Number *
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            required
            minLength={7}
            maxLength={20}
            className={inputClass}
            placeholder="9876543210"
          />
        </div>

        <div>
          <label htmlFor="postalCode" className={labelClass}>
            Postal Code *
          </label>
          <input
            id="postalCode"
            name="postalCode"
            value={form.postalCode}
            onChange={handleChange}
            required
            minLength={3}
            maxLength={15}
            className={inputClass}
            placeholder="Enter postal code"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="line1" className={labelClass}>
            Address Line 1 *
          </label>
          <input
            id="line1"
            name="line1"
            value={form.line1}
            onChange={handleChange}
            required
            minLength={5}
            maxLength={200}
            className={inputClass}
            placeholder="House number, street, area"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="line2" className={labelClass}>
            Address Line 2
          </label>
          <input
            id="line2"
            name="line2"
            value={form.line2}
            onChange={handleChange}
            maxLength={200}
            className={inputClass}
            placeholder="Landmark, apartment, etc. (optional)"
          />
        </div>

        <div>
          <label htmlFor="city" className={labelClass}>
            City *
          </label>
          <input
            id="city"
            name="city"
            value={form.city}
            onChange={handleChange}
            required
            className={inputClass}
            placeholder="City"
          />
        </div>

        <div>
          <label htmlFor="state" className={labelClass}>
            State *
          </label>
          <input
            id="state"
            name="state"
            value={form.state}
            onChange={handleChange}
            required
            className={inputClass}
            placeholder="State"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="country" className={labelClass}>
            Country *
          </label>
          <input
            id="country"
            name="country"
            value={form.country}
            onChange={handleChange}
            required
            className={inputClass}
            placeholder="Country"
          />
        </div>
      </div>

      <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm text-[#66645D]">
        <input
          type="checkbox"
          name="isDefault"
          checked={form.isDefault}
          onChange={handleChange}
          className="h-4 w-4 accent-[#A7835B]"
        />
        Set as my default address
      </label>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="rounded-xl border border-[#EAE3D7] px-5 py-3 text-sm font-semibold text-[#66645D] transition hover:bg-[#F1EDE5] disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSaving}
          className="rounded-xl bg-[#292923] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#3A3931] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Saving Address..." : "Save Address"}
        </button>
      </div>
    </form>
  );
}
