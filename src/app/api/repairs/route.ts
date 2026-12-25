import sharp from "sharp";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { REPORT_IMAGE_POLICY, REPORT_IMAGE_MIN_DIMENSION } from "@/features/reporting/policy";
import { validateImageBytes } from "@/lib/storage/validation";

export const runtime = "nodejs";

function isRole(user: { app_metadata: Record<string, unknown> }, role: string): boolean {
  return user.app_metadata.role === role;
}

function forbidden() {
  return Response.json(
    { error: "Your account is not authorized for this repair action." },
    { status: 403 },
  );
}

export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return Response.json({ error: "Sign in to access the repair workspace." }, { status: 401 });

  const workspace = new URL(request.url).searchParams.get("workspace");
  if (workspace === "worker") {
    if (!isRole(user, "worker")) return forbidden();
    const { data, error } = await supabase
      .from("incidents")
      .select("id,tracking_id,status,latitude,longitude,created_at")
      .in("status", ["OPEN", "COMPLAINT_SUBMITTED", "REPAIR_PENDING"])
      .order("created_at", { ascending: true })
      .limit(100);
    if (error)
      return Response.json(
        { error: "Eligible incidents are temporarily unavailable." },
        { status: 503 },
      );
    return Response.json({ incidents: data });
  }

  if (workspace === "reviewer") {
    if (!isRole(user, "reviewer")) return forbidden();
    const [
      { data: incidents, error: incidentError },
      { data: pendingIncidents, error: reportError },
    ] = await Promise.all([
      supabase
        .from("incidents")
        .select("id,tracking_id,status,latitude,longitude,created_at")
        .eq("status", "REPAIR_PENDING")
        .order("updated_at", { ascending: true })
        .limit(100),
      supabase
        .from("incidents")
        .select("id,tracking_id,status,latitude,longitude,created_at")
        .eq("status", "NEEDS_REVIEW")
        .order("created_at", { ascending: true })
        .limit(100),
    ]);
    if (incidentError)
      return Response.json(
        { error: "Pending repair reviews are temporarily unavailable." },
        { status: 503 },
      );
    if (reportError)
      return Response.json(
        { error: "Pending citizen reports are temporarily unavailable." },
        { status: 503 },
      );

    const submissions = [];
    if (incidents.length) {
      const { data: evidence, error: evidenceError } = await supabase
        .from("repair_evidence")
        .select("id,incident_id,submitter_id,evidence_path,latitude,longitude,notes,created_at")
        .in(
          "incident_id",
          incidents.map((incident) => incident.id),
        )
        .order("created_at", { ascending: false });
      if (evidenceError)
        return Response.json(
          { error: "Repair evidence is temporarily unavailable." },
          { status: 503 },
        );
      const { data: reviewedEvidence, error: reviewHistoryError } = await supabase
        .from("repair_reviews")
        .select("repair_evidence_id")
        .in(
          "incident_id",
          incidents.map((incident) => incident.id),
        );
      if (reviewHistoryError)
        return Response.json(
          { error: "Repair review history is temporarily unavailable." },
          { status: 503 },
        );
      const reviewedIds = new Set(reviewedEvidence.map((review) => review.repair_evidence_id));
      for (const item of evidence.filter((candidate) => !reviewedIds.has(candidate.id))) {
        const incident = incidents.find((candidate) => candidate.id === item.incident_id);
        if (!incident) continue;
        const { data, error } = await supabase.storage
          .from("repair-evidence")
          .createSignedUrl(item.evidence_path, 300);
        if (error) {
          return Response.json(
            { error: "Private repair evidence could not be made available to this reviewer." },
            { status: 503 },
          );
        }
        submissions.push({
          id: item.id,
          submitterId: item.submitter_id,
          notes: item.notes,
          createdAt: item.created_at,
          evidenceUrl: data.signedUrl,
          latitude: item.latitude,
          longitude: item.longitude,
          incident,
        });
      }
    }

    const citizenReports = [];
    if (pendingIncidents.length) {
      const { data: reports, error: citizenReportError } = await supabase
        .from("reports")
        .select("id,incident_id,evidence_path,description,created_at")
        .in(
          "incident_id",
          pendingIncidents.map((incident) => incident.id),
        )
        .order("created_at", { ascending: false });
      if (citizenReportError)
        return Response.json(
          { error: "Citizen report details are temporarily unavailable." },
          { status: 503 },
        );
      for (const report of reports) {
        const incident = pendingIncidents.find((candidate) => candidate.id === report.incident_id);
        if (!incident) continue;
        const { data, error } = await supabase.storage
          .from("report-photos")
          .createSignedUrl(report.evidence_path, 300);
        if (error) {
          return Response.json(
            { error: "Private citizen evidence could not be made available to this reviewer." },
            { status: 503 },
          );
        }
        citizenReports.push({
          id: report.id,
          description: report.description,
          createdAt: report.created_at,
          evidenceUrl: data.signedUrl,
          incident,
        });
      }
    }

    return Response.json({ submissions, citizenReports, reviewerId: user.id });
  }

  return Response.json({ error: "Choose a valid repair workspace." }, { status: 400 });
}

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
    try {
      const formData = await request.formData();
      body = Object.fromEntries(formData.entries()) as Record<string, unknown>;
    } catch {
      return Response.json({ error: "The repair submission could not be read." }, { status: 400 });
    }
  } else {
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return Response.json({ error: "Invalid repair request." }, { status: 400 });
    }
  }

  const action = body.action;

  if (action === "submit") {
    if (!isRole(user, "worker")) return forbidden();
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

    const notes = typeof body.notes === "string" ? body.notes.trim() : "";
    if (notes.length > 1000)
      return Response.json(
        { error: "Keep repair notes to 1,000 characters or fewer." },
        { status: 400 },
      );

    const bytes = new Uint8Array(await image.arrayBuffer());
    const validation = validateImageBytes(bytes, image.type, REPORT_IMAGE_POLICY);
    if (!validation.valid) {
      return Response.json(
        { error: "Use a JPEG, PNG, or WebP repair photo smaller than 10 MB." },
        { status: 400 },
      );
    }
    try {
      const decoded = sharp(Buffer.from(bytes), { limitInputPixels: 40_000_000 });
      const metadata = await decoded.metadata();
      await decoded.stats();
      const expectedFormat = { "image/jpeg": "jpeg", "image/png": "png", "image/webp": "webp" }[
        validation.detectedMimeType
      ];
      if (
        metadata.format !== expectedFormat ||
        !metadata.width ||
        !metadata.height ||
        metadata.width < REPORT_IMAGE_MIN_DIMENSION ||
        metadata.height < REPORT_IMAGE_MIN_DIMENSION
      ) {
        throw new Error("Invalid repair image.");
      }
    } catch {
      return Response.json(
        { error: "This repair photo could not be read. Choose another image." },
        { status: 400 },
      );
    }

    const latitude =
      typeof body.latitude === "string" && body.latitude.trim() ? Number(body.latitude) : null;
    const longitude =
      typeof body.longitude === "string" && body.longitude.trim() ? Number(body.longitude) : null;

    if (
      (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) ||
      (longitude !== null &&
        (!Number.isFinite(longitude) || longitude < -180 || longitude > 180)) ||
      (latitude === null) !== (longitude === null)
    ) {
      return Response.json({ error: "Enter a valid repair location." }, { status: 400 });
    }

    const evidencePath = `repairs/${incidentId}/${user.id}/${submissionKey}/evidence`;
    const { error: uploadError } = await supabase.storage
      .from("repair-evidence")
      .upload(evidencePath, bytes, {
        contentType: validation.detectedMimeType,
        upsert: false,
      });

    if (uploadError && uploadError.statusCode !== "409") {
      return Response.json({ error: "Repair evidence could not be uploaded." }, { status: 503 });
    }

    const { data, error } = await supabase.rpc("submit_repair_evidence_with_notes", {
      p_incident_id: incidentId,
      p_submission_key: submissionKey,
      p_evidence_path: evidencePath,
      p_latitude: latitude,
      p_longitude: longitude,
      p_notes: notes || null,
    });

    if (error) {
      if (!uploadError) {
        const { error: cleanupError } = await supabase.storage
          .from("repair-evidence")
          .remove([evidencePath]);
        if (cleanupError) {
          return Response.json(
            {
              error:
                "Submission failed and the uploaded file could not be removed. Contact the administrator.",
            },
            { status: 503 },
          );
        }
      }
      return Response.json(
        { error: error.message },
        { status: /authorization required|cannot approve/i.test(error.message) ? 403 : 400 },
      );
    }

    if (!data?.[0]) {
      return Response.json({ error: "The repair submission was not recorded." }, { status: 503 });
    }
    return Response.json({ repairEvidence: data[0] }, { status: 201 });
  }

  if (action === "report_review") {
    if (!isRole(user, "reviewer")) return forbidden();
    const reportId = typeof body.reportId === "string" ? body.reportId : "";
    const decision = body.decision;
    const reason = typeof body.reason === "string" ? body.reason.trim() : "";
    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidPattern.test(reportId) || !["approve", "reject"].includes(String(decision))) {
      return Response.json(
        { error: "A valid report ID and decision are required." },
        { status: 400 },
      );
    }
    if (!reason || reason.length > 1000) {
      return Response.json(
        { error: "A review reason of 1 to 1000 characters is required." },
        { status: 400 },
      );
    }
    const validDecision = decision as "approve" | "reject";
    const { data, error } = await supabase.rpc("review_citizen_report", {
      p_report_id: reportId,
      p_decision: validDecision,
      p_reason: reason,
    });
    if (error) {
      return Response.json(
        { error: error.message },
        { status: /authorization required/i.test(error.message) ? 403 : 400 },
      );
    }
    if (!data?.[0])
      return Response.json({ error: "The report review was not recorded." }, { status: 503 });
    return Response.json({ review: data[0] });
  }

  if (action === "review") {
    if (!isRole(user, "reviewer")) return forbidden();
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
      return Response.json(
        { error: error.message },
        { status: /authorization required|cannot approve/i.test(error.message) ? 403 : 400 },
      );
    }

    if (!data?.[0])
      return Response.json({ error: "The review decision was not recorded." }, { status: 503 });
    return Response.json({ review: data[0] });
  }

  return Response.json({ error: "Unsupported repair action." }, { status: 400 });
}
