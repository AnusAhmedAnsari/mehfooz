import { createCitizenReport } from "@/features/reporting";
import { REPORT_IMAGE_POLICY } from "@/features/reporting/policy";
import { ReportingError } from "@/features/reporting/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "The report form could not be read." }, { status: 400 });
  }

  const image = formData.get("image");
  const submissionKey = formData.get("submissionKey");
  const latitudeInput = formData.get("latitude");
  const longitudeInput = formData.get("longitude");
  const descriptionInput = formData.get("description");

  if (!(image instanceof File) || image.size === 0) {
    return Response.json({ error: "Choose a photograph before submitting." }, { status: 400 });
  }

  if (image.size > REPORT_IMAGE_POLICY.maxBytes) {
    return Response.json({ error: "Choose an image smaller than 10 MB." }, { status: 413 });
  }

  if (
    typeof submissionKey !== "string" ||
    typeof latitudeInput !== "string" ||
    typeof longitudeInput !== "string"
  ) {
    return Response.json(
      { error: "A report ID and confirmed location are required." },
      { status: 400 },
    );
  }

  const latitude = Number(latitudeInput);
  const longitude = Number(longitudeInput);

  if (
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    return Response.json({ error: "Enter a valid latitude and longitude." }, { status: 400 });
  }

  if (descriptionInput !== null && typeof descriptionInput !== "string") {
    return Response.json({ error: "The description is invalid." }, { status: 400 });
  }

  try {
    const result = await createCitizenReport({
      submissionKey,
      latitude,
      longitude,
      description: typeof descriptionInput === "string" ? descriptionInput : null,
      imageBytes: new Uint8Array(await image.arrayBuffer()),
      declaredMimeType: image.type,
    });

    return Response.json(
      {
        ...result,
        message:
          result.assessment.serviceStatus === "success"
            ? "Report saved. Its AI assessment is advisory and the incident still needs review."
            : "Report saved. AI assessment was unavailable; the incident still needs review.",
      },
      { status: result.duplicateSubmission ? 200 : 201 },
    );
  } catch (error) {
    if (error instanceof ReportingError) {
      return Response.json(
        { error: error.message, code: error.code },
        { status: error.code === "persistence_failure" ? 503 : 400 },
      );
    }

    return Response.json(
      { error: "Report submission is temporarily unavailable. Please try again." },
      { status: 503 },
    );
  }
}
