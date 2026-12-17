import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { buildCorsHeaders, resolveAllowedOrigin } from "./app/lib/cors";

export function proxy(request: NextRequest) {
  const originHeader = request.headers.get("origin");
  const allowedOrigin = resolveAllowedOrigin(originHeader, request.headers);

  if (request.method === "OPTIONS") {
    if (originHeader && !allowedOrigin) {
      return NextResponse.json(
        {
          success: false,
          message: "Origin not allowed.",
        },
        {
          status: 403,
          headers: {
            Vary: "Origin",
          },
        }
      );
    }

    return new NextResponse(null, {
      status: 204,
      headers: buildCorsHeaders(allowedOrigin, { isPreflight: true }),
    });
  }

  const response = NextResponse.next();
  const corsHeaders = buildCorsHeaders(allowedOrigin);

  Object.entries(corsHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  return response;
}

export const config = {
  matcher: "/api/:path*",
};
