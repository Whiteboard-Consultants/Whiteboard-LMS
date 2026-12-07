import {
  createTransporter,
  getAdminNotificationAddress,
  getOutboundFromAddress,
  isEmailServiceConfigured,
} from '@/lib/email-service';
import {
  getBlockerLabel,
  getCareerNowLabel,
  getCourseLabel,
  getIndustryLabel,
  getLearningStyleLabel,
  getMbaPriorityLabel,
  getQualificationLabel,
  getSuccessLabel,
  getWorkExperienceLabel,
  getWorkSituationLabel,
  type MbaLandingFormData,
} from '@/lib/schemas/mba-landing-form';
import { siteConfig } from '@/lib/seo';

export interface MbaLandingSubmissionData extends MbaLandingFormData {
  submittedAt: string;
}

const CONTACT_EMAIL = siteConfig.contact.email;
const CONTACT_PHONE = siteConfig.contact.phone;
const CONTACT_PHONE_TEL = CONTACT_PHONE.replace(/\D/g, '');

function firstNameOf(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName;
}

function buildFieldsHtml(data: MbaLandingSubmissionData): string {
  const rows = [
    ['Full Name', data.fullName],
    ['Email', data.email],
    ['Phone', `+91 ${data.phone}`],
    ['Course', getCourseLabel(data.course)],
    ['Qualification', getQualificationLabel(data.qualification)],
    ['Work Experience', getWorkExperienceLabel(data.workExperience)],
    ['Work Situation', getWorkSituationLabel(data.workSituation)],
    ['Industry', getIndustryLabel(data.industry)],
    ['What is standing in the way', getBlockerLabel(data.blocker)],
    ['What matters most', getMbaPriorityLabel(data.mbaPriority)],
    ['Career right now', getCareerNowLabel(data.careerNow)],
    ['How they learn', getLearningStyleLabel(data.learningStyle)],
    ['Success in one year', getSuccessLabel(data.successLooksLike)],
    ['Claim support', data.claimSupport === 'yes' ? 'Yes' : 'No'],
    ['Date of Birth', data.dateOfBirth],
    ['State', data.state],
    ['Assisted', data.assisted === 'yes' ? 'Yes' : 'No'],
    ['Counsellor Code', data.counsellorCode || 'Not provided'],
    ['Coupon', data.couponCode || 'None'],
    ['Whiteboard Consultants Assured', data.assured ? 'Yes' : 'No'],
    ['Submitted At', new Date(data.submittedAt).toLocaleString('en-IN')],
  ];

  return rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#1e40af;vertical-align:top;width:40%;">${label}</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;white-space:pre-line;">${value}</td></tr>`
    )
    .join('');
}

function buildFieldsText(data: MbaLandingSubmissionData): string {
  return `
Full Name: ${data.fullName}
Email: ${data.email}
Phone: +91 ${data.phone}
Course: ${getCourseLabel(data.course)}
Qualification: ${getQualificationLabel(data.qualification)}
Work Experience: ${getWorkExperienceLabel(data.workExperience)}
Work Situation: ${getWorkSituationLabel(data.workSituation)}
Industry: ${getIndustryLabel(data.industry)}
What is standing in the way: ${getBlockerLabel(data.blocker)}
What matters most: ${getMbaPriorityLabel(data.mbaPriority)}
Career right now: ${getCareerNowLabel(data.careerNow)}
How they learn: ${getLearningStyleLabel(data.learningStyle)}
Success in one year: ${getSuccessLabel(data.successLooksLike)}
Claim support: ${data.claimSupport === 'yes' ? 'Yes' : 'No'}
Date of Birth: ${data.dateOfBirth}
State: ${data.state}
Assisted: ${data.assisted === 'yes' ? 'Yes' : 'No'}
Counsellor Code: ${data.counsellorCode || 'Not provided'}
Coupon: ${data.couponCode || 'None'}
Whiteboard Consultants Assured: ${data.assured ? 'Yes' : 'No'}
Submitted At: ${new Date(data.submittedAt).toLocaleString('en-IN')}
  `.trim();
}

