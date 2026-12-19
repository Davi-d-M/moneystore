import {
  DEFAULT_CUSTOMER_NOTIFICATION_CONFIG,
  type CustomerNotificationStatus
} from '@/lib/customerMessaging';
import { renderCustomerOrderEmail } from '@/lib/customerOrderEmail';
import { getPublicBaseUrl } from '@/lib/utils';

export const LIFECYCLE_EMAIL_PREVIEWS = [
  { id: 'waitlist', label: 'Waitlist launch', subject: 'Apex Markets is open: shop electronics in Kenya' },
  { id: 'order', label: 'Order received', subject: 'We’ve got your order #2091' },
  { id: 'rider', label: 'Rider on the way', subject: 'Your order is on the way' },
  { id: 'delivered', label: 'Delivered', subject: 'Delivered. How did we do?' },
  { id: 'payment', label: 'Payment failed', subject: 'Your order is waiting' },
  { id: 'vendor', label: 'Partner welcome', subject: 'Welcome to Apex Markets, Kenya Electronics' },
  { id: 'rider-welcome', label: 'Rider welcome', subject: 'Welcome to the Apex Markets delivery team' }
] as const;

export type LifecycleEmailPreviewId = typeof LIFECYCLE_EMAIL_PREVIEWS[number]['id'];
export const WAITLIST_LAUNCH_SUBJECT = 'Apex Markets is open: shop electronics in Kenya';
export const WAITLIST_LAUNCH_MESSAGE = 'Apex Markets is open. Browse phones, computers, TVs, audio equipment, appliances, and accessories, with current prices and availability shown in the store.';
export const WAITLIST_LAUNCH_PRODUCT_MESSAGE = 'Explore the electronics catalog and check each listing for specifications, included accessories, and warranty information.';

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character] || character);
}

function renderOnboardingPreview(input: {
  title: string;
  preheader: string;
  eyebrow: string;
  headline: string;
  message: string;
  steps: Array<{ title: string; detail: string }>;
  buttonLabel: string;
  buttonUrl: string;
  note: string;
}) {
  const steps = input.steps.map((step, index) => `
    <tr>
      <td width="42" valign="top" style="padding:9px 0">
        <div style="width:30px;height:30px;line-height:30px;border-radius:50%;background:#f59e0b;color:#1b1300;font:bold 14px Arial,sans-serif;text-align:center">${index + 1}</div>
      </td>
      <td style="padding:9px 0;color:#141a2b;font:15px/1.5 Arial,sans-serif">
        <strong>${escapeHtml(step.title)}</strong><br>
        <span style="color:#667085;font-size:14px">${escapeHtml(step.detail)}</span>
      </td>
    </tr>`).join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeHtml(input.title)}</title></head>
<body style="margin:0;background:#eef0f4;font-family:Arial,Helvetica,sans-serif;color:#141a2b">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(input.preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eef0f4;padding:24px 12px"><tr><td align="center">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#fff;border:1px solid #e5e7eb;border-radius:18px;overflow:hidden">
      <tr><td style="background:#0b1020;padding:18px 26px;color:#fff;font:bold 15px Arial,sans-serif;letter-spacing:2px">APEX MARKETS</td></tr>
      <tr><td style="padding:30px 28px 8px;font-family:Arial,sans-serif">
        <div style="color:#d97706;font-size:11px;font-weight:bold;letter-spacing:2px">${escapeHtml(input.eyebrow)}</div>
        <h1 style="margin:10px 0 14px;color:#111827;font-size:30px;line-height:1.2">${escapeHtml(input.headline)}</h1>
        <p style="margin:0;color:#475467;font-size:16px;line-height:1.65">${escapeHtml(input.message)}</p>
      </td></tr>
      <tr><td style="padding:10px 28px 4px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0">${steps}</table></td></tr>
      <tr><td align="center" style="padding:16px 28px 24px">
        <a href="${escapeHtml(input.buttonUrl)}" style="display:inline-block;background:#f59e0b;color:#1b1300;font:bold 15px Arial,sans-serif;text-decoration:none;padding:15px 28px;border-radius:12px">${escapeHtml(input.buttonLabel)}</a>
      </td></tr>
      <tr><td style="padding:0 28px 22px;color:#667085;font:12px/1.65 Arial,sans-serif">${escapeHtml(input.note)}</td></tr>
      <tr><td style="background:#f3f4f6;padding:18px 28px;color:#667085;font:12px/1.65 Arial,sans-serif">Apex Markets · Kenya</td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}

