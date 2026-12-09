import { z } from "zod";

export const scanLibrarySchema = z.object({
  force: z.boolean().default(false),
});

export type ScanLibraryInput = z.infer<typeof scanLibrarySchema>;
