import { NextRequest, NextResponse } from "next/server";
import { getPayTrInstallments } from "@/utils/paytr";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const amountParam = searchParams.get("amount");
    const refreshParam = searchParams.get("refresh");

    const amount = amountParam ? parseFloat(amountParam) : 4850;
    const forceRefresh = refreshParam === "true" || refreshParam === "1";

    if (isNaN(amount) || amount <= 0) {
      return NextResponse.json(
        { success: false, error: "Geçersiz tutar parametresi" },
        { status: 400 }
      );
    }

    const rates = await getPayTrInstallments(amount, forceRefresh);

    return NextResponse.json(rates, {
      status: 200,
      headers: {
        "Cache-Control": forceRefresh
          ? "no-store"
          : "public, s-maxage=3600, stale-while-revalidate=7200",
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Sunucu hatası" },
      { status: 500 }
    );
  }
}
