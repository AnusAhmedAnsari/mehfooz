import { getPublicIncidentByTrackingId } from "@/features/incidents";

interface RouteContext {
  params: Promise<{ incidentId: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { incidentId } = await context.params;

  try {
    const incident = await getPublicIncidentByTrackingId(incidentId);

    if (!incident) {
      return Response.json({ error: "Incident not found." }, { status: 404 });
    }

    return Response.json({ incident });
  } catch {
    return Response.json(
      { error: "Incident tracking is temporarily unavailable." },
      { status: 503 },
    );
  }
}
