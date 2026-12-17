import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  generateAdminReports,
  type ReportPeriod,
} from "@/lib/admin-reports";

const VALID_PERIODS = new Set<ReportPeriod>(["7hari", "30hari", "90hari", "semua"]);

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Akses ditolak. Khusus Admin." },
      { status: 403 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const rawPeriod = (searchParams.get("period") ?? "30hari") as ReportPeriod;
    const period: ReportPeriod = VALID_PERIODS.has(rawPeriod)
      ? rawPeriod
      : "30hari";

    const report = await generateAdminReports(period);
    return NextResponse.json(report);
  } catch (error) {
    console.error("GET /api/admin/laporan error:", error);
    return NextResponse.json(
      { error: "Gagal menyusun laporan & ringkasan AI." },
      { status: 500 }
    );
  }
}
