import { z } from 'zod';

export const qualificationOptions = [
  { value: 'graduate', label: 'Graduate' },
  { value: 'postgraduate', label: 'Postgraduate' },
  { value: 'professional_certification', label: 'Professional Certification' },
  { value: 'other', label: 'Other' },
] as const;

export const workExperienceOptions = [
  { value: '0_2', label: '0-2 years' },
  { value: '2_5', label: '2-5 years' },
  { value: '5_8', label: '5-8 years' },
  { value: '8_12', label: '8-12 years' },
  { value: '12_plus', label: '12+ years' },
] as const;

export const workSituationOptions = [
  { value: 'full_time', label: 'Working full-time' },
  { value: 'switching', label: 'Switching jobs' },
  { value: 'career_break', label: 'On a career break' },
  { value: 'exploring', label: 'Exploring options' },
] as const;

export const industryOptions = [
  { value: 'technology', label: 'Technology / Engineering' },
  { value: 'finance', label: 'Finance / Banking' },
  { value: 'consulting', label: 'Consulting' },
  { value: 'marketing', label: 'Marketing / Sales' },
  { value: 'operations', label: 'Operations / Supply Chain' },
  { value: 'healthcare', label: 'Healthcare / Education / Non-profit' },
  { value: 'product', label: 'Product / Design' },
  { value: 'other', label: 'Other' },
] as const;

export const blockerOptions = [
  { value: 'resume', label: "My profile or resume isn't getting noticed" },
  { value: 'switch', label: 'I want to switch to a different role or industry' },
  { value: 'leadership', label: "I'm not being considered for leadership roles" },
  { value: 'skills', label: 'I need stronger business and management skills' },
  {
    value: 'stronger_choice',
    label:
      '1 out of 3 MBA grads say it made marriage proposals easier. I want an MBA that makes me a stronger choice, professionally and personally.',
    locked: true,
  },
] as const;

export const mbaPriorityOptions = [
  {
    value: 'speed',
    label: 'Speed',
    description:
      "Fast-track upgrade. Get the MBA done in 12 months and pivot quickly. Ideal if you're mid-career and ready to move.",
  },
  {
    value: 'industry',
    label: 'Industry Knowledge',
    description:
      'IIM-quality curriculum and faculty. Brand recognition that holds weight in boardrooms. For senior professionals (8+ years).',
  },
  {
    value: 'global',
    label: 'Global Exposure',
    description:
      'Top-ranked international curriculum, global peers, strong brand value for MNCs and cross-border roles.',
  },
  {
    value: 'steady',
    label: 'Credential + Steady Growth',
    description:
      'Keep earning while you build your qualification. Grow upward from your current role, not away from it. Progress, not disruption.',
  },
] as const;

export const careerNowOptions = [
  {
    value: 'starting',
    label: 'Just getting started, building my foundation',
    description:
      'Early in your career, working to establish yourself and develop core skills.',
  },
  {
    value: 'grow_faster',
    label: 'Doing well, but want to grow faster',
    description:
      "You're on a good path but feel there's a ceiling. You want to accelerate.",
  },
  {
    value: 'senior',
    label: 'Senior professional ready for the next level',
    description:
      "You have deep experience and you're aiming for bigger scope and impact.",
  },
  {
    value: 'leader',
    label: 'Leader shaping strategy, not just executing',
    description:
      "You're already in a leadership role. Your focus is direction, not just delivery.",
  },
] as const;

export const learningStyleOptions = [
  {
    value: 'practical',
    label: 'Practical Learning - real projects and live challenges',
    description:
      "You retain better when you're actually doing something, not just reading about it.",
  },
  {
    value: 'structured',
    label: 'Structured - Clear frameworks and theory',
    description:
      "You like to understand the 'why' and build from solid conceptual foundations.",
  },
  {
    value: 'both',
    label: "Both - depends on what I'm learning",
    description:
      'You adapt your style to the subject. Neither extreme fits you perfectly.',
  },
  {
    value: 'brand',
    label: 'Brand and recognition matter as much as content',
    description:
      "For you, it's not just about learning — it's about the name behind the degree.",
  },
] as const;

export const successOptions = [
  {
    value: 'job_offer',
    label: 'A better job offer on the table',
    description:
      'You want the credential to directly open doors to stronger roles or companies.',
  },
  {
    value: 'promotion',
    label: 'A well-deserved promotion in my current company',
    description:
      'You want your employer to recognise your growth with a bigger role or title.',
  },
  {
    value: 'leading',
    label: 'Leading a team or a business unit',
    description: "Success means you're now responsible for people, strategy, or P&L.",
  },
] as const;

export const yesNoOptions = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
] as const;

export const courseOptions = [
  { value: 'online_mba', label: 'Online MBA' },
  { value: 'iim_online_mba', label: 'IIM Online MBA' },
  { value: 'one_year_mba', label: '1-Year MBA' },
  { value: 'global_mba', label: 'Global MBA' },
  { value: 'not_sure', label: 'Not sure yet' },
] as const;

export const indianStates = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
] as const;

const enumField = <T extends readonly [string, ...string[]]>(values: T, message: string) =>
  z.enum(values, { errorMap: () => ({ message }) });

function isAdultDob(value: string) {
  const dob = new Date(`${value}T12:00:00`);
  if (Number.isNaN(dob.getTime())) return false;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDelta = today.getMonth() - dob.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < dob.getDate())) age -= 1;
  return age >= 18 && age <= 80;
}

