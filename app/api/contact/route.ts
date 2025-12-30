import { NextResponse } from "next/server";
import { z } from "zod";
import nodemailer from "nodemailer";
import {
  ContactInquiryEmail,
  ContactInquiryEmailText,
} from "@/components/emails/contact-inquiry-email";

const contactSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  company: z.string().optional(),
  website: z.string().optional(),
  projectType: z.string().min(1, "Project type is required"),
  budget: z.string().min(1, "Budget range is required"),
  timeline: z.string().min(1, "Timeline is required"),
  details: z.string().min(10, "Please provide more details about your project"),
});

// Create transporter - configure with your SMTP settings
const createTransporter = () => {
  // Check if SMTP credentials are configured
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || "587"),
    secure: process.env.SMTP_SECURE === "true", // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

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

    const { firstName, lastName, email, phone, company, website, projectType, budget, timeline, details } =
      result.data;

    // Save to Firestore
    try {
      const { db } = await import("@/lib/firebase");
      const { collection, addDoc, serverTimestamp } =
        await import("firebase/firestore");

      await addDoc(collection(db, "contacts"), {
        firstName,
        lastName,
        email,
        phone: phone || "",
        company: company || "",
        website: website || "",
        projectType,
        budget,
        timeline,
        details,
        status: "unread",
        createdAt: serverTimestamp(),
      });
    } catch (dbError) {
      console.error("Failed to save contact to Firestore:", dbError);
      // Continue to email sending even if DB save fails
    }

    const transporter = createTransporter();

    // Check if SMTP is configured
    if (!transporter) {
      console.warn("SMTP is not configured. Logging email to console.");
      console.log("----- MOCK EMAIL SEND -----");
      console.log(`To: egjini17@gmail.com`);
      console.log(`Subject: New Project Inquiry: ${projectType}`);
      console.log(`From: ${firstName} ${lastName} <${email}>`);
      console.log(`Phone: ${phone || "Not provided"}`);
      console.log(`Company: ${company || "Not provided"}`);
      console.log(`Website: ${website || "Not provided"}`);
      console.log(`Budget: ${budget}`);
      console.log(`Timeline: ${timeline}`);
      console.log(`Details: ${details}`);
      console.log("---------------------------");

      // Simulate delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      return NextResponse.json(
        { message: "Message sent successfully (Mock mode - SMTP not configured)" },
        { status: 200 },
      );
    }

    // Generate email content
    const htmlContent = ContactInquiryEmail({
      firstName,
      lastName,
      email,
      phone,
      company,
      website,
      projectType,
      budget,
      timeline,
      details,
    });

    const textContent = ContactInquiryEmailText({
      firstName,
      lastName,
      email,
      phone,
      company,
      website,
      projectType,
      budget,
      timeline,
      details,
    });

    // Send email
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: "egjini17@gmail.com",
      replyTo: email,
      subject: `New Project Inquiry: ${projectType} - ${firstName} ${lastName}`,
      text: textContent,
      html: htmlContent,
    });

    console.log("Email sent successfully:", info.messageId);

    return NextResponse.json(
      { message: "Message sent successfully", messageId: info.messageId },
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
