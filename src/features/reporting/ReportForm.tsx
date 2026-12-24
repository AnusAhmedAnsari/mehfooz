"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MapLoader } from "@/features/map/MapLoader";
import { getCurrentBrowserPosition } from "@/lib/geolocation/browser";
import { mapConfig } from "@/config/map.config";
import {
  GEOLOCATION_TIMEOUT_MS,
  REPORT_DESCRIPTION_MAX_LENGTH,
  REPORT_IMAGE_POLICY,
} from "@/features/reporting/policy";

interface ReportApiResponse {
  error?: string;
  incident?: {
    trackingId: string;
  };
}

function parseCoordinate(value: string, min: number, max: number): number | null {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= min && parsed <= max ? parsed : null;
}

export function ReportForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const submissionKeyRef = useRef<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [latitudeInput, setLatitudeInput] = useState("");
  const [longitudeInput, setLongitudeInput] = useState("");
  const [locationMessage, setLocationMessage] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");

  const latitude = parseCoordinate(latitudeInput, -90, 90);
  const longitude = parseCoordinate(longitudeInput, -180, 180);
  const position = useMemo<[number, number] | null>(
    () => (latitude !== null && longitude !== null ? [latitude, longitude] : null),
    [latitude, longitude],
  );

  useEffect(
    () => () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    },
    [],
  );

  function chooseImage(file?: File) {
    setError("");
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = null;

    if (!file) {
      setImage(null);
      setPreviewUrl("");
      return;
    }

    if (file.type && !REPORT_IMAGE_POLICY.acceptedMimeTypes.some((type) => type === file.type)) {
      setImage(null);
      setPreviewUrl("");
      setError("Use a JPEG, PNG, or WebP image.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > REPORT_IMAGE_POLICY.maxBytes) {
      setImage(null);
      setPreviewUrl("");
      setError("Choose an image smaller than 10 MB.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setImage(file);
    previewUrlRef.current = URL.createObjectURL(file);
    setPreviewUrl(previewUrlRef.current);
  }

  async function useMyLocation() {
    setError("");
    setIsLocating(true);
    setLocationMessage("Requesting your location…");

    try {
      const result = await getCurrentBrowserPosition({
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: GEOLOCATION_TIMEOUT_MS,
      });
      setLatitudeInput(result.coords.latitude.toFixed(6));
      setLongitudeInput(result.coords.longitude.toFixed(6));
      setLocationMessage("Location found. Tap the map to adjust the pin if needed.");
    } catch {
      setLocationMessage("Location was unavailable. Tap the map or enter coordinates manually.");
    } finally {
      setIsLocating(false);
    }
  }

  function setPosition(next: [number, number]) {
    setLatitudeInput(next[0].toFixed(6));
    setLongitudeInput(next[1].toFixed(6));
    setLocationMessage("Map pin selected. You can still fine-tune the coordinates.");
    setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!image) {
      setError("Add a clear photo of the hazard first.");
      return;
    }

    if (latitude === null || longitude === null) {
      setError("Choose a location on the map or enter valid coordinates.");
      return;
    }

    if (description.trim().length > REPORT_DESCRIPTION_MAX_LENGTH) {
      setError(`Keep your note to ${REPORT_DESCRIPTION_MAX_LENGTH} characters or fewer.`);
      return;
    }

    if (!submissionKeyRef.current) {
      submissionKeyRef.current = crypto.randomUUID();
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.set("submissionKey", submissionKeyRef.current);
      formData.set("image", image);
      formData.set("latitude", String(latitude));
      formData.set("longitude", String(longitude));
      formData.set("description", description.trim());

      const response = await fetch("/api/reports", {
        method: "POST",
        body: formData,
      });
      const body = (await response.json()) as ReportApiResponse;

      if (!response.ok || !body.incident?.trackingId) {
        throw new Error(body.error || "Your report could not be submitted. Please try again.");
      }

      router.push(`/track/${encodeURIComponent(body.incident.trackingId)}`);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Your report could not be submitted. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="report-form" onSubmit={handleSubmit}>
      <section className="report-form-card">
        <div className="form-section-heading">
          <span className="form-step">01</span>
          <div>
            <h2>Add a photo</h2>
            <p>Take it from a safe distance. A clear view helps reviewers.</p>
          </div>
        </div>

        <input
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          className="visually-hidden"
          onChange={(event) => chooseImage(event.currentTarget.files?.[0])}
          ref={fileInputRef}
          type="file"
        />
        {image && previewUrl ? (
          <div className="photo-preview-wrap">
            {/* A local object URL is only used for the citizen's pre-submit preview. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt="Selected hazard evidence preview"
              className="photo-preview"
              src={previewUrl}
            />
            <div className="photo-preview-meta">
              <div>
                <strong>{image.name}</strong>
                <span>{(image.size / (1024 * 1024)).toFixed(1)} MB · private evidence</span>
              </div>
              <button
                className="text-button"
                onClick={() => fileInputRef.current?.click()}
                type="button"
              >
                Change photo
              </button>
            </div>
          </div>
        ) : (
          <button
            className="photo-dropzone"
            onClick={() => fileInputRef.current?.click()}
            type="button"
          >
            <span aria-hidden="true" className="upload-icon">
              <svg viewBox="0 0 28 28" fill="none">
                <path
                  d="M14 18V5m0 0L9.5 9.5M14 5l4.5 4.5M5 17v5h18v-5"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.7"
                />
              </svg>
            </span>
            <strong>Choose or take a photo</strong>
            <span>JPEG, PNG, or WebP · up to 10 MB</span>
          </button>
        )}
      </section>

      <section className="report-form-card">
        <div className="form-section-heading">
          <span className="form-step">02</span>
          <div>
            <h2>Pin the location</h2>
            <p>Your location is used to place this report on the incident map.</p>
          </div>
        </div>

        <div className="location-toolbar">
          <p>
            {locationMessage ||
              "Use GPS, tap the map, or enter coordinates. Please confirm the pin before sending."}
          </p>
          <button
            className="button button-outline button-small"
            disabled={isLocating}
            onClick={useMyLocation}
            type="button"
          >
            <span aria-hidden="true">⌖</span>
            {isLocating ? "Finding you…" : "Use my location"}
          </button>
        </div>
        <div className="report-map-wrap">
          <MapLoader
            center={position ?? mapConfig.initialCenter}
            onPositionChange={setPosition}
            selectedPosition={position}
          />
          <span className="map-tap-hint">Tap map to place your pin</span>
        </div>
        <div className="coordinates-grid">
          <label className="field-label">
            Latitude
            <input
              inputMode="decimal"
              max="90"
              min="-90"
              onChange={(event) => setLatitudeInput(event.currentTarget.value)}
              placeholder="e.g. 24.8607"
              step="any"
              type="number"
              value={latitudeInput}
            />
          </label>
          <label className="field-label">
            Longitude
            <input
              inputMode="decimal"
              max="180"
              min="-180"
              onChange={(event) => setLongitudeInput(event.currentTarget.value)}
              placeholder="e.g. 67.0011"
              step="any"
              type="number"
              value={longitudeInput}
            />
          </label>
        </div>
      </section>

      <section className="report-form-card">
        <div className="form-section-heading">
          <span className="form-step">03</span>
          <div>
            <h2>
              Add a note <span className="optional-label">Optional</span>
            </h2>
            <p>Share a helpful detail without including personal information.</p>
          </div>
        </div>
        <label className="field-label">
          Description
          <textarea
            maxLength={REPORT_DESCRIPTION_MAX_LENGTH}
            onChange={(event) => setDescription(event.currentTarget.value)}
            placeholder="What should a reviewer know about this location?"
            rows={4}
            value={description}
          />
        </label>
        <div className="field-footnote">
          <span>Do not include names, phone numbers, or other sensitive information.</span>
          <span>
            {description.length}/{REPORT_DESCRIPTION_MAX_LENGTH}
          </span>
        </div>
      </section>

      {error ? (
        <div aria-live="polite" className="form-error" role="alert">
          <span aria-hidden="true">!</span> {error}
        </div>
      ) : null}

      <div className="report-submit-row">
        <p>
          Submitting sends your photo and selected location to Mehfooz for review. It does not file
          an official authority complaint.
        </p>
        <button
          className="button button-primary submit-report-button"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Sending report…" : "Review and submit"}
          {!isSubmitting ? <span aria-hidden="true">↗</span> : null}
        </button>
      </div>
    </form>
  );
}
