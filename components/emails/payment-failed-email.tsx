interface PaymentFailedEmailProps {
  customerName: string;
  customerEmail: string;
  amount: string;
  currency: string;
  invoiceUrl?: string;
  retryDate?: string;
}

export function PaymentFailedEmail({
  customerName,
  customerEmail,
  amount,
  currency,
  invoiceUrl,
  retryDate,
}: PaymentFailedEmailProps) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Payment Failed</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; margin: 0; padding: 0; background-color: #f4f4f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; width: 100%; background-color: white; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <!-- Header -->
          <tr>
            <td style="padding: 40px 40px 20px; text-align: center; border-bottom: 1px solid #e4e4e7;">
              <div style="width: 60px; height: 60px; background-color: #fef2f2; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 20px;">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
              </div>
              <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #18181b;">Payment Failed</h1>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 30px 40px;">
              <p style="margin: 0 0 20px; color: #3f3f46;">
                Hi ${customerName || "there"},
              </p>
              <p style="margin: 0 0 20px; color: #3f3f46;">
                We were unable to process your payment of <strong>${currency.toUpperCase()} ${amount}</strong> for your ConfigureX subscription.
              </p>
              
              <!-- Payment Details Box -->
              <div style="background-color: #fafafa; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; color: #71717a; font-size: 14px;">Account</td>
                    <td style="padding: 8px 0; color: #18181b; font-size: 14px; text-align: right;">${customerEmail}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #71717a; font-size: 14px;">Amount</td>
                    <td style="padding: 8px 0; color: #18181b; font-size: 14px; text-align: right; font-weight: 600;">${currency.toUpperCase()} ${amount}</td>
                  </tr>
                  ${
                    retryDate
                      ? `
                  <tr>
                    <td style="padding: 8px 0; color: #71717a; font-size: 14px;">Next Retry</td>
                    <td style="padding: 8px 0; color: #f59e0b; font-size: 14px; text-align: right;">${retryDate}</td>
                  </tr>
                  `
                      : ""
                  }
                </table>
              </div>
              
              <p style="margin: 20px 0; color: #3f3f46;">
                To avoid any interruption to your service, please update your payment method:
              </p>
              
              <!-- CTA Button -->
              ${
                invoiceUrl
                  ? `
              <div style="text-align: center; margin: 30px 0;">
                <a href="${invoiceUrl}" style="display: inline-block; background-color: #18181b; color: white; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                  Update Payment Method
                </a>
              </div>
              `
                  : `
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://configurex.io/settings/billing" style="display: inline-block; background-color: #18181b; color: white; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                  Manage Billing
                </a>
              </div>
              `
              }
              
              <p style="margin: 20px 0 0; color: #71717a; font-size: 14px;">
                If you believe this is an error or need assistance, please contact our support team.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 30px 40px; border-top: 1px solid #e4e4e7; text-align: center;">
              <p style="margin: 0 0 10px; color: #71717a; font-size: 14px;">
                ConfigureX - 3D Product Customization Platform
              </p>
              <p style="margin: 0; color: #a1a1aa; font-size: 12px;">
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

export function PaymentFailedEmailText({
  customerName,
  customerEmail,
  amount,
  currency,
  invoiceUrl,
  retryDate,
}: PaymentFailedEmailProps): string {
  return `
Payment Failed

Hi ${customerName || "there"},

We were unable to process your payment of ${currency.toUpperCase()} ${amount} for your ConfigureX subscription.

Account: ${customerEmail}
Amount: ${currency.toUpperCase()} ${amount}
${retryDate ? `Next Retry: ${retryDate}` : ""}

To avoid any interruption to your service, please update your payment method:
${invoiceUrl || "https://configurex.io/settings/billing"}

If you believe this is an error or need assistance, please contact our support team.

---
ConfigureX - 3D Product Customization Platform
© ${new Date().getFullYear()} ConfigureX. All rights reserved.
`.trim();
}
