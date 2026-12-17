import { NextResponse } from "next/server";

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);

  const sellerLoginRoute = pathname === "/seller/login";
  const isSellerRoute = pathname === "/seller" || pathname.startsWith("/seller/");
  const isBuyerRoute = ["/profile", "/cart"].some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  if (isSellerRoute && !sellerLoginRoute) {
    const hasSellerSession =
      request.cookies.has("tagmall_seller_access") || request.cookies.has("tagmall_seller_refresh");

    if (!hasSellerSession) {
      return NextResponse.redirect(new URL("/seller/login", request.url));
    }
  }

  if (isBuyerRoute) {
    const hasBuyerSession = request.cookies.has("accessToken") && request.cookies.has("user");

    if (!hasBuyerSession) {
      const loginUrl = new URL("/", request.url);
      loginUrl.searchParams.set("login", "1");
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)"],
};
