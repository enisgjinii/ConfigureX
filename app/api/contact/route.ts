import { NextResponse } from "next/server";
import { z } from "zod";
import { Resend } from "resend";

// Initialize Resend lazily or handle missing key gracefully
const getResend = () => {
  if (process.env.RESEND_API_KEY) {
    return new Resend(process.env.RESEND_API_KEY);
  }
  return null;
};

const contactSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  projectType: z.string().min(1, "Project type is required"),
  budget: z.string().min(1, "Budget range is required"),
  details: z.string().min(10, "Please provide more details about your project"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = contactSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid input", details: result.error.flatten() },
        { status: 400 },
      );
    }

    const { firstName, lastName, email, projectType, budget, details } =
      result.data;

    // Save to Firestore
    try {
      // Dynamic import to avoid build-time static generation issues if any
      const { db } = await import("@/lib/firebase");
      const { collection, addDoc, serverTimestamp } =
        await import("firebase/firestore");

      await addDoc(collection(db, "contacts"), {
        firstName,
        lastName,
        email,
        projectType,
        budget,
        details,
        status: "unread",
        createdAt: serverTimestamp(),
      });
    } catch (dbError) {
      console.error("Failed to save contact to Firestore:", dbError);
      // Continue to email sending even if DB save fails
    }

    const resend = getResend();

    // Check if API key is present
    if (!resend) {
      console.warn("RESEND_API_KEY is missing. Logging email to console.");
      console.log("----- MOCK EMAIL SEND -----");
      console.log(`To: egjini17@gmail.com`); // Assuming this is the owner's email
      console.log(`Subject: New Project Inquiry: ${projectType}`);
      console.log(`From: ${firstName} ${lastName} <${email}>`);
      console.log(`Budget: ${budget}`);
      console.log(`Details: ${details}`);
      console.log("---------------------------");

      // Simulate delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      return NextResponse.json(
        { message: "Message sent successfully (Mock mode)" },
        { status: 200 },
      );
    }

    const { data, error } = await resend.emails.send({
      from: "Contact Form <onboarding@resend.dev>", // Default Resend test domain
      to: ["egjini17@gmail.com"], // Send to the user's email
      replyTo: email,
      subject: `New Project Inquiry: ${projectType}`,
      html: `
        <div>
          <h1>New Project Inquiry</h1>
          <p><strong>Name:</strong> ${firstName} ${lastName}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Project Type:</strong> ${projectType}</p>
          <p><strong>Budget:</strong> ${budget}</p>
          <br/>
          <h3>Details:</h3>
          <p>${details.replace(/\n/g, "<br/>")}</p>
        </div>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json(
        { error: "Failed to send email" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { message: "Message sent successfully", data },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error processing contact form:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
