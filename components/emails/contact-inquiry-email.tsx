interface ContactInquiryEmailProps {
    firstName: string;
    lastName: string;
    email: string;
    projectType: string;
    budget: string;
    details: string;
}

const projectTypeLabels: Record<string, string> = {
    configurator: "3D Configurator",
    website: "Full Website",
    ecommerce: "E-commerce",
    webapp: "Web Application",
    other: "Other",
};

const budgetLabels: Record<string, string> = {
    small: "$500 - $1k",
    medium: "$1k - $5k",
    large: "$5k - $10k",
    enterprise: "$10k+",
};

export function ContactInquiryEmail({
    firstName,
    lastName,
    email,
    projectType,
    budget,
    details,
}: ContactInquiryEmailProps): string {
    const projectTypeDisplay = projectTypeLabels[projectType] || projectType;
    const budgetDisplay = budgetLabels[budget] || budget;

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Project Inquiry</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; margin: 0; padding: 0; background-color: #0a0a0a;">
  <table role="presentation" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; width: 100%; background-color: #18181b; border-radius: 16px; box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4); border: 1px solid #27272a;">
          <!-- Header -->
          <tr>
            <td style="padding: 40px 40px 20px; text-align: center; border-bottom: 1px solid #27272a;">
              <div style="display: inline-block; background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); padding: 16px 24px; border-radius: 12px; margin-bottom: 20px;">
                <span style="font-size: 24px; font-weight: 800; color: #000000; letter-spacing: -0.5px;">ConfigureX</span>
              </div>
              <h1 style="margin: 0; font-size: 28px; font-weight: 700; color: #fafafa;">New Project Inquiry</h1>
              <p style="margin: 8px 0 0; color: #a1a1aa; font-size: 14px;">A potential client has submitted a quote request</p>
            </td>
          </tr>
          
          <!-- Client Info -->
          <tr>
            <td style="padding: 30px 40px 20px;">
              <h2 style="margin: 0 0 16px; font-size: 14px; font-weight: 600; color: #22c55e; text-transform: uppercase; letter-spacing: 1px;">Client Information</h2>
              <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #27272a; border-radius: 12px; overflow: hidden;">
                <tr>
                  <td style="padding: 16px 20px; border-bottom: 1px solid #3f3f46;">
                    <span style="color: #a1a1aa; font-size: 13px; display: block;">Name</span>
                    <span style="color: #fafafa; font-size: 16px; font-weight: 600;">${firstName} ${lastName}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 16px 20px;">
                    <span style="color: #a1a1aa; font-size: 13px; display: block;">Email</span>
                    <a href="mailto:${email}" style="color: #22c55e; font-size: 16px; font-weight: 600; text-decoration: none;">${email}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Project Details -->
          <tr>
            <td style="padding: 10px 40px 20px;">
              <h2 style="margin: 0 0 16px; font-size: 14px; font-weight: 600; color: #22c55e; text-transform: uppercase; letter-spacing: 1px;">Project Details</h2>
              <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #27272a; border-radius: 12px; overflow: hidden;">
                <tr>
                  <td style="padding: 16px 20px; border-bottom: 1px solid #3f3f46; width: 50%;">
                    <span style="color: #a1a1aa; font-size: 13px; display: block;">Project Type</span>
                    <span style="color: #fafafa; font-size: 16px; font-weight: 600;">${projectTypeDisplay}</span>
                  </td>
                  <td style="padding: 16px 20px; border-bottom: 1px solid #3f3f46; width: 50%;">
                    <span style="color: #a1a1aa; font-size: 13px; display: block;">Budget Range</span>
                    <span style="color: #22c55e; font-size: 16px; font-weight: 700;">${budgetDisplay}</span>
                  </td>
                </tr>
                <tr>
                  <td colspan="2" style="padding: 16px 20px;">
                    <span style="color: #a1a1aa; font-size: 13px; display: block; margin-bottom: 8px;">Project Description</span>
                    <p style="color: #e4e4e7; font-size: 15px; margin: 0; line-height: 1.7; white-space: pre-wrap;">${details}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- CTA -->
          <tr>
            <td style="padding: 10px 40px 30px; text-align: center;">
              <a href="mailto:${email}?subject=Re: Your Project Inquiry - ${projectTypeDisplay}" style="display: inline-block; background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); color: #000000; text-decoration: none; padding: 16px 32px; border-radius: 10px; font-weight: 700; font-size: 16px;">
                Reply to ${firstName}
              </a>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; border-top: 1px solid #27272a; text-align: center;">
              <p style="margin: 0; color: #71717a; font-size: 13px;">
                This email was sent from the ConfigureX contact form
              </p>
              <p style="margin: 8px 0 0; color: #52525b; font-size: 12px;">
                © ${new Date().getFullYear()} ConfigureX. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

export function ContactInquiryEmailText({
    firstName,
    lastName,
    email,
    projectType,
    budget,
    details,
}: ContactInquiryEmailProps): string {
    const projectTypeDisplay = projectTypeLabels[projectType] || projectType;
    const budgetDisplay = budgetLabels[budget] || budget;

    return `
NEW PROJECT INQUIRY
==================

CLIENT INFORMATION
------------------
Name: ${firstName} ${lastName}
Email: ${email}

PROJECT DETAILS
---------------
Project Type: ${projectTypeDisplay}
Budget Range: ${budgetDisplay}

Description:
${details}

---
This email was sent from the ConfigureX contact form.
© ${new Date().getFullYear()} ConfigureX. All rights reserved.
`.trim();
}
