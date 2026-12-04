import { NextResponse } from "next/server";
import { AUTH_COOKIE } from "./session";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

export function setSessionCookie(
  response: NextResponse,
  token: string
) {
  response.cookies.set(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(AUTH_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}