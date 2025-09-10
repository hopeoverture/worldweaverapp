import { createUploadthing, type FileRouter } from "uploadthing/next";
import { getUser } from "@/lib/auth";

const f = createUploadthing();

export const ourFileRouter = {
  worldImage: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
    .middleware(async () => {
      const user = await getUser();
      if (!user) throw new Error("UNAUTHENTICATED");
      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      // You could log analytics or audit here.
      return { uploadedBy: metadata.userId, url: file.url };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;