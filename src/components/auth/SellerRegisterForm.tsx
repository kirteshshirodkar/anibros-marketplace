
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  sellerRegisterFormSchema,
  type SellerRegisterFormData,
} from "@/lib/validations/auth.schema";
import {
  Store,
  UserRound,
  Mail,
  LockKeyhole,
  ArrowRight,
} from "lucide-react";

export default function SellerRegisterForm() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SellerRegisterFormData>({
    resolver: zodResolver(sellerRegisterFormSchema),
  });

  async function onSubmit(data: SellerRegisterFormData) {
    setServerError("");

    try {
      const { confirmPassword, ...payload } = data;

      const response = await fetch("/api/auth/seller/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        setServerError(result.message || "Registration failed");
        return;
      }

      await refreshUser();
      router.replace("/seller/dashboard");
      router.refresh();
    } catch {
      setServerError("Unable to connect to the server");
    }
  }

  const fields = [
    {
      name: "name",
      label: "Full Name",
      type: "text",
      placeholder: "Enter your full name",
      autoComplete: "name",
      icon: UserRound,
    },
    {
      name: "email",
      label: "Business Email",
      type: "email",
      placeholder: "seller@example.com",
      autoComplete: "email",
      icon: Mail,
    },
    {
      name: "storeName",
      label: "Store Name",
      type: "text",
      placeholder: "Enter your store name",
      autoComplete: "organization",
      icon: Store,
    },
    {
      name: "password",
      label: "Password",
      type: "password",
      placeholder: "Minimum 8 characters",
      autoComplete: "new-password",
      icon: LockKeyhole,
    },
    {
      name: "confirmPassword",
      label: "Confirm Password",
      type: "password",
      placeholder: "Re-enter your password",
      autoComplete: "new-password",
      icon: LockKeyhole,
    },
  ] as const;

  return (
    <main className="flex min-h-[85vh] items-center justify-center bg-[#F1F0EB] px-4 py-12">
      <div className="w-full max-w-md rounded-[28px] border border-white/80 bg-[#F1F0EB] p-8 shadow-[12px_12px_28px_#d4d3ce,-12px_-12px_28px_#ffffff] sm:p-10">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F1F0EB] text-[#A88757] shadow-[6px_6px_12px_#d4d3ce,-6px_-6px_12px_#ffffff]">
            <Store size={29} strokeWidth={1.6} />
          </div>

          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-[#A88757]">
            ANIBROS MARKETPLACE
          </p>

          <h1 className="text-3xl font-semibold tracking-tight text-[#292923]">
            Open Your Store
          </h1>

          <p className="mt-2 text-sm text-[#89877F]">
            Create your seller account and start growing your business.
          </p>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {fields.map((field) => {
            const Icon = field.icon;

            return (
              <div key={field.name}>
                <label className="mb-2 block text-sm font-medium text-[#45443E]">
                  {field.label}
                </label>

                <div className="flex items-center gap-3 rounded-xl bg-[#F1F0EB] px-4 shadow-[inset_4px_4px_8px_#d4d3ce,inset_-4px_-4px_8px_#ffffff] transition-all focus-within:ring-2 focus-within:ring-[#A88757]/30">
                  <Icon
                    size={18}
                    className="shrink-0 text-[#A88757]"
                  />

                  <input
                    {...register(field.name)}
                    type={field.type}
                    placeholder={field.placeholder}
                    autoComplete={field.autoComplete}
                    className="w-full bg-transparent py-4 text-sm text-[#292923] outline-none placeholder:text-[#aaa89f]"
                  />
                </div>

                {errors[field.name] && (
                  <p className="mt-2 text-xs text-red-600">
                    {errors[field.name]?.message}
                  </p>
                )}
              </div>
            );
          })}

          {/* Server Error */}
          {serverError && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
            >
              {serverError}
            </p>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#292923] py-4 text-sm font-semibold tracking-wide text-white shadow-[5px_5px_12px_#d0cfc9,-5px_-5px_12px_#ffffff] transition-all duration-200 hover:bg-[#3a3931] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Creating store..." : "Create Seller Account"}

            {!isSubmitting && (
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-8 border-t border-[#deddd6] pt-6 text-center">
          <p className="text-sm text-[#89877F]">
            Already have a seller account?{" "}
            <Link
              href="/seller/login"
              className="font-semibold text-[#A88757] transition-colors hover:text-[#80643D]"
            >
              Login
            </Link>
          </p>

          <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#aaa89f]">
            Your business journey starts here
          </p>
        </div>
      </div>
    </main>
  );
}