export function renderWaitlistCampaignEmail(input: {
  subject: string;
  message: string;
  ticketUrl: string;
  unsubscribeUrl: string;
  buttonLabel?: string;
}) {
  const escapedTicketUrl = escapeHtml(input.ticketUrl);
  const paragraphs = input.message.split(/\n{2,}/).map(paragraph => {
    const escaped = escapeHtml(paragraph).replace(/\n/g, '<br>');
    return `<p style="margin:0 0 16px;color:#344054;font:16px/1.65 Arial,sans-serif">${escaped.replaceAll(escapedTicketUrl, `<a href="${escapedTicketUrl}" style="color:#9a5c00;text-decoration:underline">${escapeHtml(input.buttonLabel || 'Get your tickets')}</a>`)}</p>`;
  }).join('');
  const hasCallToAction = input.message.includes(input.ticketUrl);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeHtml(input.subject)}</title></head>
<body style="margin:0;background:#eef0f4;font-family:Arial,Helvetica,sans-serif;color:#141a2b">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">Apex Markets is open. Explore electronics online in Kenya.</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eef0f4;padding:24px 12px"><tr><td align="center">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#fff;border:1px solid #e5e7eb;border-radius:18px;overflow:hidden">
      <tr><td style="background:#0b1020;padding:18px 26px;color:#fff;font:bold 15px Arial,sans-serif;letter-spacing:2px">APEX MARKETS</td></tr>
      <tr><td style="padding:30px 28px 8px;font-family:Arial,sans-serif">
        <div style="color:#d97706;font-size:11px;font-weight:bold;letter-spacing:2px">A NOTE FOR OUR WAITLIST</div>
        <h1 style="margin:10px 0 20px;color:#111827;font-size:30px;line-height:1.2">${escapeHtml(input.subject)}</h1>
        ${paragraphs}
      </td></tr>
      ${hasCallToAction ? `<tr><td align="center" style="padding:8px 28px 24px"><a href="${escapedTicketUrl}" style="display:inline-block;background:#f59e0b;color:#1b1300;font:bold 15px Arial,sans-serif;text-decoration:none;padding:15px 28px;border-radius:12px">${escapeHtml(input.buttonLabel || 'Get your tickets')}</a></td></tr>` : ''}
      <tr><td style="padding:0 28px 22px;color:#667085;font:12px/1.65 Arial,sans-serif">You’re receiving this because you opted in to Apex Markets email updates.</td></tr>
      <tr><td style="background:#f3f4f6;padding:18px 28px;color:#667085;font:12px/1.65 Arial,sans-serif">Apex Markets · Kenya<br><a href="${escapeHtml(input.unsubscribeUrl)}" style="color:#667085">Unsubscribe from marketing emails</a></td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}

