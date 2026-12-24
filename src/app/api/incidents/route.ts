import { listPublicIncidents } from "@/features/incidents";

export async function GET() {
  try {
    const incidents = await listPublicIncidents();
    return Response.json({ incidents });
  } catch {
    return Response.json(
      { error: "Incident information is temporarily unavailable." },
      { status: 503 },
    );
  }
}
