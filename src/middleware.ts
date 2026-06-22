import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { withAuth, type NextRequestWithAuth } from "next-auth/middleware";

import { defaultLocale, localeCookieName } from "@/lib/i18n/config";

const authMiddleware = withAuth({
  pages: {
    signIn: "/auth/login",
  },
});

function ensureLocaleCookie(request: NextRequest, response: NextResponse) {
  if (!request.cookies.get(localeCookieName)) {
    response.cookies.set({
      name: localeCookieName,
      value: defaultLocale,
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  return response;
}

export default async function middleware(request: NextRequest, event: NextFetchEvent) {
  const response = request.nextUrl.pathname.startsWith("/admin")
    ? ((await authMiddleware(request as NextRequestWithAuth, event)) ?? NextResponse.next())
    : NextResponse.next();

  return ensureLocaleCookie(request, response as NextResponse);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
