
"use client";

import { useState } from "react";
import { Check, Pencil, UserRound, X } from "lucide-react";

interface ProfileFormProps {
  initialName: string;
  initialEmail: string;
}

export default function ProfileForm({
  initialName,
  initialEmail,
}: ProfileFormProps) {
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleCancel() {
    setName(initialName);
    setEmail(initialEmail);
    setMessage("");
    setError("");
    setIsEditing(false);
  }

  async function handleSave() {
    if (isSaving) return;

    try {
      setIsSaving(true);
      setMessage("");
      setError("");

      const response = await fetch("/api/account/profile", {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update your profile.");
      }

      setName(data.user.name);
      setEmail(data.user.email);
      setMessage("Your profile has been updated successfully.");
      setIsEditing(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border border-[#EAE3D7] bg-[#F5F1E8] p-6 shadow-[6px_6px_14px_#ded8ce,-6px_-6px_14px_#ffffff]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#292923] text-[#F5F1E8]">
            <UserRound className="h-5 w-5" />
          </div>

          <div>
            <h2 className="font-semibold text-[#292923]">
              Personal Information
            </h2>
            <p className="text-xs text-[#8C887F]">
              Manage your name and email address
            </p>
          </div>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={() => {
              setMessage("");
              setError("");
              setIsEditing(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#A7835B] px-4 py-2.5 text-sm font-medium text-[#292923] transition hover:bg-[#A7835B] hover:text-white"
          >
            <Pencil className="h-4 w-4" />
            Edit Profile
          </button>
        )}
      </div>

      {message && (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </div>
      )}

      {error && (
        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="profile-name"
            className="text-xs font-medium uppercase tracking-wider text-[#8C887F]"
          >
            Full Name
          </label>

          {isEditing ? (
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={100}
              className="mt-2 w-full rounded-xl border border-[#EAE3D7] bg-white px-4 py-3 text-sm text-[#292923] outline-none transition focus:border-[#A7835B] focus:ring-2 focus:ring-[#A7835B]/20"
            />
          ) : (
            <p className="mt-2 font-medium text-[#292923]">{name}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="text-xs font-medium uppercase tracking-wider text-[#8C887F]"
          >
            Email Address
          </label>

          {isEditing ? (
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={255}
              className="mt-2 w-full rounded-xl border border-[#EAE3D7] bg-white px-4 py-3 text-sm text-[#292923] outline-none transition focus:border-[#A7835B] focus:ring-2 focus:ring-[#A7835B]/20"
            />
          ) : (
            <p className="mt-2 break-all font-medium text-[#292923]">
              {email}
            </p>
          )}
        </div>
      </div>

      {isEditing && (
        <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[#EAE3D7] pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleCancel}
            disabled={isSaving}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#EAE3D7] px-5 py-3 text-sm font-medium text-[#6F6B63] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="h-4 w-4" />
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || !name.trim() || !email.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#292923] px-5 py-3 text-sm font-medium text-[#F5F1E8] transition hover:bg-[#45453D] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Check className="h-4 w-4" />
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      )}
    </section>
  );
}
