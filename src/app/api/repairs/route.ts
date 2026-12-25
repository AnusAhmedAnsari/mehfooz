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

  const contentType = request.headers.get("content-type") || "";
  let body: Record<string, unknown> = {};

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    body = Object.fromEntries(formData.entries()) as Record<string, unknown>;
  } else {
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return Response.json({ error: "Invalid repair request." }, { status: 400 });
    }
  }

  const action = body.action;

  if (action === "submit") {
    const incidentId = typeof body.incidentId === "string" ? body.incidentId : "";
    const submissionKey = typeof body.submissionKey === "string" ? body.submissionKey : "";
    const image = body.image;
    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (
      !uuidPattern.test(incidentId) ||
      !uuidPattern.test(submissionKey) ||
      !(image instanceof File)
    ) {
      return Response.json(
        { error: "A valid incident ID, submission key, and repair photo are required." },
        { status: 400 },
      );
    }

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(image.type) ||
      image.size > 10 * 1024 * 1024
    ) {
      return Response.json(
        { error: "Use a JPEG, PNG, or WebP repair photo smaller than 10 MB." },
        { status: 400 },
      );
    }

    const latitude =
      typeof body.latitude === "string" && body.latitude.trim() ? Number(body.latitude) : null;
    const longitude =
      typeof body.longitude === "string" && body.longitude.trim() ? Number(body.longitude) : null;

    if (
      (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) ||
      (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180))
    ) {
      return Response.json({ error: "Enter a valid repair location." }, { status: 400 });
    }

    const evidencePath = `repairs/${incidentId}/${user.id}/${submissionKey}/evidence`;
    const { error: uploadError } = await supabase.storage
      .from("repair-evidence")
      .upload(evidencePath, await image.arrayBuffer(), {
        contentType: image.type,
        upsert: false,
      });

    if (uploadError) {
      return Response.json({ error: "Repair evidence could not be uploaded." }, { status: 503 });
    }

    const { data, error } = await supabase.rpc("submit_repair_evidence", {
      p_incident_id: incidentId,
      p_submission_key: submissionKey,
      p_evidence_path: evidencePath,
      p_latitude: latitude,
      p_longitude: longitude,
    });

    if (error) {
      return Response.json({ error: error.message }, { status: 403 });
    }

    return Response.json({ repairEvidence: data?.[0] ?? null }, { status: 201 });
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
