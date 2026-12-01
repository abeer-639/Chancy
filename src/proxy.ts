import { NextResponse, type NextRequest } from "next/server";
import { ROLE_COOKIE } from "@/lib/constants";
import type { Role } from "@/types";

const isRole = (value: string | undefined): value is Role => value === "seeker" || value === "company";

/**
 * Route protection by the `role` cookie (demo only: the cookie is written by the client).
 * - `/` (the landing page) is the main page for everyone: visitors and signed-in users both see it
 * - `/login` is public; a signed-in user is sent on to /jobs
 * - no role: every other page redirects to /login
 * - /company/* is company only; /jobs/[id]/apply, /tasks and /wallet are seeker only
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const raw = request.cookies.get(ROLE_COOKIE)?.value;
  const role = isRole(raw) ? raw : null;
  const redirect = (to: string) => NextResponse.redirect(new URL(to, request.url));

  if (pathname === "/") return NextResponse.next();
  if (pathname === "/login") return role ? redirect("/jobs") : NextResponse.next();
  if (!role) return redirect("/login");

  if (pathname.startsWith("/company") && role !== "company") return redirect("/jobs");
  if (/^\/jobs\/[^/]+\/apply(\/|$)/.test(pathname) && role !== "seeker") return redirect("/jobs");
  if ((pathname.startsWith("/tasks") || pathname.startsWith("/wallet")) && role !== "seeker") return redirect("/jobs");

  return NextResponse.next();
}

export const config = {
  // Skip Next internals, API routes, image assets and any path with a file extension.
  matcher: ["/((?!_next/static|_next/image|api|images|.*\\..*).*)"],
};
