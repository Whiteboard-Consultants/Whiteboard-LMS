'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  BadgeCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Handshake,
  Loader2,
  Lock,
  RefreshCw,
  Shield,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { cn } from '@/lib/utils';
import { FacebookPixelEvents } from '@/lib/facebook-pixel';
import {
  blockerOptions,
  careerNowOptions,
  courseOptions,
  indianStates,
  industryOptions,
  learningStyleOptions,
  mbaLeadDetailsSchema,
  mbaLandingFormSchema,
  mbaPriorityOptions,
  qualificationOptions,
  successOptions,
  workExperienceOptions,
  workSituationOptions,
  yesNoOptions,
  type MbaLandingFormData,
  type MbaLeadDetails,
} from '@/lib/schemas/mba-landing-form';

type QuizField = keyof Pick<
  MbaLandingFormData,
  | 'qualification'
  | 'workExperience'
  | 'workSituation'
  | 'industry'
  | 'blocker'
  | 'mbaPriority'
  | 'careerNow'
  | 'learningStyle'
  | 'successLooksLike'
  | 'claimSupport'
>;

type QuizOption = {
  value: string;
  label: string;
  description?: string;
  locked?: boolean;
};

const QUESTIONS: {
  field: QuizField;
  title: string;
  options: readonly QuizOption[];
}[] = [
  {
    field: 'qualification',
    title: "What's your highest qualification?",
    options: qualificationOptions,
  },
  {
    field: 'workExperience',
    title: 'How many years of work experience do you have?',
    options: workExperienceOptions,
  },
  {
    field: 'workSituation',
    title: "What's your current work situation?",
    options: workSituationOptions,
  },
  {
    field: 'industry',
    title: 'What field/industry do you work in?',
    options: industryOptions,
  },
  {
    field: 'blocker',
    title: "What's standing between you and the life upgrade you want?",
    options: blockerOptions,
  },
  {
    field: 'mbaPriority',
    title: 'When you think about doing an MBA, what matters most to you?',
    options: mbaPriorityOptions,
  },
  {
    field: 'careerNow',
    title: 'Where are you in your career right now? Be honest!',
    options: careerNowOptions,
  },
  {
    field: 'learningStyle',
    title: 'How do you learn best?',
    options: learningStyleOptions,
  },
  {
    field: 'successLooksLike',
    title: 'One year after finishing your MBA, what does success look like to you?',
    options: successOptions,
  },
  {
    field: 'claimSupport',
    title:
      'Whiteboard Consultants offers post-admission support and refund assistance. Would you like to claim it for free?',
    options: yesNoOptions,
  },
];

const labelClass = 'text-sm font-semibold text-slate-900 dark:text-slate-100';

const fieldClass =
  'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-500 [color-scheme:light] focus:border-blue-600 focus:ring-2 focus:ring-blue-200 dark:border-slate-500 dark:bg-slate-950 dark:text-slate-50 dark:placeholder:text-slate-400 dark:[color-scheme:dark] dark:focus:ring-blue-900';

const checkboxClass =
  'border-slate-500 data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 dark:border-slate-300';

