import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return Response.json(
      { error: "Sign in to submit or review repair evidence." },
      { status: 401 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Invalid repair request." }, { status: 400 });
  }

  const action = body.action;

  if (action === "submit") {
    return Response.json(
      {
        error:
          "Upload the repair photo to the private repair-evidence bucket, then call submit_repair_evidence with the worker's authenticated session.",
        code: "manual_evidence_upload_required",
      },
      { status: 501 },
    );
  }

  if (action === "review") {
    const evidenceId = typeof body.repairEvidenceId === "string" ? body.repairEvidenceId : "";
    const decision = body.decision;
    const reason = typeof body.reason === "string" ? body.reason.trim() : "";

    if (!evidenceId || !["approve", "reject", "request_more"].includes(String(decision))) {
      return Response.json(
        { error: "A repair evidence ID and valid decision are required." },
        { status: 400 },
      );
    }

    if (!reason || reason.length > 1000) {
      return Response.json(
        { error: "A review reason of 1 to 1000 characters is required." },
        { status: 400 },
      );
    }

    const validDecision = decision as "approve" | "reject" | "request_more";
    const { data, error } = await supabase.rpc("review_repair_evidence", {
      p_repair_evidence_id: evidenceId,
      p_decision: validDecision,
      p_reason: reason,
    });

    if (error) {
      return Response.json({ error: error.message }, { status: 403 });
    }

    return Response.json({ review: data?.[0] ?? null });
  }

  return Response.json({ error: "Unsupported repair action." }, { status: 400 });
}
