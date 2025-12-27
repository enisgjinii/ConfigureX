import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

const getResend = () => {
    if (process.env.RESEND_API_KEY) {
        return new Resend(process.env.RESEND_API_KEY);
    }
    return null;
};

export async function POST(req: NextRequest) {
    try {
        const { recipients, subject, body } = await req.json();

        if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
            return NextResponse.json(
                { error: "Recipients array is required" },
                { status: 400 }
            );
        }

        if (!subject || !body) {
            return NextResponse.json(
                { error: "Subject and body are required" },
                { status: 400 }
            );
        }

        const resend = getResend();

        if (!resend) {
            // Mock mode for development
            console.log("----- MOCK BULK EMAIL -----");
            console.log(`To: ${recipients.join(", ")}`);
            console.log(`Subject: ${subject}`);
            console.log(`Body: ${body}`);
            console.log("---------------------------");

            return NextResponse.json({
                success: true,
                sent: recipients.length,
                mode: "mock",
            });
        }

        // Send emails in batches (Resend allows up to 100 per request)
        const batchSize = 50;
        let sent = 0;
        let failed = 0;

        for (let i = 0; i < recipients.length; i += batchSize) {
            const batch = recipients.slice(i, i + batchSize);

            try {
                // Send individually to personalize
                const results = await Promise.allSettled(
                    batch.map((email: string) =>
                        resend.emails.send({
                            from: "ConfigureX <noreply@configurex.io>",
                            to: [email],
                            subject,
                            html: `
                <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                  <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #18181b; margin: 0;">ConfigureX</h1>
                  </div>
                  <div style="color: #3f3f46; line-height: 1.6; white-space: pre-wrap;">
                    ${body.replace(/\n/g, "<br>")}
                  </div>
                  <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e4e4e7; text-align: center; color: #71717a; font-size: 12px;">
                    <p>© ${new Date().getFullYear()} ConfigureX. All rights reserved.</p>
                    <p>You received this email because you're a ConfigureX user.</p>
                  </div>
                </div>
              `,
                            text: body,
                        })
                    )
                );

                results.forEach((result) => {
                    if (result.status === "fulfilled") {
                        sent++;
                    } else {
                        failed++;
                        console.error("Email send failed:", result.reason);
                    }
                });
            } catch (batchError) {
                console.error("Batch send error:", batchError);
                failed += batch.length;
            }
        }

        return NextResponse.json({
            success: true,
            sent,
            failed,
            total: recipients.length,
        });
    } catch (error) {
        console.error("Email API error:", error);
        return NextResponse.json(
            { error: "Failed to send emails" },
            { status: 500 }
        );
    }
}
