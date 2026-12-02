import { NextRequest } from "next/server";
import { getMockLinksResponse } from "@/data/mockLinksApi";

const VALID_CATEGORIES = new Set(["dev", "project", "contact"]);

/**
 * Mock GET /api/links endpoint.
 * Query params:
 * - category: "dev" | "project" | "contact"
 * - q: search keyword (matches title, subtitle, badge)
 * - includeInactive: "true" to include inactive links
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const category = searchParams.get("category");
  const q = searchParams.get("q");
  const includeInactive = searchParams.get("includeInactive") === "true";

  if (category && !VALID_CATEGORIES.has(category)) {
    return Response.json(
      {
        success: false,
        error: {
          code: "INVALID_CATEGORY",
          message: "category must be one of: dev, project, contact",
        },
      },
      { status: 400 },
    );
  }

  const payload = getMockLinksResponse({
    category,
    q,
    includeInactive,
  });

  return Response.json(payload, { status: 200 });
}
