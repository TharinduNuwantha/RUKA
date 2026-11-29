import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/lib/constants";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if pathname starts with a supported locale (/en or /si)
  const pathnameHasLocale = SUPPORTED_LOCALES.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  // If already localized, or static/api route, allow next handler
  if (
    pathnameHasLocale ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/design-system") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Determine user's preferred locale from cookie, accept-language header, or default to "en"
  let locale: SupportedLocale = "en";
  const cookieLocale = request.cookies.get("ruka_locale")?.value;
  if (cookieLocale && (SUPPORTED_LOCALES as readonly string[]).includes(cookieLocale)) {
    locale = cookieLocale as SupportedLocale;
  } else {
    const acceptLang = request.headers.get("accept-language");
    if (acceptLang && (acceptLang.includes("si") || acceptLang.includes("si-LK"))) {
      locale = "si";
    }
  }

  const redirectUrl = new URL(`/${locale}${pathname === "/" ? "" : pathname}`, request.url);
  return NextResponse.redirect(redirectUrl);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
