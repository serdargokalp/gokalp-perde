import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getInitialOrders } from "@/data/seedOrders";
import { calculateRFM, RFMCustomer, RFM_SEGMENTS, RFMSegmentKey } from "@/utils/rfm";

interface MaterializedViewData {
  lastUpdated: string;
  executionTimeMs: number;
  totalOrdersProcessed: number;
  deliveredOrdersCount: number;
  uniqueCustomersCount: number;
  totalDeliveredRevenue: number;
  segmentDistribution: Record<
    string,
    {
      name: string;
      tag: string;
      count: number;
      percentage: number;
      totalRevenue: number;
      colorHex: string;
      strategy: string;
    }
  >;
  rfMatrix: Record<string, number>;
  topChampions: Array<{
    name: string;
    phone: string;
    recencyDays: number;
    frequency: number;
    monetary: number;
    rfmScore: string;
  }>;
  customersCount: number;
  customers: RFMCustomer[];
}

const MATERIALIZED_VIEW_PATH = path.join(
  process.cwd(),
  "src",
  "data",
  "rfmMaterializedView.json"
);

/**
 * Execute RFM Batch computation and generate Materialized View snapshot
 */
function executeRfmBatchJob(): MaterializedViewData {
  const startTime = Date.now();

  const allOrders = getInitialOrders();
  const deliveredOrders = allOrders.filter((o) => o.status === "delivered");
  const targetOrders = deliveredOrders.length > 0 ? deliveredOrders : allOrders.filter((o) => o.status !== "cancelled");

  const customers = calculateRFM(allOrders);

  // Segment distribution aggregation
  const segmentStats: Record<
    string,
    {
      name: string;
      tag: string;
      count: number;
      percentage: number;
      totalRevenue: number;
      colorHex: string;
      strategy: string;
    }
  > = {};

  (Object.keys(RFM_SEGMENTS) as RFMSegmentKey[]).forEach((key) => {
    const meta = RFM_SEGMENTS[key];
    segmentStats[key] = {
      name: meta.name,
      tag: meta.tag,
      count: 0,
      percentage: 0,
      totalRevenue: 0,
      colorHex: meta.colorHex,
      strategy: meta.strategy,
    };
  });

  const rfMatrix: Record<string, number> = {};
  for (let r = 1; r <= 5; r++) {
    for (let f = 1; f <= 5; f++) {
      rfMatrix[`R${r}_F${f}`] = 0;
    }
  }

  let totalDeliveredRevenue = 0;

  customers.forEach((c) => {
    const segKey = c.segment.key;
    if (segmentStats[segKey]) {
      segmentStats[segKey].count += 1;
      segmentStats[segKey].totalRevenue += c.monetary;
    }
    totalDeliveredRevenue += c.monetary;

    const cellKey = `R${c.rScore}_F${c.fScore}`;
    rfMatrix[cellKey] = (rfMatrix[cellKey] || 0) + 1;
  });

  const totalCount = customers.length || 1;
  Object.keys(segmentStats).forEach((key) => {
    segmentStats[key].percentage = Number(
      ((segmentStats[key].count / totalCount) * 100).toFixed(1)
    );
  });

  // Top 5 VIP Champions
  const topChampions = customers
    .filter((c) => c.segment.key === "champions" || c.segment.key === "loyal")
    .slice(0, 5)
    .map((c) => ({
      name: c.name,
      phone: c.phone,
      recencyDays: c.recencyDays,
      frequency: c.frequency,
      monetary: c.monetary,
      rfmScore: c.rfmScore,
    }));

  const executionTimeMs = Date.now() - startTime;

  const data: MaterializedViewData = {
    lastUpdated: new Date().toISOString(),
    executionTimeMs,
    totalOrdersProcessed: allOrders.length,
    deliveredOrdersCount: targetOrders.length,
    uniqueCustomersCount: customers.length,
    totalDeliveredRevenue,
    segmentDistribution: segmentStats,
    rfMatrix,
    topChampions,
    customersCount: customers.length,
    customers,
  };

  // Atomically persist Materialized View to disk
  try {
    const dir = path.dirname(MATERIALIZED_VIEW_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmpPath = `${MATERIALIZED_VIEW_PATH}.tmp.${Date.now()}`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(tmpPath, MATERIALIZED_VIEW_PATH);
  } catch (err) {
    console.error("[RFM-BATCH] Failed to write materialized view file:", err);
  }

  return data;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const forceRefresh = searchParams.get("refresh") === "true";

    if (!forceRefresh && fs.existsSync(MATERIALIZED_VIEW_PATH)) {
      try {
        const fileContent = fs.readFileSync(MATERIALIZED_VIEW_PATH, "utf8");
        const cached = JSON.parse(fileContent) as MaterializedViewData;
        return NextResponse.json({
          source: "materialized_view_cache",
          ...cached,
        });
      } catch (e) {
        // Fallback to recalculation if corrupted
      }
    }

    const freshlyCalculated = executeRfmBatchJob();
    return NextResponse.json({
      source: "fresh_execution",
      ...freshlyCalculated,
    });
  } catch (err: any) {
    console.error("[RFM-BATCH-GET-ERROR]", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to retrieve RFM view" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    let triggeredBy = "cron_scheduler";
    try {
      const body = await request.json();
      if (body?.triggeredBy) triggeredBy = body.triggeredBy;
    } catch (e) {}

    const result = executeRfmBatchJob();

    return NextResponse.json({
      success: true,
      message: "Gecelik Dinamik RFM Materialized View batch job başarıyla tamamlandı.",
      job: "DL-TASK-03",
      triggeredBy,
      executedAt: result.lastUpdated,
      executionTimeMs: result.executionTimeMs,
      summary: {
        totalOrdersProcessed: result.totalOrdersProcessed,
        deliveredOrdersCount: result.deliveredOrdersCount,
        uniqueCustomersCount: result.uniqueCustomersCount,
        totalDeliveredRevenue: result.totalDeliveredRevenue,
        championsCount: result.segmentDistribution.champions?.count || 0,
        loyalCount: result.segmentDistribution.loyal?.count || 0,
      },
      materializedViewPath: MATERIALIZED_VIEW_PATH,
    });
  } catch (err: any) {
    console.error("[RFM-BATCH-POST-ERROR]", err);
    return NextResponse.json(
      {
        success: false,
        error: `RFM batch execution failed: ${err.message || String(err)}`,
      },
      { status: 500 }
    );
  }
}
