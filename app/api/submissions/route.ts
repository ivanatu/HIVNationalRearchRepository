// import { NextRequest, NextResponse } from "next/server";
// import { createSubmission, getAllSubmissions } from "@/lib/data/submissions";

// // GET /api/submissions — list all submissions (admin only — protected by middleware)
// export async function GET() {
//   try {
//     const submissions = await getAllSubmissions();
//     return NextResponse.json(submissions);
//   } catch {
//     return NextResponse.json({ error: "Failed to load submissions" }, { status: 500 });
//   }
// }

// // POST /api/submissions — create new submission (public, from contact form)
// export async function POST(req: NextRequest) {
//   try {
//     const body = await req.json();
//     const { submissionType, name, organisation, email, subject, message } = body;

//     // Basic validation
//     if (!name || !email || !subject || !message) {
//       return NextResponse.json({ error: "Required fields are missing." }, { status: 400 });
//     }
//     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
//       return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
//     }

//     // Attempt to send notification email
//     let emailStatus: "sent" | "not_sent" | "failed" = "not_sent";
//     const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "agrienergy@nrep.go.ug";

//     try {
//       // Try nodemailer if SMTP env vars are configured
//       const smtpHost = process.env.SMTP_HOST;
//       const smtpUser = process.env.SMTP_USER;
//       const smtpPass = process.env.SMTP_PASS;
//       const smtpFrom = process.env.SMTP_FROM ?? smtpUser ?? contactEmail;

//       if (smtpHost && smtpUser && smtpPass) {
//         const nodemailer = await import("nodemailer");
//         const transporter = nodemailer.default.createTransport({
//           host: smtpHost,
//           port: Number(process.env.SMTP_PORT ?? 587),
//           secure: process.env.SMTP_SECURE === "true",
//           auth: { user: smtpUser, pass: smtpPass },
//         });

//         await transporter.sendMail({
//           from: `"Agri-Energy Desk" <${smtpFrom}>`,
//           to: contactEmail,
//           replyTo: email,
//           subject: `[Agri-Energy Desk] ${submissionType ?? "Enquiry"}: ${subject}`,
//           html: `
//             <h2 style="color:#1a6636">New Agri-Energy Desk Submission</h2>
//             <table cellpadding="6" style="border-collapse:collapse;width:100%;max-width:600px;font-family:sans-serif;font-size:14px">
//               <tr><td style="color:#555;width:140px"><strong>Type</strong></td><td>${submissionType ?? "—"}</td></tr>
//               <tr><td style="color:#555"><strong>Name</strong></td><td>${name}</td></tr>
//               <tr><td style="color:#555"><strong>Organisation</strong></td><td>${organisation ?? "—"}</td></tr>
//               <tr><td style="color:#555"><strong>Email</strong></td><td><a href="mailto:${email}">${email}</a></td></tr>
//               <tr><td style="color:#555"><strong>Subject</strong></td><td>${subject}</td></tr>
//             </table>
//             <h3 style="color:#1a6636;margin-top:20px">Message</h3>
//             <p style="background:#f5f5f5;padding:12px;border-radius:6px;font-size:14px">${message.replace(/\n/g, "<br>")}</p>
//             <hr style="margin:24px 0;border:none;border-top:1px solid #eee"/>
//             <p style="color:#aaa;font-size:12px">Submitted via Agri-Energy Desk Contact Form — ${new Date().toLocaleString("en-UG", { timeZone: "Africa/Kampala" })} EAT</p>
//           `,
//           text: `New Agri-Energy Desk Submission\n\nType: ${submissionType}\nName: ${name}\nOrganisation: ${organisation}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
//         });

//         // Also send a confirmation to the submitter
//         await transporter.sendMail({
//           from: `"Agri-Energy Desk" <${smtpFrom}>`,
//           to: email,
//           subject: `Thank you for your submission — Agri-Energy Desk`,
//           html: `
//             <h2 style="color:#1a6636">Thank you, ${name}!</h2>
//             <p style="font-family:sans-serif;font-size:14px;color:#333">
//               We have received your submission "<strong>${subject}</strong>" and will review it shortly.
//             </p>
//             <p style="font-family:sans-serif;font-size:14px;color:#555">
//               The Agri-Energy Desk team will respond to <a href="mailto:${email}">${email}</a> within 5 business days.
//             </p>
//             <hr style="margin:24px 0;border:none;border-top:1px solid #eee"/>
//             <p style="font-family:sans-serif;font-size:12px;color:#aaa">Agri-Energy Desk — Uganda National Platform · agrienergy@nrep.go.ug</p>
//           `,
//           text: `Thank you for your submission, ${name}! We received "${subject}" and will review it shortly.`,
//         });

//         emailStatus = "sent";
//       }
//       // If no SMTP config, leave as "not_sent" (will be visible in admin as pending)
//     } catch (emailErr) {
//       console.error("Email send failed:", emailErr);
//       emailStatus = "failed";
//     }

//     // Always save regardless of email status
//     const submission = await createSubmission({
//       submissionType: submissionType ?? "General Enquiry",
//       name,
//       organisation: organisation ?? "",
//       email,
//       subject,
//       message,
//     });