export function renderWaitlistLaunchEmail(input: {
  heroImageUrl: string;
  unsubscribeUrl: string;
}) {
  const subject = WAITLIST_LAUNCH_SUBJECT;
  const baseUrl = getPublicBaseUrl();
  const shopUrl = `${baseUrl}/market`;
  const text = `${WAITLIST_LAUNCH_MESSAGE}\n\n1. Browse the electronics catalog.\n2. Review product specifications, included accessories, and warranty details.\n3. Place an order and track delivery from your account.\n\n${WAITLIST_LAUNCH_PRODUCT_MESSAGE}\n\nStart shopping: ${shopUrl}\n\nYou’re receiving this because you joined the Apex Markets waitlist and opted in to email updates. Unsubscribe: ${input.unsubscribeUrl}`;
  const heroImageUrl = escapeHtml(input.heroImageUrl);
  const escapedShopUrl = escapeHtml(shopUrl);
  const escapedUnsubscribeUrl = escapeHtml(input.unsubscribeUrl);
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;background:#0b1020;font-family:Arial,Helvetica,sans-serif;color:#14213a">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml('Apex Markets is open. Explore electronics online in Kenya.')}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#0b1020;padding:24px 12px"><tr><td align="center">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden">
      <tr><td style="background:#0b1020;padding:20px 30px;color:#ffffff;font:bold 20px Arial,sans-serif;letter-spacing:3px">APEX MARKETS</td></tr>
      <tr><td style="padding:0"><img src="${heroImageUrl}" width="600" alt="Apex Markets electronics store in Kenya" style="display:block;width:100%;height:auto;border:0" /></td></tr>
      <tr><td style="padding:32px 32px 8px">
        <p style="margin:0;color:#e58b00;font:bold 13px/1.5 Arial,sans-serif;letter-spacing:2px">YOU JOINED OUR WAITLIST</p>
        <h1 style="margin:10px 0 16px;color:#14213a;font:bold 34px/1.15 Arial,sans-serif">It’s finally here.</h1>
        <p style="margin:0;color:#26364f;font:18px/1.65 Arial,sans-serif">${escapeHtml(WAITLIST_LAUNCH_MESSAGE)}</p>
      </td></tr>
      <tr><td style="padding:16px 32px 8px">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
          <tr><td width="42" valign="top" style="padding:8px 0"><div style="width:30px;height:30px;line-height:30px;border-radius:50%;background:#f59e0b;color:#1b1300;font:bold 15px Arial,sans-serif;text-align:center">1</div></td><td style="padding:8px 0;color:#14213a;font:15px/1.5 Arial,sans-serif"><strong>Open the app</strong><br><span style="color:#667085">Browse what’s open near you.</span></td></tr>
          <tr><td width="42" valign="top" style="padding:8px 0"><div style="width:30px;height:30px;line-height:30px;border-radius:50%;background:#f59e0b;color:#1b1300;font:bold 15px Arial,sans-serif;text-align:center">2</div></td><td style="padding:8px 0;color:#14213a;font:15px/1.5 Arial,sans-serif"><strong>Compare products</strong><br><span style="color:#667085">Review specifications, accessories, and warranty details.</span></td></tr>
          <tr><td width="42" valign="top" style="padding:8px 0"><div style="width:30px;height:30px;line-height:30px;border-radius:50%;background:#f59e0b;color:#1b1300;font:bold 15px Arial,sans-serif;text-align:center">3</div></td><td style="padding:8px 0;color:#14213a;font:15px/1.5 Arial,sans-serif"><strong>Order online</strong><br><span style="color:#667085">Check delivery options and track your order.</span></td></tr>
        </table>
      </td></tr>
      <tr><td style="padding:16px 32px 8px">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#fff7e6;border:1px solid #ffc943;border-radius:16px"><tr><td style="padding:20px 22px">
          <p style="margin:0 0 8px;color:#713d12;font:bold 20px/1.3 Arial,sans-serif">Explore the electronics catalog</p>
          <p style="margin:0;color:#713d12;font:16px/1.6 Arial,sans-serif">${escapeHtml(WAITLIST_LAUNCH_PRODUCT_MESSAGE)}</p>
        </td></tr></table>
      </td></tr>
      <tr><td align="center" style="padding:24px 32px 24px"><a href="${escapedShopUrl}" style="display:inline-block;background:#f59e0b;color:#111827;font:bold 17px Arial,sans-serif;text-decoration:none;padding:17px 38px;border-radius:14px">Start ordering</a></td></tr>
      <tr><td style="padding:0 32px 26px;color:#667085;font:14px/1.65 Arial,sans-serif">Product availability, specifications, warranty coverage, and delivery options are confirmed on the live store and at checkout.</td></tr>
      <tr><td style="background:#f3f4f6;padding:20px 32px;color:#7a8495;font:12px/1.7 Arial,sans-serif">You’re receiving this because you joined the Apex Markets waitlist and opted in to email updates.<br>Apex Markets · Kenya · <a href="${escapedUnsubscribeUrl}" style="color:#667085">Unsubscribe</a></td></tr>
    </table>
  </td></tr></table>
</body></html>`;
  return { subject, text, html, message: `${WAITLIST_LAUNCH_MESSAGE}\n\n${WAITLIST_LAUNCH_PRODUCT_MESSAGE}` };
}

export function renderVendorApplicationEmail(input: { businessName: string; uploadUrl: string }) {
  const businessName = input.businessName.trim() || 'your business';
  return {
    subject: `Welcome to Apex Markets, ${businessName}`,
    text: `Welcome to Apex Markets, ${businessName}. Your application has been received. Securely upload the remaining required documents within seven days: ${input.uploadUrl}. Product listings are available after your application is reviewed.`,
    html: renderOnboardingPreview({
      title: `Welcome to Apex Markets, ${businessName}`,
      preheader: 'Your application is in. Finish your secure document upload.',
      eyebrow: 'WELCOME, PARTNER',
      headline: 'Let’s finish setting up your shop.',
      message: `We received ${businessName}’s application. Securely upload the remaining required documents within seven days so our team can complete the review.`,
      steps: [
        { title: 'Open your secure upload link', detail: 'Use the button below to submit the missing business documents.' },
        { title: 'Keep your details up to date', detail: 'Make sure business and contact information is accurate.' },
        { title: 'Wait for verification', detail: 'We’ll review the application and let you know what comes next.' }
      ],
      buttonLabel: 'Upload documents',
      buttonUrl: input.uploadUrl,
      note: 'Product listings are available after your application is reviewed.'
    })
  };
}

export function renderMerchantApprovalEmail(input: { businessName: string; dashboardUrl: string }) {
  const businessName = input.businessName.trim() || 'your business';
  return {
    subject: `${businessName} is approved for the Apex Markets Partner Workspace`,
    text: `Good news: ${businessName} has been approved to join the Apex Markets partner network. Open your vendor link: ${input.dashboardUrl}. Sign in with the verified account and email address used for your application. Your dashboard is protected and only available to the approved account.`,
    html: renderOnboardingPreview({
      title: `${businessName} is approved for the Apex Markets Partner Workspace`,
      preheader: 'Your Apex Markets partner application is approved. Open your secure workspace.',
      eyebrow: 'MERCHANT APPLICATION APPROVED',
      headline: 'Welcome to the Apex Markets partner network.',
      message: `${businessName} has been approved. Open your vendor link and sign in with the verified account and email address used for your application.`,
      steps: [
        { title: 'Install the partner app', detail: 'Add the Apex Markets partner app to your home screen for quick access.' },
        { title: 'Sign in securely', detail: 'Use the verified account linked to your partner application.' },
        { title: 'Open your workspace', detail: 'Manage your approved business, stock, and incoming activity.' }
      ],
      buttonLabel: 'Open Vendor Workspace',
      buttonUrl: input.dashboardUrl,
      note: 'This link does not grant account access. Sign in with the verified account used for your application.'
    })
  };
}

export function renderRiderApprovalEmail(input: { riderName: string; pin: string; terminalUrl: string }) {
  const riderName = input.riderName.trim() || 'Rider';
  return {
    subject: 'Your Apex Markets rider account is approved',
    text: `Hi ${riderName}, your Apex Markets rider account has been approved. Open your rider app link at ${input.terminalUrl}. Install the app when prompted, or continue in your browser. Sign in with the verified account using the same email or phone from your rider application. You can also sign in with your rider phone number and this four-digit PIN: ${input.pin}. Keep the PIN private.`,
    html: renderOnboardingPreview({
      title: 'Your Apex Markets rider account is approved',
      preheader: 'Your rider account is approved. Sign in securely to continue.',
      eyebrow: 'RIDER ACCOUNT APPROVED',
      headline: `You’re approved, ${riderName}.`,
      message: 'Your Apex Markets rider account is ready. Open the link, install the Rider app when prompted, or continue in your browser. Sign in with the verified account from your application, or use your rider phone number and the PIN below.',
      steps: [
        { title: 'Install the Rider app', detail: 'Follow the prompt in your rider link, or continue in your browser.' },
        { title: 'Your one-time PIN', detail: `${input.pin} · Keep this code private.` },
        { title: 'Open your dashboard', detail: 'Sign in using the verified account or phone number from your application.' }
      ],
      buttonLabel: 'Open rider terminal',
      buttonUrl: input.terminalUrl,
      note: 'Never share your sign-in PIN. Share a delivery PIN only at the delivery handover.'
    })
  };
}

function renderCustomerPreview(status: CustomerNotificationStatus, headline: string, message: string) {
  const rule = DEFAULT_CUSTOMER_NOTIFICATION_CONFIG[status];
  return renderCustomerOrderEmail({
    headline,
    message,
    buttonLabel: rule.emailButtonLabel,
    accentColor: '#f59e0b',
    orderId: '2091',
    total: 'KES 3,820',
    status,
    trackingUrl: 'https://apexmarkets.co.ke/track?id=2091',
    customerName: 'Wanjiru',
    createdAt: '7 Nov 2026, 7:15 pm',
    paymentMethod: 'M-Pesa',
    paymentReference: 'SGH7K2LMNP',
    deliveryCost: 160,
    riderName: status === 'Out for Delivery' ? 'Brian K.' : undefined,
    eta: status === 'Out for Delivery' ? 'About 8 minutes' : undefined,
    items: status === 'Paid' ? [
      { name: 'Wireless headphones', quantity: 1, unitPrice: 3_820 }
    ] : undefined,
    testNotice: 'Sample preview · no email has been sent.'
  });
}

export function renderLifecycleEmailPreview(id: LifecycleEmailPreviewId) {
  switch (id) {
    case 'waitlist':
      return renderWaitlistLaunchEmail({
        heroImageUrl: `${getPublicBaseUrl()}/emails/waitlist-launch-hero.png`,
        unsubscribeUrl: 'https://apexmarkets.co.ke/newsletter/unsubscribe?token=sample-preview'
      }).html;
    case 'order':
      return renderCustomerPreview('Paid', 'Thanks, Wanjiru. We’ve got it.', 'Your payment was received and the shop is preparing your order. We’ll message you when your rider is on the way.');
    case 'rider':
      return renderCustomerPreview('Out for Delivery', 'Brian is bringing your order.', 'Your order has left the shop. Follow your rider and estimated arrival in the app. Share your delivery PIN only at handover.');
    case 'delivered':
      return renderCustomerPreview('Delivered', 'Your order has arrived, Wanjiru.', 'Your order #2091 was delivered. If anything is not right, contact support and we’ll help.');
    case 'payment':
      return renderCustomerPreview('Payment Failed', 'Your order is waiting.', 'We could not confirm payment for order #2091. Check your order before trying again. If money left your account, do not pay twice; contact support with your M-Pesa reference.');
    case 'vendor':
      return renderVendorApplicationEmail({
        businessName: 'Mama Pima Wines',
        uploadUrl: 'https://apexmarkets.co.ke/merchant/documents?token=sample-preview'
      }).html;
    case 'rider-welcome':
      return renderRiderApprovalEmail({
        riderName: 'Brian',
        pin: '4827',
        terminalUrl: 'https://apexmarkets.co.ke/rider/dashboard?account=1'
      }).html;
  }
}
