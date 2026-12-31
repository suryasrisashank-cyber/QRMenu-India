import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { generateQrPosterPdf, generateQrSvg } from "@/lib/qr";
import { getPublicMenuUrl, isSupabaseConfigured } from "@/lib/utils";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return NextResponse.json({ error: "Invalid menu slug." }, { status: 400 });
  }

  const ip = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`qr:${ip}`, 40, 60_000)) {
    return NextResponse.json({ error: "Too many QR requests. Please wait a moment." }, { status: 429 });
  }

  const format = (request.nextUrl.searchParams.get("format") || "png").toLowerCase();
  let restaurantName = slug === "demo" ? "Sri Lakshmi Tiffins & Meals (Demo)" : slug.replace(/-/g, " ");
  let city: string | null = slug === "demo" ? "Vijayawada, AP" : null;

  if (slug !== "demo" && isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data: restaurant } = await supabase
      .from("restaurants")
      .select("name, city, is_published, is_suspended")
      .eq("slug", slug)
      .eq("is_published", true)
      .eq("is_suspended", false)
      .maybeSingle();

    if (!restaurant) {
      return NextResponse.json({ error: "Published restaurant not found." }, { status: 404 });
    }
    restaurantName = restaurant.name;
    city = restaurant.city;
  }

  const menuUrl = getPublicMenuUrl(slug);

  if (format === "svg") {
    const svg = await generateQrSvg(menuUrl, 400);
    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Content-Disposition": `attachment; filename="${slug}-qr.svg"`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  if (format === "pdf") {
    const pdfBytes = await generateQrPosterPdf({
      restaurantName,
      menuUrl,
      city,
    });
    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${slug}-table-poster.pdf"`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  // Default PNG
  const pngBuffer = await QRCode.toBuffer(menuUrl, {
    type: "png",
    width: 600,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#064E3B",
      light: "#FFFFFF",
    },
  });

  return new NextResponse(new Uint8Array(pngBuffer), {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": `attachment; filename="${slug}-qr.png"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
