export const privateStorageBuckets = {
  reportPhotos: "report-photos",
  repairEvidence: "repair-evidence",
} as const;

export type PrivateStorageBucket =
  (typeof privateStorageBuckets)[keyof typeof privateStorageBuckets];
