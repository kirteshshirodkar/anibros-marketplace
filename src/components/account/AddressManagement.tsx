
"use client";

import { useCallback, useEffect, useState } from "react";
import { MapPin, Plus, RefreshCw } from "lucide-react";
import AddressForm, {
  type AddressFormData,
} from "@/components/checkout/AddressForm";
import AddressCard from "./AddressCard";
import type {
  Address,
  AddressApiResponse,
} from "@/types/address";

type FormMode = "add" | "edit" | null;

export default function AddressManagement() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formMode, setFormMode] = useState<FormMode>(null);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [defaultUpdatingId, setDefaultUpdatingId] = useState<string | null>(null);

  const fetchAddresses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/addresses", {
        credentials: "include",
        cache: "no-store",
      });

      const data: AddressApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load saved addresses.");
      }

      setAddresses(data.addresses ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load addresses."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  function openAddForm() {
    setEditingAddress(null);
    setFormMode("add");
    setError("");
    setSuccess("");
  }

  function openEditForm(address: Address) {
    setEditingAddress(address);
    setFormMode("edit");
    setError("");
    setSuccess("");
  }

  function closeForm() {
    setFormMode(null);
    setEditingAddress(null);
  }

  async function handleSaveAddress(form: AddressFormData) {
    try {
      setIsSubmitting(true);
      setError("");
      setSuccess("");

      const isEditing = formMode === "edit" && editingAddress;

      const response = await fetch(
        isEditing
          ? `/api/addresses/${editingAddress.id}`
          : "/api/addresses",
        {
          method: isEditing ? "PATCH" : "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save address.");
      }

      closeForm();
      setSuccess(
        isEditing
          ? "Address updated successfully."
          : "Address added successfully."
      );

      await fetchAddresses();
    } catch (err) {
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteAddress(address: Address) {
    const confirmed = window.confirm(
      `Are you sure you want to delete the address for ${address.fullName}?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(address.id);
      setError("");
      setSuccess("");

      const response = await fetch(`/api/addresses/${address.id}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete address.");
      }

      setSuccess("Address deleted successfully.");
      await fetchAddresses();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete address."
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSetDefault(address: Address) {
    try {
      setDefaultUpdatingId(address.id);
      setError("");
      setSuccess("");

      const response = await fetch(`/api/addresses/${address.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isDefault: true,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update default address.");
      }

      setSuccess("Default address updated successfully.");
      await fetchAddresses();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update default address."
      );
    } finally {
      setDefaultUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#292923]">
            Saved Delivery Addresses
          </h2>
          <p className="mt-1 text-sm text-[#8C887F]">
            Manage where you want your orders delivered.
          </p>
        </div>

        {!formMode && (
          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#292923] px-5 py-3 text-sm font-medium text-[#F5F1E8] transition hover:bg-[#45453D]"
          >
            <Plus className="h-4 w-4" />
            Add New Address
          </button>
        )}
      </div>

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {formMode && (
        <section className="rounded-2xl border border-[#EAE3D7] bg-[#F5F1E8] p-6 shadow-[6px_6px_14px_#ded8ce,-6px_-6px_14px_#ffffff]">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-[#292923]">
              {formMode === "edit" ? "Edit Address" : "Add New Address"}
            </h3>
            <p className="mt-1 text-sm text-[#8C887F]">
              Enter your delivery details below.
            </p>
          </div>

          <AddressForm
            key={editingAddress?.id ?? "new-address"}
            initialAddress={editingAddress}
            onSubmit={handleSaveAddress}
            onCancel={closeForm}
            isSubmitting={isSubmitting}
            submitLabel={
              formMode === "edit" ? "Update Address" : "Save Address"
            }
          />
        </section>
      )}

      {loading ? (
        <div className="flex min-h-[220px] items-center justify-center text-sm text-[#8C887F]">
          Loading saved addresses...
        </div>
      ) : addresses.length === 0 && !formMode ? (
        <div className="rounded-2xl border border-[#EAE3D7] bg-[#F5F1E8] px-6 py-14 text-center shadow-[6px_6px_14px_#ded8ce,-6px_-6px_14px_#ffffff]">
          <MapPin className="mx-auto h-12 w-12 text-[#A7835B]" />
          <h3 className="mt-4 text-xl font-semibold text-[#292923]">
            No saved addresses
          </h3>
          <p className="mt-2 text-sm text-[#8C887F]">
            Add a delivery address to make your next checkout easier.
          </p>

          <button
            type="button"
            onClick={openAddForm}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#292923] px-5 py-3 text-sm font-medium text-white hover:bg-[#45453D]"
          >
            <Plus className="h-4 w-4" />
            Add Your First Address
          </button>
        </div>
      ) : (
        !loading && (
          <>
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#8C887F]">
                {addresses.length} saved{" "}
                {addresses.length === 1 ? "address" : "addresses"}
              </p>

              <button
                type="button"
                onClick={fetchAddresses}
                className="inline-flex items-center gap-2 text-sm text-[#8C887F] hover:text-[#292923]"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </button>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {addresses.map((address) => (
                <AddressCard
                  key={address.id}
                  address={address}
                  onEdit={openEditForm}
                  onDelete={handleDeleteAddress}
                  onSetDefault={handleSetDefault}
                  isDeleting={deletingId === address.id}
                  isUpdatingDefault={defaultUpdatingId === address.id}
                />
              ))}
            </div>
          </>
        )
      )}
    </div>
  );
}
