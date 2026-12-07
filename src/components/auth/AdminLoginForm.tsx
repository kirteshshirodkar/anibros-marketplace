"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/hooks/useAuth";
import {
  adminLoginFormSchema,
  type AdminLoginFormData,
} from "@/lib/validations/auth.schema";
import { ShieldCheck, LockKeyhole, Mail, ArrowRight } from "lucide-react";

export default function AdminLoginForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const { refreshUser } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginFormData>({
    resolver: zodResolver(adminLoginFormSchema),
  });

  async function onSubmit(data: AdminLoginFormData) {
    setServerError("");

    try {
      const response = await fetch("/api/auth/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setServerError(result.message || "Admin login failed");
        return;
      }

      await refreshUser();
      router.replace("/admin/dashboard");
      router.refresh();
    } catch {
      setServerError("Unable to connect to the server");
    }
  }

  return (
    <main className="flex min-h-[85vh] items-center justify-center bg-[#F1F0EB] px-4 py-12">
      <div className="w-full max-w-md rounded-[28px] border border-white/80 bg-[#F1F0EB] p-8 shadow-[12px_12px_28px_#d4d3ce,-12px_-12px_28px_#ffffff] sm:p-10">
        {/* Brand */}
        <div className="mb-9 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F1F0EB] text-[#A88757] shadow-[6px_6px_12px_#d4d3ce,-6px_-6px_12px_#ffffff]">
            <ShieldCheck size={30} strokeWidth={1.6} />
          </div>

          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-[#A88757]">
            ANIBROS MARKETPLACE
          </p>

          <h1 className="text-3xl font-semibold tracking-tight text-[#292923]">
            Admin Portal
          </h1>

          <p className="mt-2 text-sm text-[#89877F]">
            Manage your marketplace with confidence.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#45443E]">
              Admin Email
            </label>

            <div className="flex items-center gap-3 rounded-xl bg-[#F1F0EB] px-4 shadow-[inset_4px_4px_8px_#d4d3ce,inset_-4px_-4px_8px_#ffffff] transition-all focus-within:ring-2 focus-within:ring-[#A88757]/30">
              <Mail size={18} className="shrink-0 text-[#A88757]" />

              <input
                {...register("email")}
                type="email"
                placeholder="admin@example.com"
                autoComplete="username"
                className="w-full bg-transparent py-4 text-sm text-[#292923] outline-none placeholder:text-[#aaa89f]"
              />
            </div>

            {errors.email && (
              <p className="mt-2 text-xs text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#45443E]">
              Password
            </label>

            <div className="flex items-center gap-3 rounded-xl bg-[#F1F0EB] px-4 shadow-[inset_4px_4px_8px_#d4d3ce,inset_-4px_-4px_8px_#ffffff] transition-all focus-within:ring-2 focus-within:ring-[#A88757]/30">
              <LockKeyhole size={18} className="shrink-0 text-[#A88757]" />

              <input
                {...register("password")}
                type="password"
                placeholder="Enter admin password"
                autoComplete="current-password"
                className="w-full bg-transparent py-4 text-sm text-[#292923] outline-none placeholder:text-[#aaa89f]"
              />
            </div>

            {errors.password && (
              <p className="mt-2 text-xs text-red-600">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Server Error */}
          {serverError && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
            >
              {serverError}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#292923] py-4 text-sm font-semibold tracking-wide text-white shadow-[5px_5px_12px_#d0cfc9,-5px_-5px_12px_#ffffff] transition-all duration-200 hover:bg-[#3a3931] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Authenticating..." : "Secure Login"}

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
          <div className="mb-3 flex items-center justify-center gap-2 text-[#89877F]">
            <LockKeyhole size={13} />

            <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
              Secure Administrator Access
            </span>
          </div>

          <p className="text-xs text-[#aaa89f]">
            Authorized administrators only.
          </p>

          {/* Other Login Portals */}
          <div className="mt-6 border-t border-[#deddd6] pt-5">
            <p className="mb-3 text-xs font-medium text-[#89877F]">
              Other login portals
            </p>

            <div className="flex items-center justify-center gap-4 text-sm">
              <Link
                href="/customer/login"
                className="font-semibold text-[#A88757] transition-colors hover:text-[#80643D]"
              >
                Customer
              </Link>

              <span className="text-[#c5c3ba]">|</span>

              <Link
                href="/seller/login"
                className="font-semibold text-[#A88757] transition-colors hover:text-[#80643D]"
              >
                Seller
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