//     // Update with email status
//     const { updateSubmission } = await import("@/lib/data/submissions");
//     await updateSubmission(submission.id, { emailStatus });

//     return NextResponse.json(
//       { message: "Submission received successfully.", id: submission.id, emailStatus },
//       { status: 201 }
//     );
//   } catch (err) {
//     console.error("Submission POST error:", err);
//     return NextResponse.json({ error: "Failed to save submission." }, { status: 500 });
//   }
// }
import { NextRequest } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/permissions";
import { transformDocument, transformList } from "@/lib/api/transformers";
import { createSubmissionSchema } from "@/lib/validators/submission";
import { logAudit } from "@/lib/audit";

import SubmissionModel from "@/models/Submission";
import type {
  Submission,
} from "@/lib/types";
import { withApiHandler } from "@/lib/api/route-handler";
import { getAllSubmissions, getSubmissionById } from "@/lib/data/submissions";
import {
  slugify,
} from "@/lib/utils/slug";
import { createdResponse } from "@/lib/api/responses";

export const GET =
  withApiHandler(async () => {
    await requireRole(["SUPER_ADMIN", "ADMIN", "REVIEWER"]);
    const resources =
      await getAllSubmissions();

    return Response.json({
      data: resources,
      total: resources.length,
      page: 1,
      pageSize:
        resources.length,
    });
  });


  // export const POST =
  //   withApiHandler(
  //     async (
  //       request: Request
  //     ) => {
  
  //       await connectDB();
  
  //       const body =
  //         await request.json();
  
  //       const validated =
  //         createSubmissionSchema.parse(body);
  
  //       const baseSlug =
  //         slugify(validated.name);
  
  //       let slug = baseSlug;
  //       let counter = 2;
  
  //       while (
  //         await SubmissionModel.exists({
  //           slug,
  //         })
  //       ) {
  //         slug =
  //           `${baseSlug}-${counter}`;
  //         counter += 1;
  //       }
  
        
  
  //       const submission =
  //         await SubmissionModel.create({
  //           ...validated,
  //           slug,
  //         });
  
  //       await logAudit({
  //         entity: "Submission",
  //         entityId: submission._id.toString(),
  //         action: "CREATE",
  //         changes: {
  //           name: validated.name,
  //           slug,
  //         },
  //         userId: "",
  //         userEmail: ""
  //       });
  
  //       const created =
  //         await getSubmissionById(
  //           slug
  //         );
  
  //       return createdResponse<
  //         Submission | null
  //       >(
  //         created,
  //         "Submission created successfully"
  //       );
  //     }
  //   );
// export async function GET(req: NextRequest) {
//   try {
//     await requireRole(["SUPER_ADMIN", "ADMIN", "REVIEWER"]);

//     await connectDB();

//     const { searchParams } = new URL(req.url);

//     const page = Math.max(Number(searchParams.get("page") || 1), 1);
//     const pageSize = Math.max(Number(searchParams.get("pageSize") || 10), 1);

//     const search = searchParams.get("search");
//     const status = searchParams.get("status");
//     const submissionType = searchParams.get("submissionType");
//     const emailStatus = searchParams.get("emailStatus");

//     const filter: Record<string, any> = {};

//     if (search) {
//       filter.$text = { $search: search };
//     }

//     if (status) {
//       filter.status = status;
//     }

//     if (submissionType) {
//       filter.submissionType = submissionType;
//     }

//     if (emailStatus) {
//       filter.emailStatus = emailStatus;
//     }

//     const total = await Submission.countDocuments(filter);

//     const submissions = await Submission.find(filter)
//       .sort({ createdAt: -1 })
//       .skip((page - 1) * pageSize)
//       .limit(pageSize);

//     return Response.json({
//       data: transformList(submissions),
//       total,
//       page,
//       pageSize,
//     });
//   } catch (error: any) {
//     return Response.json(
//       { error: error.message || "Unauthorized" },
//       { status: 401 }
//     );
//   }
// }

// export async function POST(req: Request) {
//   try {
//     await connectDB();

//     const body = await req.json();
//     const validated = createSubmissionSchema.parse(body);

//     const submission = await Submission.create({
//       ...validated,
//       status: "new",
//       emailStatus: "not_sent",
//       adminNotes: "",
//       submittedAt: new Date(),
//     });

//     return Response.json(transformDocument(submission), {
//       status: 201,
//     });
//   } catch (error: any) {
//     return Response.json(
//       { error: error.message || "Failed to submit form" },
//       { status: 400 }
//     );
//   }
// }

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();
    const validated = createSubmissionSchema.parse(body);
     const { submissionType, name, organisation, email, subject, message } = body;

    if (!name || !email || !subject || !message) {
      return Response.json({ error: "Required fields are missing." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: "Invalid email address." }, { status: 400 });
    }

    const submission = await SubmissionModel.create({
      ...validated,
      status: "new",
      emailStatus: "not_sent",
      adminNotes: "",
      submittedAt: new Date(),
    });

    return Response.json(transformDocument(submission), {
      status: 201,
    });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to submit form" },
      { status: 400 }
    );
  }
}