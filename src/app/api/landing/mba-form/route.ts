import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import {
  sendMbaLandingAdminNotification,
  sendMbaLandingConfirmation,
  type MbaLandingSubmissionData,
} from '@/lib/mba-landing-email-service';
import { sendMetaLeadEvent } from '@/lib/meta-conversions-api';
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
  mbaLandingFormSchema,
} from '@/lib/schemas/mba-landing-form';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function POST(request: NextRequest) {
  try {
    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json(
        { error: 'Server configuration error. Please try again later.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const parsed = mbaLandingFormSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid form data. Please check your entries and try again.' },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const submittedAt = new Date().toISOString();
    const nameParts = data.fullName.trim().split(/\s+/);
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ') || '-';
    const phone = `+91${data.phone}`;
    const eventId =
      typeof body?.eventId === 'string' && body.eventId.trim()
        ? body.eventId.trim()
        : crypto.randomUUID();

    const ipAddress =
      request.headers.get('x-forwarded-for') ||
      request.headers.get('x-real-ip') ||
      'unknown';
    const userAgent = request.headers.get('user-agent') || 'unknown';
    const sourceUrl =
      request.headers.get('referer') || `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/online-mba`;
    const fbp = request.cookies.get('_fbp')?.value;
    const fbc = request.cookies.get('_fbc')?.value;

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    const { data: inserted, error } = await supabase
      .from('mba_landing_form_responses')
      .insert({
        first_name: firstName,
        last_name: lastName,
        email: data.email,
        phone_number: phone,
        career_stage: getCareerNowLabel(data.careerNow).slice(0, 100),
        mba_reason: getMbaPriorityLabel(data.mbaPriority).slice(0, 100),
        budget: getCourseLabel(data.course).slice(0, 100),
        program_timeline: getWorkExperienceLabel(data.workExperience).slice(0, 100),
        biggest_challenge: getBlockerLabel(data.blocker).slice(0, 250),
        callback_date: submittedAt.slice(0, 10),
        callback_time: 'Advisor will call',
        response_data: {
          formVersion: '2.0',
          completedAt: submittedAt,
          qualification: getQualificationLabel(data.qualification),
          workExperience: getWorkExperienceLabel(data.workExperience),
          workSituation: getWorkSituationLabel(data.workSituation),
          industry: getIndustryLabel(data.industry),
          blocker: getBlockerLabel(data.blocker),
          mbaPriority: getMbaPriorityLabel(data.mbaPriority),
          careerNow: getCareerNowLabel(data.careerNow),
          learningStyle: getLearningStyleLabel(data.learningStyle),
          successLooksLike: getSuccessLabel(data.successLooksLike),
          claimSupport: data.claimSupport,
          course: getCourseLabel(data.course),
          dateOfBirth: data.dateOfBirth,
          state: data.state,
          assisted: data.assisted,
          counsellorCode: data.counsellorCode || null,
          couponCode: data.couponCode || null,
          assured: Boolean(data.assured),
        },
        ip_address: ipAddress,
        user_agent: userAgent,
        source_url: sourceUrl,
      })
      .select();

    if (error) {
      console.error('MBA landing form database error:', error);
      return NextResponse.json(
        { error: 'Failed to submit form. Please try again.' },
        { status: 500 }
      );
    }

    const { error: contactError } = await supabase.from('contact_submissions').insert({
      first_name: firstName,
      last_name: lastName,
      email: data.email.trim().toLowerCase(),
      phone,
      inquiry_type: 'Online MBA',
      message: [
        `Qualification: ${getQualificationLabel(data.qualification)}`,
        `Experience: ${getWorkExperienceLabel(data.workExperience)}`,
        `Work situation: ${getWorkSituationLabel(data.workSituation)}`,
        `Industry: ${getIndustryLabel(data.industry)}`,
        `Blocker: ${getBlockerLabel(data.blocker)}`,
        `MBA priority: ${getMbaPriorityLabel(data.mbaPriority)}`,
        `Career now: ${getCareerNowLabel(data.careerNow)}`,
        `Learning style: ${getLearningStyleLabel(data.learningStyle)}`,
        `Success looks like: ${getSuccessLabel(data.successLooksLike)}`,
        `Claim support: ${data.claimSupport}`,
        `Course: ${getCourseLabel(data.course)}`,
        `Date of birth: ${data.dateOfBirth}`,
        `State: ${data.state}`,
        `Assisted: ${data.assisted}${data.counsellorCode ? ` (${data.counsellorCode})` : ''}`,
        `Coupon: ${data.couponCode || 'None'}`,
        `Whiteboard Consultants Assured: ${data.assured ? 'Yes' : 'No'}`,
        `Source: ${sourceUrl}`,
      ].join('\n'),
      submitted_at: submittedAt,
    });

    if (contactError) {
      console.error('MBA landing contact_submissions insert error:', contactError);
    }

    const emailPayload: MbaLandingSubmissionData = {
      ...data,
      submittedAt,
    };

    try {
      const [adminSent, confirmationSent, metaLeadSent] = await Promise.all([
        sendMbaLandingAdminNotification(emailPayload),
        sendMbaLandingConfirmation(emailPayload),
        sendMetaLeadEvent({
          eventId,
          eventSourceUrl: sourceUrl,
          userData: {
            email: data.email,
            phone,
            firstName,
            lastName,
            fbp,
            fbc,
            clientIpAddress: ipAddress,
            clientUserAgent: userAgent,
          },
        }),
      ]);

      console.log(`MBA landing form notifications:`, {
        adminNotification: adminSent ? 'sent' : 'failed',
        userConfirmation: confirmationSent ? 'sent' : 'failed',
        metaLeadEvent: metaLeadSent ? 'sent' : 'failed',
      });
    } catch (emailError) {
      console.error('Error sending MBA landing email notifications:', emailError);
    }

    return NextResponse.json({
      success: true,
      message: 'Form submitted successfully!',
      data: inserted,
    });
  } catch (error) {
    console.error('MBA landing form submission error:', error);
    return NextResponse.json(
      { error: 'An error occurred while submitting the form.' },
      { status: 500 }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
