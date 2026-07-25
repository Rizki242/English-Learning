import { challenges } from "@/db/schema";
import { createItemHandlers } from "@/lib/admin-api";

export const { GET, PUT, DELETE } = createItemHandlers(challenges);
