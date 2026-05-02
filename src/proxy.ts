import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSuperAdmin, getClientIp } from "@/lib/api-auth";
import { logger } from "@/lib/logger";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options });
          response = NextResponse.next({
            request: { headers: request.headers },
          });
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: "", ...options });
          response = NextResponse.next({
            request: { headers: request.headers },
          });
          response.cookies.set({ name, value: "", ...options });
        },
      },
    },
  );

  const {
    data: { session },
  } = await supabase.auth.getSession();

  const url = request.nextUrl.clone();
  const path = url.pathname;
  const isDashboard = path.startsWith("/dashboard");
  const isAdmin = path.startsWith("/admin");
  const isMyTravels = path.startsWith("/my-travels");
  const isApi = path.startsWith("/api");

  // 0. Global Quota Enforcement for AI API endpoints.
  // Trust the authenticated user id when present; otherwise fall back to IP.
  // (We deliberately ignore client-supplied x-user-id headers to prevent quota bypass.)
  if (
    isApi &&
    (path.includes("/chat") ||
      path.includes("/vision") ||
      path.includes("/audio") ||
      path.includes("/predict"))
  ) {
    const principalId = session?.user?.id
      ? `user:${session.user.id}`
      : `ip:${getClientIp(request)}`;
    try {
      const { checkQuota } = await import("@/lib/quota-service");
      const { allowed, message } = await checkQuota(principalId);
      if (!allowed) {
        return NextResponse.json(
          { text: message, intent: "quota_exceeded", error: "Quota exceeded" },
          { status: 429 },
        );
      }
    } catch (error) {
      logger.error("proxy", "quota check failed", {
        error: (error as Error).message,
      });
    }
  }

  // 1. Authenticated-area gates
  const isLoginPage = url.pathname === "/dashboard/login";
  const isRegisterPage = url.pathname === "/dashboard/register";

  if (!session) {
    if (isAdmin) {
      url.pathname = "/dashboard/login";
      return NextResponse.redirect(url);
    }
    if (isDashboard && !isLoginPage && !isRegisterPage) {
      url.pathname = "/dashboard/login";
      return NextResponse.redirect(url);
    }
    if (isMyTravels) {
      url.pathname = "/auth";
      return NextResponse.redirect(url);
    }
    return response;
  }

  // 2. Pending approval status
  const status = session.user.user_metadata?.status;
  const role = session.user.user_metadata?.role;

  if (status === "pending" && (isDashboard || isAdmin)) {
    if (url.pathname !== "/dashboard/login") {
      url.pathname = "/dashboard/login";
      url.searchParams.set("status", "pending");
      return NextResponse.redirect(url);
    }
  }

  // 3. Root dashboard redirect
  if (url.pathname === "/dashboard") {
    if (isSuperAdmin(session.user.email)) {
      url.pathname = "/admin";
      return NextResponse.redirect(url);
    }
    if (role !== "partner") {
      url.pathname = "/my-travels";
      return NextResponse.redirect(url);
    }
  }

  // 4. Admin protection
  if (isAdmin) {
    if (!isSuperAdmin(session.user.email)) {
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/my-travels/:path*",
    "/api/:path*",
  ],
};
