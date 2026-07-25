import { challengeOptions } from "@/db/schema";
import { createCollectionHandlers } from "@/lib/admin-api";

export const { GET, POST } = createCollectionHandlers(
  challengeOptions,
  "challengeOptions"
);