export const mbaLandingFormSchema = z.object({
  qualification: enumField(
    ['graduate', 'postgraduate', 'professional_certification', 'other'] as const,
    'Please select your highest qualification'
  ),
  workExperience: enumField(
    ['0_2', '2_5', '5_8', '8_12', '12_plus'] as const,
    'Please select your work experience'
  ),
  workSituation: enumField(
    ['full_time', 'switching', 'career_break', 'exploring'] as const,
    'Please select your work situation'
  ),
  industry: enumField(
    ['technology', 'finance', 'consulting', 'marketing', 'operations', 'healthcare', 'product', 'other'] as const,
    'Please select your field'
  ),
  blocker: enumField(
    ['resume', 'switch', 'leadership', 'skills', 'stronger_choice'] as const,
    'Please select what is standing in the way'
  ),
  mbaPriority: enumField(
    ['speed', 'industry', 'global', 'steady'] as const,
    'Please select what matters most'
  ),
  careerNow: enumField(
    ['starting', 'grow_faster', 'senior', 'leader'] as const,
    'Please select where you are in your career'
  ),
  learningStyle: enumField(
    ['practical', 'structured', 'both', 'brand'] as const,
    'Please select how you learn best'
  ),
  successLooksLike: enumField(
    ['job_offer', 'promotion', 'leading'] as const,
    'Please select what success looks like'
  ),
  claimSupport: enumField(['yes', 'no'] as const, 'Please choose Yes or No'),
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name')
    .max(120, 'Name must not exceed 120 characters'),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  email: z.string().trim().email('Please enter a valid email address'),
  couponCode: z.string().trim().max(40, 'Coupon code is too long').optional().or(z.literal('')),
  course: z.enum(
    ['online_mba', 'iim_online_mba', 'one_year_mba', 'global_mba', 'not_sure'],
    { errorMap: () => ({ message: 'Please select a course' }) }
  ),
  dateOfBirth: z
    .string()
    .min(1, 'Please enter your date of birth')
    .refine(isAdultDob, 'You need to be between 18 and 80 years old'),
  state: z.enum(indianStates, { errorMap: () => ({ message: 'Please select your state' }) }),
  assisted: enumField(['yes', 'no'] as const, 'Please tell us if someone assisted you'),
  counsellorCode: z.string().trim().max(40).optional().or(z.literal('')),
  assured: z.boolean().optional(),
  consent: z.boolean().refine((value) => value === true, {
    message: 'Please agree to the Privacy Policy to continue',
  }),
});

export type MbaLandingFormData = z.infer<typeof mbaLandingFormSchema>;

export const mbaLeadDetailsSchema = mbaLandingFormSchema.pick({
  fullName: true,
  phone: true,
  email: true,
  couponCode: true,
  course: true,
  dateOfBirth: true,
  state: true,
  assisted: true,
  counsellorCode: true,
  assured: true,
  consent: true,
});

export type MbaLeadDetails = z.infer<typeof mbaLeadDetailsSchema>;

function labelFrom<T extends readonly { value: string; label: string }[]>(
  options: T,
  value: string
) {
  return options.find((option) => option.value === value)?.label ?? value;
}

export function getQualificationLabel(value: string) {
  return labelFrom(qualificationOptions, value);
}
export function getWorkExperienceLabel(value: string) {
  return labelFrom(workExperienceOptions, value);
}
export function getWorkSituationLabel(value: string) {
  return labelFrom(workSituationOptions, value);
}
export function getIndustryLabel(value: string) {
  return labelFrom(industryOptions, value);
}
export function getBlockerLabel(value: string) {
  return labelFrom(blockerOptions, value);
}
export function getMbaPriorityLabel(value: string) {
  return labelFrom(mbaPriorityOptions, value);
}
export function getCareerNowLabel(value: string) {
  return labelFrom(careerNowOptions, value);
}
export function getLearningStyleLabel(value: string) {
  return labelFrom(learningStyleOptions, value);
}
export function getSuccessLabel(value: string) {
  return labelFrom(successOptions, value);
}
export function getCourseLabel(value: string) {
  return labelFrom(courseOptions, value);
}

/** Labels for enquiries submitted before the MBA match quiz. */
export const careerStageOptions = [
  { value: 'fresher', label: 'I am a Fresher' },
  {
    value: 'less_than_1_year',
    label: 'I am a Working Professional with less than 1 year experience',
  },
  {
    value: 'one_to_two_years',
    label: 'I am a Working Professional with 1–2 years experience',
  },
  {
    value: 'over_2_years',
    label: 'I am a Working Professional with over 2 years experience',
  },
] as const;

export const mbaReasonOptions = [
  { value: 'kick_start_career', label: 'I wish to kick-start my career' },
  {
    value: 'stagnated_growth',
    label: 'I am working, but my career growth is stagnated',
  },
  {
    value: 'upgrade_skills',
    label: 'I wish to upgrade my skill level, for better career growth',
  },
] as const;

export const budgetOptions = [
  { value: 'one_to_two_lacs', label: '₹1 Lac to ₹2 Lacs' },
  { value: 'two_to_three_lacs', label: '₹2 Lacs to ₹3 Lacs' },
  { value: 'three_to_five_lacs', label: '₹3 Lacs to ₹5 Lacs' },
  { value: 'above_five_lacs', label: 'Above ₹5 Lacs' },
] as const;

export const programTimelineOptions = [
  { value: 'within_month', label: 'Within a month' },
  { value: 'two_to_three_months', label: 'Within the next 2–3 months' },
  { value: 'three_to_six_months', label: 'Within 3–6 months' },
  { value: 'yet_to_decide', label: 'Yet to decide' },
] as const;

export function getCareerStageLabel(value: string): string {
  return labelFrom(careerStageOptions, value);
}

export function getMbaReasonLabel(value: string): string {
  return labelFrom(mbaReasonOptions, value);
}

export function getBudgetLabel(value: string): string {
  return labelFrom(budgetOptions, value);
}

export function getProgramTimelineLabel(value: string): string {
  return labelFrom(programTimelineOptions, value);
}
