
"use client";

import { MapPin, Pencil, Star, Trash2 } from "lucide-react";
import type { Address } from "@/types/address";

interface AddressCardProps {
  address: Address;
  onEdit: (address: Address) => void;
  onDelete: (address: Address) => void;
  onSetDefault: (address: Address) => void;
  isDeleting?: boolean;
  isUpdatingDefault?: boolean;
}

export default function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
  isDeleting = false,
  isUpdatingDefault = false,
}: AddressCardProps) {
  return (
    <article className="rounded-2xl border border-[#EAE3D7] bg-[#F5F1E8] p-5 shadow-[6px_6px_14px_#ded8ce,-6px_-6px_14px_#ffffff]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#292923] text-[#F5F1E8]">
            <MapPin className="h-5 w-5" />
          </div>

          <div>
            <h3 className="font-semibold text-[#292923]">
              {address.fullName}
            </h3>
            <p className="mt-0.5 text-xs text-[#8C887F]">
              {address.phone}
            </p>
          </div>
        </div>

        {address.isDefault && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[#A7835B]/30 bg-[#A7835B]/10 px-3 py-1 text-xs font-semibold text-[#8B6947]">
            <Star className="h-3 w-3 fill-current" />
            Default
          </span>
        )}
      </div>

      <div className="mt-5 space-y-1 text-sm leading-6 text-[#6F6B63]">
        <p>{address.line1}</p>
        {address.line2 && <p>{address.line2}</p>}
        <p>
          {address.city}, {address.state} - {address.postalCode}
        </p>
        <p>{address.country}</p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 border-t border-[#EAE3D7] pt-4">
        <button
          type="button"
          onClick={() => onEdit(address)}
          className="inline-flex items-center gap-2 rounded-lg border border-[#EAE3D7] px-3 py-2 text-xs font-medium text-[#292923] transition hover:bg-white"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </button>

        {!address.isDefault && (
          <button
            type="button"
            onClick={() => onSetDefault(address)}
            disabled={isUpdatingDefault}
            className="rounded-lg border border-[#A7835B]/40 px-3 py-2 text-xs font-medium text-[#8B6947] transition hover:bg-[#A7835B]/10 disabled:opacity-50"
          >
            {isUpdatingDefault ? "Updating..." : "Set as Default"}
          </button>
        )}

        <button
          type="button"
          onClick={() => onDelete(address)}
          disabled={isDeleting}
          className="ml-auto inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          {isDeleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </article>
  );
}
