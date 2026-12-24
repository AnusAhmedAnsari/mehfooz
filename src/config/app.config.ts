import { getApplicationUrl } from "@/config/environment";

export const appConfig = {
  url: getApplicationUrl(),
} as const;
