

// import { v4 as uuidv4 } from "uuid";
// import path from "path";
// import fs from "fs/promises";
// import { Submission, SubmissionStatus } from "@/lib/types";

// const SUBMISSIONS_DIR = path.join(process.cwd(), "data", "submissions");

// async function ensureDir() {
//   await fs.mkdir(SUBMISSIONS_DIR, { recursive: true });
// }

// function filePath(id: string) {
//   return path.join(SUBMISSIONS_DIR, `${id}.json`);
// }

// async function readFile(id: string): Promise<Submission | null> {
//   try {
//     const raw = await fs.readFile(filePath(id), "utf-8");
//     return JSON.parse(raw) as Submission;
//   } catch {
//     return null;
//   }
// }

// export async function getAllSubmissions(): Promise<Submission[]> {
//   await ensureDir();
//   try {
//     const files = await fs.readdir(SUBMISSIONS_DIR);
//     const results = await Promise.all(
//       files
//         .filter((f) => f.endsWith(".json"))
//         .map((f) => readFile(f.replace(".json", "")))
//     );
//     return (results.filter(Boolean) as Submission[]).sort(
//       (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
//     );
//   } catch {
//     return [];
//   }
// }

// export async function getSubmissionById(id: string): Promise<Submission | null> {
//   return readFile(id);
// }

// export async function createSubmission(
//   data: Omit<Submission, "id" | "status" | "emailStatus" | "adminNotes" | "submittedAt" | "updatedAt">
// ): Promise<Submission> {
//   await ensureDir();
//   const now = new Date().toISOString();
//   const submission: Submission = {
//     ...data,
//     id: uuidv4(),
//     status: "new",
//     emailStatus: "not_sent",
//     adminNotes: "",
//     submittedAt: now,
//     updatedAt: now,
//   };
//   await fs.writeFile(filePath(submission.id), JSON.stringify(submission, null, 2), "utf-8");
//   return submission;
// }

// export async function updateSubmission(
//   id: string,
//   updates: Partial<Pick<Submission, "status" | "emailStatus" | "adminNotes">>
// ): Promise<Submission | null> {
//   const existing = await readFile(id);
//   if (!existing) return null;
//   const updated: Submission = {
//     ...existing,
//     ...updates,
//     updatedAt: new Date().toISOString(),
//   };
//   await fs.writeFile(filePath(id), JSON.stringify(updated, null, 2), "utf-8");
//   return updated;
// }

// export async function deleteSubmission(id: string): Promise<boolean> {
//   try {
//     await fs.unlink(filePath(id));
//     return true;
//   } catch {
//     return false;
//   }
// }

// export async function getSubmissionStats() {
//   const all = await getAllSubmissions();
//   return {
//     total: all.length,
//     new: all.filter((s) => s.status === "new").length,
//     read: all.filter((s) => s.status === "read").length,
//     responded: all.filter((s) => s.status === "responded").length,
//     archived: all.filter((s) => s.status === "archived").length,
//     emailSent: all.filter((s) => s.emailStatus === "sent").length,
//     emailFailed: all.filter((s) => s.emailStatus === "failed").length,
//   };
// }


import {
  connectDB,
} from "@/lib/mongodb";

import { EmailDeliveryStatus, Submission, SubmissionStatus } from "@/lib/types";
import SubmissionModel from "@/models/Submission";

type SubmissionDatabaseObject = {
   _id: unknown;
   submissionType: string;
   name: string;
   organisation: string;
   email: string;
   subject: string;
   message: string;
   status: SubmissionStatus;
   emailStatus: EmailDeliveryStatus;
   adminNotes: string;
   submittedAt: string;
   updatedAt?: Date | string;
}

function mapSubmission(
  submission: SubmissionDatabaseObject
): Submission {
  
  return {
    id: String(submission._id),
    submissionType: submission.submissionType,
    name: submission.name,
    organisation: submission.organisation ?? "",
    email: submission.email ?? "",
   subject: submission.subject ?? "",
   message: submission.message ?? "",
   status: submission.status ?? "",
   emailStatus: submission.emailStatus ?? "",
   adminNotes: submission.adminNotes ?? "",
   submittedAt: submission.submittedAt,
   updatedAt: submission.updatedAt instanceof Date
        ? submission.updatedAt.toISOString()
        : submission.updatedAt ??
          new Date(0).toISOString(),
  };
}

export async function getAllSubmissions(): Promise<
  Submission[]
> {
  await connectDB();

  const submissions =
    await SubmissionModel.find({})
      .sort({
        updatedAt: -1,
      })
      .lean();

  return (
    (submissions as unknown as SubmissionDatabaseObject[])
  .map(mapSubmission));
}

export async function getSubmissionById(_id: string): Promise<Submission | null> {
  await connectDB();

  const submission =
    await SubmissionModel.findOne({
      _id
    }).lean();

  if (!submission) {
    return null;
  }
    
  return mapSubmission(
    submission as unknown as SubmissionDatabaseObject
  );
}

export async function getSubmissionStats() {
  const all = await getAllSubmissions();
  return {
    total: all.length,
    new: all.filter((s) => s.status === "new").length,
    read: all.filter((s) => s.status === "read").length,
    responded: all.filter((s) => s.status === "responded").length,
    archived: all.filter((s) => s.status === "archived").length,
    emailSent: all.filter((s) => s.emailStatus === "sent").length,
    emailFailed: all.filter((s) => s.emailStatus === "failed").length,
  };
}