export async function sendMbaLandingAdminNotification(
  data: MbaLandingSubmissionData
): Promise<boolean> {
  try {
    if (!isEmailServiceConfigured()) {
      console.warn('No email service configured. Skipping MBA landing admin notification.');
      return false;
    }

    const adminEmail = getAdminNotificationAddress();
    const transporter = await createTransporter();
    const fromEmail = getOutboundFromAddress();

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
        <h2 style="color: #005294; margin-bottom: 8px;">Online MBA Match Enquiry</h2>
        <p style="color: #64748b; margin-top: 0;">A new Online MBA match enquiry has been submitted on whiteboardconsultant.com. A trained advisor should call this student first.</p>
        <table style="width:100%;border-collapse:collapse;margin:20px 0;">
          ${buildFieldsHtml(data)}
        </table>
        <div style="background-color:#ecfdf5;padding:15px;border-radius:6px;border-left:4px solid #10b981;">
          <p style="margin:0;">Please call <strong>${data.fullName}</strong> on <strong>+91 ${data.phone}</strong>.</p>
          <p style="margin:10px 0 0 0;">
            <a href="mailto:${data.email}?subject=Re: Your Online MBA Match - Whiteboard Consultants" style="color:#2563eb;">Reply to ${data.email}</a>
            &nbsp;|&nbsp;<a href="tel:+91${data.phone}" style="color:#2563eb;">Call +91 ${data.phone}</a>
          </p>
        </div>
      </div>
    `;

    const info = await transporter.sendMail({
      from: `"Whiteboard Consultants" <${fromEmail}>`,
      to: adminEmail,
      subject: 'Online MBA Match Enquiry',
      text: `Online MBA Enquiry\n\n${buildFieldsText(data)}`,
      html: htmlContent,
    });

    console.log('MBA landing admin notification sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('Failed to send MBA landing admin notification:', error);
    return false;
  }
}

export async function sendMbaLandingConfirmation(
  data: MbaLandingSubmissionData
): Promise<boolean> {
  try {
    if (!isEmailServiceConfigured()) {
      console.warn('No email service configured. Skipping MBA landing confirmation.');
      return false;
    }

    const transporter = await createTransporter();
    const fromEmail = getOutboundFromAddress();
    const logoUrl = `${siteConfig.url}/logo.png`;
    const firstName = firstNameOf(data.fullName);

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <img src="${logoUrl}" alt="Whiteboard Consultants" style="max-width: 200px; height: auto;">
        </div>
        <h2 style="color: #005294;">Thank you for your Online MBA match request</h2>
        <p>Dear ${firstName},</p>
        <p>We have received your answers. A trained advisor from Whiteboard Consultants will call you first to walk through the MBA options that fit your career stage.</p>
        <div style="background-color: #f8fafc; padding: 16px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #005294;">
          <p style="margin: 0;"><strong>Course:</strong> ${getCourseLabel(data.course)}</p>
          <p style="margin: 8px 0 0 0;"><strong>What matters most:</strong> ${getMbaPriorityLabel(data.mbaPriority)}</p>
        </div>
        <p>Every advisor here is trained by experienced mentors.</p>
        <p>Need help sooner? Call us at <a href="tel:+${CONTACT_PHONE_TEL}" style="color:#2563eb;">${CONTACT_PHONE}</a> or email <a href="mailto:${CONTACT_EMAIL}" style="color:#2563eb;">${CONTACT_EMAIL}</a>.</p>
        <p>Warm regards,<br><strong>The Whiteboard Consultants Team</strong></p>
        <hr style="margin: 20px 0; border: none; border-top: 1px solid #e2e8f0;">
        <p style="color: #64748b; font-size: 12px; text-align: center; margin: 0;">© ${new Date().getFullYear()} Whiteboard Consultants. All rights reserved.</p>
      </div>
    `;

    const textContent = `
Thank you for your Online MBA match request

Dear ${firstName},

We have received your answers. A trained advisor from Whiteboard Consultants will call you first.

Course: ${getCourseLabel(data.course)}
What matters most: ${getMbaPriorityLabel(data.mbaPriority)}

Need help sooner?
Call: ${CONTACT_PHONE}
Email: ${CONTACT_EMAIL}

Warm regards,
The Whiteboard Consultants Team
    `.trim();

    const info = await transporter.sendMail({
      from: `"Whiteboard Consultants" <${fromEmail}>`,
      to: data.email,
      subject: 'Thank You for Your Online MBA Match Request – Whiteboard Consultants',
      text: textContent,
      html: htmlContent,
    });

    console.log('MBA landing confirmation sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('Failed to send MBA landing confirmation:', error);
    return false;
  }
}
