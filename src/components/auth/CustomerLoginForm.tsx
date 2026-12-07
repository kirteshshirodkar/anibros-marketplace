
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/hooks/useAuth";
import {
  customerLoginFormSchema,
  type CustomerLoginFormData,
} from "@/lib/validations/auth.schema";
import {
  Mail,
  LockKeyhole,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";

export default function CustomerLoginForm() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CustomerLoginFormData>({
    resolver: zodResolver(customerLoginFormSchema),
  });

  async function onSubmit(data: CustomerLoginFormData) {
    setServerError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          ...data,
          role: "CUSTOMER",
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setServerError(result.message || "Login failed");
        return;
      }

      await refreshUser();
      router.replace("/account");
      router.refresh();
    } catch {
      setServerError("Unable to connect to the server");
    }
  }

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-[#F1F0EB] px-4 py-12">
      <div className="w-full max-w-md rounded-[28px] border border-white/80 bg-[#F1F0EB] p-8 shadow-[12px_12px_28px_#d4d3ce,-12px_-12px_28px_#ffffff] sm:p-10">

        {/* Brand */}
        <div className="mb-9 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F1F0EB] text-[#A88757] shadow-[6px_6px_12px_#d4d3ce,-6px_-6px_12px_#ffffff]">
            <ShoppingBag size={29} strokeWidth={1.6} />
          </div>

          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-[#A88757]">
            ANIBROS MARKETPLACE
          </p>

          <h1 className="text-3xl font-semibold tracking-tight text-[#292923]">
            Welcome Back
          </h1>

          <p className="mt-2 text-sm text-[#89877F]">
            Sign in to discover something you love.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#45443E]">
              Email Address
            </label>

            <div className="flex items-center gap-3 rounded-xl bg-[#F1F0EB] px-4 shadow-[inset_4px_4px_8px_#d4d3ce,inset_-4px_-4px_8px_#ffffff] transition-all focus-within:ring-2 focus-within:ring-[#A88757]/30">
              <Mail size={18} className="shrink-0 text-[#A88757]" />

              <input
                {...register("email")}
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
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
                placeholder="Enter your password"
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
            {isSubmitting ? "Signing in..." : "Sign In"}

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
            Don't have an account?{" "}
            <Link
              href="/customer/register"
              className="font-semibold text-[#A88757] transition-colors hover:text-[#80643D]"
            >
              Create account
            </Link>
          </p>

          <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#aaa89f]">
            A better shopping experience starts here
          </p>

          {/* Other Login Portals */}
          <div className="mt-6 border-t border-[#deddd6] pt-5">
            <p className="mb-3 text-xs font-medium text-[#89877F]">
              Login as another role
            </p>

            <div className="flex items-center justify-center gap-4 text-sm">
              <Link
                href="/seller/login"
                className="font-semibold text-[#A88757] transition-colors hover:text-[#80643D]"
              >
                Seller
              </Link>

              <span className="text-[#c5c3ba]">|</span>

              <Link
                href="/admin/login"
                className="font-semibold text-[#A88757] transition-colors hover:text-[#80643D]"
              >
                Admin
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
