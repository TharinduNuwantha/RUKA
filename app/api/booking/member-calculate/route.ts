import { NextRequest, NextResponse } from "next/server";
import { calculateMemberBookingTotals } from "@/server/membership/ledger";
import { getPublicCatalog } from "@/server/catalog/service";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { membership_number, service_ids } = body;

    if (!membership_number || !Array.isArray(service_ids) || service_ids.length === 0) {
      return NextResponse.json(
        { error: "membership_number and non-empty service_ids array are required" },
        { status: 400 }
      );
    }

    const { services } = await getPublicCatalog();
    const selectedServices = services.filter((s) => service_ids.includes(s.id));

    if (selectedServices.length === 0) {
      return NextResponse.json(
        { error: "None of the selected services could be found in the catalog" },
        { status: 400 }
      );
    }

    const calculation = await calculateMemberBookingTotals({
      membershipNumber: membership_number,
      services: selectedServices,
    });

    return NextResponse.json({
      success: true,
      calculation: {
        coveredItems: calculation.coveredItems,
        paidItems: calculation.paidItems,
        totalPriceLkr: calculation.totalPriceLkr,
        totalCreditsToReserve: calculation.totalCreditsToReserve,
        membershipNumber: calculation.membership.membership_number,
        cycleId: calculation.cycle.id,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to calculate member booking";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
