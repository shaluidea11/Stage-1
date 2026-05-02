/**
 * Server-side proxy for the notifications API.
 * Bypasses CORS by fetching from the external API on the server.
 */

import { NextRequest, NextResponse } from "next/server";

const BASE_URL = "http://20.207.122.201/evaluation-service";
const AUTH_TOKEN =
  "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJzbDcxMTJAc3JtaXN0LmVkdS5pbiIsImV4cCI6MTc3NzcwNjU4MiwiaWF0IjoxNzc3NzA1NjgyLCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiOWQ2MTQ3MzEtMDNjMy00NzlkLWFkMTUtNWI4MmU5NTJhMDhjIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoic2hhbHUiLCJzdWIiOiIwYzZiYWE0MC0wZjNiLTRiNzAtOWZiNy1lMGZkM2FlNWQ0NDEifSwiZW1haWwiOiJzbDcxMTJAc3JtaXN0LmVkdS5pbiIsIm5hbWUiOiJzaGFsdSIsInJvbGxObyI6InJhMjMxMTAwMzA1MDAzNyIsImFjY2Vzc0NvZGUiOiJRa2JweEgiLCJjbGllbnRJRCI6IjBjNmJhYTQwLTBmM2ItNGI3MC05ZmI3LWUwZmQzYWU1ZDQ0MSIsImNsaWVudFNlY3JldCI6ImtyV2dIY1prZGJqQVN6anIifQ.P5bgvd7Dhd4fGkoqXYANHITEFHeB4qKsPM81fhURAgU";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  // Forward query params
  const query = new URLSearchParams();
  const limit = searchParams.get("limit");
  const page = searchParams.get("page");
  const type = searchParams.get("notification_type");

  if (limit) query.set("limit", limit);
  if (page) query.set("page", page);
  if (type) query.set("notification_type", type);

  const url = query.toString()
    ? `${BASE_URL}/notifications?${query.toString()}`
    : `${BASE_URL}/notifications`;

  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: AUTH_TOKEN,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Upstream API error: ${res.status}` },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: `Proxy fetch failed: ${msg}` },
      { status: 502 }
    );
  }
}