export function MbaLandingForm() {
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<'quiz' | 'bridge' | 'details' | 'success'>('quiz');
  const [answers, setAnswers] = useState<Partial<Record<QuizField, string>>>({});
  const [stepError, setStepError] = useState('');
  const [blockerUnlocked, setBlockerUnlocked] = useState(false);
  const [couponNote, setCouponNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<MbaLeadDetails>({
    resolver: zodResolver(mbaLeadDetailsSchema),
    mode: 'onSubmit',
    defaultValues: {
      fullName: '',
      phone: '',
      email: '',
      couponCode: '',
      course: undefined,
      dateOfBirth: '',
      state: undefined,
      assisted: undefined,
      counsellorCode: '',
      assured: false,
      consent: false,
    },
  });

  const assisted = form.watch('assisted');
  const question = QUESTIONS[step];

  useEffect(() => {
    if (phase !== 'bridge') return;
    const timer = window.setTimeout(() => {
      setStep(4);
      setPhase('quiz');
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const selectAnswer = (field: QuizField, value: string) => {
    setAnswers((current) => ({ ...current, [field]: value }));
    setStepError('');
    if (field === 'blocker' && value !== 'stronger_choice') {
      setBlockerUnlocked(true);
    }
  };

  const goNext = () => {
    const field = question.field;
    if (!answers[field]) {
      setStepError('Please select an option');
      return;
    }
    setStepError('');
    if (step === 3) {
      setPhase('bridge');
      return;
    }
    if (step < QUESTIONS.length - 1) {
      setStep((current) => current + 1);
      return;
    }
    setPhase('details');
  };

  const goBack = () => {
    setStepError('');
    if (phase === 'details') {
      setPhase('quiz');
      setStep(QUESTIONS.length - 1);
      return;
    }
    if (step === 4) {
      setStep(3);
      return;
    }
    if (step > 0) setStep((current) => current - 1);
  };

  const onSubmit = async (details: MbaLeadDetails) => {
    const parsed = mbaLandingFormSchema.safeParse({ ...answers, ...details });
    if (!parsed.success) {
      toast.error('Please complete every question before submitting.');
      return;
    }
    const data = parsed.data;

    try {
      setIsSubmitting(true);
      const eventId = crypto.randomUUID();
      const [firstName, ...rest] = data.fullName.trim().split(/\s+/);
      const lastName = rest.join(' ');

      FacebookPixelEvents.lead(data.email, data.phone, firstName, lastName, eventId);

      const response = await fetch('/api/landing/mba-form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, eventId }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit form');
      }

      setPhase('success');
      toast.success('Thank you. A trained advisor will call you.');
    } catch (error) {
      console.error('MBA form submission error:', error);
      toast.error('Failed to submit form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="pointer-events-none absolute inset-x-4 -bottom-2 h-8 rounded-b-3xl border border-slate-200 bg-white/80 shadow-sm dark:border-slate-700 dark:bg-slate-800/80" />
      <div className="pointer-events-none absolute inset-x-8 -bottom-4 h-8 rounded-b-3xl border border-slate-100 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-950/80" />

      <div className="relative rounded-3xl border border-slate-200 bg-white px-5 py-6 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:px-8 sm:py-8">
        {phase === 'success' ? (
          <SuccessState />
        ) : phase === 'bridge' ? (
          <BridgeState />
        ) : phase === 'quiz' ? (
          <>
            <Progress step={step + 1} />
            <p className="mt-6 text-xs font-medium uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300">
              Question {step + 1} / {QUESTIONS.length}
            </p>
            <h3 className="mt-2 text-2xl font-semibold leading-snug text-slate-950 dark:text-white">
              {question.title}
            </h3>
            {stepError ? (
              <p className="mt-3 text-sm text-red-600">{stepError}</p>
            ) : null}

            <div className="mt-5 max-h-[52vh] space-y-3 overflow-y-auto pr-1">
              {question.options.map((option) => {
                const locked = option.locked && !blockerUnlocked;
                if (locked) {
                  return (
                    <div
                      key={option.value}
                      className="rounded-xl border border-amber-300 bg-amber-50/70 px-4 py-3 text-center"
                    >
                      <p className="flex items-center justify-center gap-2 text-sm font-medium text-amber-900">
                        <Lock className="h-4 w-4" />
                        Choose option to unlock
                      </p>
                      <p className="mt-2 select-none text-sm text-slate-500 blur-[3px]">
                        {option.label}
                      </p>
                    </div>
                  );
                }

                const selected = answers[question.field] === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => selectAnswer(question.field, option.value)}
                    className={cn(
                      'flex w-full items-start gap-3 rounded-xl border bg-white px-4 py-3.5 text-left transition-colors dark:bg-slate-950',
                      selected
                        ? 'border-blue-600 ring-1 ring-blue-600'
                        : 'border-slate-300 hover:border-slate-400 dark:border-slate-600 dark:hover:border-slate-400'
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                        selected ? 'border-blue-600' : 'border-slate-300'
                      )}
                    >
                      {selected ? <span className="h-2.5 w-2.5 rounded-full bg-blue-600" /> : null}
                    </span>
                    <span>
                      <span
                      className={cn(
                        'block text-sm text-slate-900 dark:text-slate-50',
                        option.description ? 'font-semibold' : 'font-medium'
                      )}
                      >
                        {option.label}
                      </span>
                      {option.description ? (
                        <span className="mt-1 block text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {option.description}
                        </span>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={goBack}
                disabled={step === 0}
                className="h-12 flex-1 rounded-xl border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-500 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Back
              </Button>
              <Button
                type="button"
                onClick={goNext}
                className="h-12 flex-1 rounded-xl bg-blue-600 text-white hover:bg-blue-700"
              >
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </>
        ) : (
          <DetailsStep
            form={form}
            assisted={assisted}
            couponNote={couponNote}
            isSubmitting={isSubmitting}
            onBack={goBack}
            onApplyCoupon={() => {
              const code = form.getValues('couponCode')?.trim();
              setCouponNote(
                code
                  ? 'Code saved. A counsellor will confirm it when they call.'
                  : 'Enter a coupon code first.'
              );
            }}
            onSubmit={form.handleSubmit(onSubmit)}
          />
        )}
      </div>
    </div>
  );
}

function Progress({ step }: { step: number }) {
  return (
    <div className="flex gap-1.5" aria-hidden="true">
      {QUESTIONS.map((question, index) => (
        <span
          key={question.field}
          className={cn(
            'h-1 flex-1 rounded-full',
            index < step ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'
          )}
        />
      ))}
    </div>
  );
}

function BridgeState() {
  return (
    <div className="px-2 py-16 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
        Profile recorded
      </p>
      <h3 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
        Got it. You&apos;re at a stage where the type of MBA matters more than just having one.
      </h3>
      <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">Next question loading...</p>
    </div>
  );
}

function SuccessState() {
  return (
    <div className="px-2 py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <Check className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-2xl font-semibold text-slate-950 dark:text-white">You&apos;re on the list.</h3>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-slate-700 dark:text-slate-200">
        Trained CDA will call you first. Every advisor here is trained by Experienced Mentors.
      </p>
    </div>
  );
}

function DetailsStep({
  form,
  assisted,
  couponNote,
  isSubmitting,
  onBack,
  onApplyCoupon,
  onSubmit,
}: {
  form: ReturnType<typeof useForm<MbaLeadDetails>>;
  assisted: string | undefined;
  couponNote: string;
  isSubmitting: boolean;
  onBack: () => void;
  onApplyCoupon: () => void;
  onSubmit: () => void;
}) {
  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="flex items-start gap-3 rounded-2xl bg-indigo-50 px-4 py-3 text-indigo-950 dark:bg-indigo-950 dark:text-indigo-50">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white">
            <Star className="h-4 w-4" />
          </span>
          <p className="text-sm font-medium leading-relaxed">
            We need to verify you&apos;re a real student, not a bot, to share confidential &amp;
            exclusive data
          </p>
        </div>

        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>Full Name</FormLabel>
              <FormControl>
                <input placeholder="Full Name" className={fieldClass} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>Phone Number</FormLabel>
              <FormControl>
                <div className="relative">
                  <div className="flex h-11 items-center overflow-hidden rounded-lg border border-slate-300 bg-white dark:border-slate-500 dark:bg-slate-950">
                    <span className="flex items-center gap-2 border-r border-slate-300 px-3 text-sm font-medium text-slate-800 dark:border-slate-500 dark:text-slate-100">
                      <span aria-hidden="true">🇮🇳</span>
                      +91
                    </span>
                    <input
                      {...field}
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="Phone Number"
                      className="h-full w-full bg-transparent px-3 text-sm text-slate-900 outline-none placeholder:text-slate-500 dark:text-slate-50 dark:placeholder:text-slate-400"
                      onChange={(event) =>
                        field.onChange(event.target.value.replace(/\D/g, '').slice(0, 10))
                      }
                    />
                  </div>
                  <span className="absolute -bottom-3 right-2 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                    <ShieldCheck className="h-3 w-3" />
                    We Don&apos;t spam
                  </span>
                </div>
              </FormControl>
              <FormMessage className="pt-2" />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem className="pt-1">
              <FormLabel className={labelClass}>Email</FormLabel>
              <FormControl>
                <input type="email" placeholder="Email" className={fieldClass} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="couponCode"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>
                Apply Whiteboard Consultants Coupon
              </FormLabel>
              <FormControl>
                <div className="flex h-11 items-center overflow-hidden rounded-lg border border-slate-300 bg-white pr-1 dark:border-slate-500 dark:bg-slate-950">
                  <input
                    {...field}
                    placeholder="Have a coupon code? Type here"
                    className="h-full w-full bg-transparent px-3 text-sm text-slate-900 outline-none placeholder:text-slate-500 dark:text-slate-50 dark:placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={onApplyCoupon}
                    className="shrink-0 rounded-md bg-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-50 dark:hover:bg-slate-600"
                  >
                    Apply
                  </button>
                </div>
              </FormControl>
              {couponNote ? (
                <p className="text-xs font-medium text-slate-700 dark:text-slate-200">{couponNote}</p>
              ) : null}
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="course"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>Select course</FormLabel>
              <FormControl>
                <select
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  className={cn(fieldClass, 'w-full px-3')}
                >
                  <option value="">Select course</option>
                  {courseOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="dateOfBirth"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>Date of birth</FormLabel>
              <FormControl>
                <input type="date" className={fieldClass} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="state"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>State</FormLabel>
              <FormControl>
                <select
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  className={cn(fieldClass, 'w-full px-3')}
                >
                  <option value="">Select State</option>
                  {indianStates.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="assisted"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>
                Were you assisted by someone?
              </FormLabel>
              <FormControl>
                <div className="flex gap-3">
                  {yesNoOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => field.onChange(option.value)}
                      className={cn(
                        'flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border text-sm font-medium',
                        field.value === option.value
                          ? 'border-blue-600 bg-white text-blue-800 ring-1 ring-blue-600 dark:bg-slate-950 dark:text-blue-200'
                          : 'border-slate-300 bg-white text-slate-800 dark:border-slate-500 dark:bg-slate-950 dark:text-slate-100'
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-4 w-4 items-center justify-center rounded-full border',
                          field.value === option.value ? 'border-blue-600' : 'border-slate-300'
                        )}
                      >
                        {field.value === option.value ? (
                          <span className="h-2 w-2 rounded-full bg-blue-600" />
                        ) : null}
                      </span>
                      {option.label}
                    </button>
                  ))}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {assisted === 'yes' ? (
          <FormField
            control={form.control}
            name="counsellorCode"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>
                  Counsellor code
                </FormLabel>
                <FormControl>
                  <input placeholder="Optional" className={fieldClass} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : null}

        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 dark:border-slate-600 dark:bg-slate-800">
          <FormField
            control={form.control}
            name="assured"
            render={({ field }) => (
              <FormItem className="flex items-center gap-3 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                    className={checkboxClass}
                  />
                </FormControl>
                <FormLabel className="flex items-center gap-2 text-base font-semibold text-slate-950 dark:text-white">
                  Whiteboard Consultants Assured
                  <BadgeCheck className="h-5 w-5 text-blue-600" />
                </FormLabel>
              </FormItem>
            )}
          />
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <TrustPoint icon={RefreshCw} label="100% Refund Support" />
            <TrustPoint icon={Handshake} label="5 Days Fees Increase Lock" />
            <TrustPoint icon={Shield} label="Post Admission Support" />
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 dark:border-blue-800 dark:bg-blue-950">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-blue-700 shadow-sm dark:bg-slate-900 dark:text-blue-200">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <p className="text-sm font-medium italic leading-relaxed text-blue-900 dark:text-blue-100">
            Trained CDA will call you first. Every advisor here is trained by Experienced Mentors.
          </p>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="mx-auto flex h-12 w-full max-w-xs rounded-xl bg-blue-600 text-base text-white hover:bg-blue-700"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              Next
              <ChevronRight className="ml-1 h-4 w-4" />
            </>
          )}
        </Button>

        <p className="flex items-center justify-center gap-2 text-center text-sm font-medium text-emerald-800 dark:text-emerald-200">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 dark:bg-emerald-950">
            <Lock className="h-3.5 w-3.5" />
            Your personal information is secure with us
          </span>
        </p>

        <FormField
          control={form.control}
          name="consent"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-start gap-3">
                <FormControl>
                  <Checkbox
                    checked={field.value === true}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                    className={cn('mt-0.5', checkboxClass)}
                  />
                </FormControl>
                <FormLabel className="text-sm font-normal leading-relaxed text-slate-800 dark:text-slate-100">
                  I have read and agree to the{' '}
                  <a href="/privacy" className="font-semibold text-blue-800 underline dark:text-blue-200">
                    Privacy Policy
                  </a>{' '}
                  and agree to be contacted by Whiteboard Consultants about Online MBA programs.
                </FormLabel>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <button
          type="button"
          onClick={onBack}
          className="text-sm font-semibold text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white"
        >
          <ChevronLeft className="mr-1 inline h-4 w-4" />
          Back
        </button>
      </form>
    </Form>
  );
}

function TrustPoint({
  icon: Icon,
  label,
}: {
  icon: typeof Shield;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-700 text-white">
        <Icon className="h-4 w-4" />
      </span>
      <span className="text-xs font-semibold leading-tight text-slate-800 dark:text-slate-100">{label}</span>
    </div>
  );
}
