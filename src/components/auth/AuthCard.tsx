import Link from "next/link";
import type { ReactNode } from "react";

interface AuthCardProps {
  title: string;
  description: string;
  children: ReactNode;
  footerText: string;
  footerLink: string;
  footerLinkText: string;
  footerHref: string;
}

export default function AuthCard({
  title,
  description,
  children,
  footerText,
  footerLink,
  footerLinkText,
  footerHref,
}: AuthCardProps) {
  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <Link href="/" className="text-2xl font-bold tracking-tight">
            AniBros<span className="text-blue-600">.</span>
          </Link>

          <h1 className="mt-6 text-2xl font-bold text-slate-900">
            {title}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {description}
          </p>
        </div>

        {children}

        <div className="mt-6 border-t pt-5 text-center text-sm text-slate-500">
          {footerText}{" "}
          <Link
            href={footerHref}
            className="font-semibold text-blue-600 hover:underline"
          >
            {footerLinkText}
          </Link>
          {footerLink ? "" : null}
        </div>
      </div>
    </div>
  );
}