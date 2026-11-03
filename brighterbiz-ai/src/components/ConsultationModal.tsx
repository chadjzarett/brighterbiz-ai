'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle2, Loader2 } from 'lucide-react';

// Form validation schema
const consultationFormSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  preferredContactMethod: z.enum(['email', 'phone']),
  businessName: z.string().optional(),
  website: z.string().url('Please enter a valid website URL').optional().or(z.literal('')),
  companySize: z.string().optional(),
  timeline: z.string().optional(),
  budget: z.string().optional(),
  biggestChallenge: z.string().optional(),
  selectedRecommendations: z.array(z.string()),
});

type ConsultationFormData = z.infer<typeof consultationFormSchema>;

interface Recommendation {
  id: number;
  title: string;
  description: string;
  implementationApproach?: string;
  category: string;
  hoursSaved?: string;
  implementationEffort?: string;
  estimatedCost?: string;
  impact?: string;
}

interface ConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  businessDescription: string;
  recommendations: Recommendation[];
  preselectedTitle?: string;
}

export default function ConsultationModal({
  isOpen,
  onClose,
  businessDescription,
  recommendations,
  preselectedTitle,
}: ConsultationModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset
  } = useForm<ConsultationFormData>({
    resolver: zodResolver(consultationFormSchema),
    defaultValues: {
      selectedRecommendations: recommendations.map(r => r.title), // Default: all recommendations selected
      preferredContactMethod: 'email' as const, // Default to email
    }
  });

  const selectedRecommendations = watch('selectedRecommendations') || [];
  const wasOpen = useRef(false);

  useEffect(() => {
    if (isOpen && !wasOpen.current) {
      const titles = recommendations.map((rec) => rec.title);
      const onlyThisCard =
        preselectedTitle && titles.includes(preselectedTitle) ? [preselectedTitle] : titles;
      setValue('selectedRecommendations', onlyThisCard);
    }
    wasOpen.current = isOpen;
  }, [isOpen, preselectedTitle, recommendations, setValue]);
  const firstName = watch('firstName');
  const lastName = watch('lastName');
  const email = watch('email');

  // Check if all required fields are filled
  const isFormValid =
    Boolean(firstName && lastName && email) &&
    (recommendations.length === 0 || selectedRecommendations.length > 0);

  const handleRecommendationToggle = (title: string) => {
    const current = selectedRecommendations;
    const updated = current.includes(title)
      ? current.filter((t: string) => t !== title)
      : [...current, title];
    setValue('selectedRecommendations', updated);
  };

  const onSubmit = async (data: ConsultationFormData) => {
    setIsSubmitting(true);
    setSubmitError(null); // Clear any previous errors
    
    try {
      // Prepare the payload as specified in the MVP
      const payload = {
        contactInfo: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone || '',
          preferredContactMethod: data.preferredContactMethod
        },
        businessInfo: {
          businessName: data.businessName || '',
          website: data.website || '',
          businessDescription: businessDescription,
          companySize: data.companySize || '',
          industry: '' // Will be inferred by AI
        },
        projectDetails: {
          selectedRecommendations: data.selectedRecommendations,
          timeline: data.timeline || '',
          budget: data.budget || '',
          biggestChallenge: data.biggestChallenge || ''
        },
        metadata: {
          source: 'results-page',
          timestamp: new Date().toISOString(),
          sessionId: Math.random().toString(36).substr(2, 9),
          originalRecommendations: recommendations.filter(r => 
            data.selectedRecommendations.includes(r.title)
          )
        }
      };

      // Call the API endpoint
      const response = await fetch('/api/consultation-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to submit consultation request');
      }

      const result = await response.json();
      console.log('Consultation request submitted successfully:', result);
      
      setShowSuccess(true);
      setIsSubmitting(false);
      
      // Reset form after successful submission
      setTimeout(() => {
        reset();
        setShowSuccess(false);
        onClose();
      }, 3000);
      
    } catch (error) {
      console.error('Error submitting consultation request:', error);
      setSubmitError(error instanceof Error ? error.message : 'Failed to submit consultation request. Please try again.');
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      reset();
      setShowSuccess(false);
      setSubmitError(null);
      onClose();
    }
  };

  const fieldClass = 'border-primary bg-tertiary';
  const selectClass =
    'h-10 w-full rounded-lg border border-primary bg-tertiary px-3 py-2 text-sm text-primary focus:border-accent-primary focus:outline-none focus:ring-4 focus:ring-accent/10';

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <SheetContent side="right" className="sm:max-w-md">
        {showSuccess ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
            <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-success-bg">
              <CheckCircle2 className="size-8 text-accent-success" />
            </div>
            <h3 className="mb-3 text-2xl font-semibold text-primary">
              Thanks! We&apos;ll Be In Touch Soon
            </h3>
            <p className="leading-relaxed text-secondary">
              We&apos;ve received your consultation request. Expect a follow-up within 24-48 hours
              about the gaps and which idea to start with.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
            <SheetHeader>
              <SheetTitle>Request a free consult</SheetTitle>
              <SheetDescription>
                Tell us how to reach you. We&apos;ll follow up about the gaps and what to set up first.
              </SheetDescription>
            </SheetHeader>
            <div className="grid flex-1 auto-rows-min gap-6 overflow-y-auto px-4">
              <div className="grid gap-3">
                <Label htmlFor="consult-first-name">
                  First name <span className="text-accent-error">*</span>
                </Label>
                <Input
                  id="consult-first-name"
                  {...register('firstName')}
                  placeholder="John"
                  className={fieldClass}
                  aria-invalid={!!errors.firstName}
                  aria-describedby={errors.firstName ? 'firstName-error' : undefined}
                />
                {errors.firstName && (
                  <p id="firstName-error" role="alert" className="text-xs text-accent-error">
                    {errors.firstName.message}
                  </p>
                )}
              </div>
              <div className="grid gap-3">
                <Label htmlFor="consult-last-name">
                  Last name <span className="text-accent-error">*</span>
                </Label>
                <Input
                  id="consult-last-name"
                  {...register('lastName')}
                  placeholder="Doe"
                  className={fieldClass}
                  aria-invalid={!!errors.lastName}
                  aria-describedby={errors.lastName ? 'lastName-error' : undefined}
                />
                {errors.lastName && (
                  <p id="lastName-error" role="alert" className="text-xs text-accent-error">
                    {errors.lastName.message}
                  </p>
                )}
              </div>
              <div className="grid gap-3">
                <Label htmlFor="consult-email">
                  Email <span className="text-accent-error">*</span>
                </Label>
                <Input
                  id="consult-email"
                  {...register('email')}
                  type="email"
                  placeholder="john@example.com"
                  className={fieldClass}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                />
                {errors.email && (
                  <p id="email-error" role="alert" className="text-xs text-accent-error">
                    {errors.email.message}
                  </p>
                )}
              </div>
              <div className="grid gap-3">
                <Label htmlFor="consult-phone">
                  Phone <span className="font-normal text-tertiary">(optional)</span>
                </Label>
                <Input
                  id="consult-phone"
                  {...register('phone')}
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  className={fieldClass}
                />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="consult-contact">Preferred contact</Label>
                <select id="consult-contact" {...register('preferredContactMethod')} className={selectClass}>
                  <option value="email">Email</option>
                  <option value="phone">Phone</option>
                </select>
              </div>
              <div className="grid gap-3">
                <Label htmlFor="consult-business">Business name</Label>
                <Input
                  id="consult-business"
                  {...register('businessName')}
                  placeholder="Your business name"
                  className={fieldClass}
                />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="consult-website">Website</Label>
                <Input
                  id="consult-website"
                  {...register('website')}
                  type="url"
                  placeholder="https://yourwebsite.com"
                  className={fieldClass}
                  aria-invalid={!!errors.website}
                  aria-describedby={errors.website ? 'website-error' : undefined}
                />
                {errors.website && (
                  <p id="website-error" role="alert" className="text-xs text-accent-error">
                    {errors.website.message}
                  </p>
                )}
              </div>
              <div className="grid gap-3">
                <Label htmlFor="consult-size">Company size</Label>
                <select id="consult-size" {...register('companySize')} className={selectClass}>
                  <option value="">Select size</option>
                  <option value="1-5">1-5 employees</option>
                  <option value="6-25">6-25 employees</option>
                  <option value="26-100">26-100 employees</option>
                  <option value="100+">100+ employees</option>
                </select>
              </div>
              <div className="grid gap-3">
                <Label htmlFor="consult-timeline">Timeline</Label>
                <select id="consult-timeline" {...register('timeline')} className={selectClass}>
                  <option value="">Select timeline</option>
                  <option value="ASAP">ASAP</option>
                  <option value="1-3 months">1-3 months</option>
                  <option value="3-6 months">3-6 months</option>
                  <option value="6+ months">6+ months</option>
                </select>
              </div>
              <div className="grid gap-3">
                <Label htmlFor="consult-budget">Budget</Label>
                <select id="consult-budget" {...register('budget')} className={selectClass}>
                  <option value="">Select budget</option>
                  <option value="<$250">Less than $250</option>
                  <option value="$250-500">$250 - $500</option>
                  <option value="$500-1000">$500 - $1,000</option>
                  <option value="$1000+">$1,000 or more</option>
                  <option value="Let's discuss">Let&apos;s discuss</option>
                </select>
              </div>
              <div className="grid gap-3">
                <Label htmlFor="consult-challenge">
                  Biggest challenge <span className="font-normal text-tertiary">(optional)</span>
                </Label>
                <Textarea
                  id="consult-challenge"
                  {...register('biggestChallenge')}
                  placeholder="Describe your biggest business challenge..."
                  className="min-h-20 resize-none border-primary bg-tertiary"
                />
              </div>
              {recommendations.length > 0 && (
                <div className="grid gap-3">
                  <div>
                    <p className="text-sm font-medium text-primary">Ideas to discuss</p>
                    <p className="mt-1 text-sm text-secondary">
                      Choose which recommendations you&apos;d like to talk through.
                    </p>
                  </div>
                  {recommendations.map((rec) => (
                    <div
                      key={rec.id}
                      className="flex items-start gap-3 rounded-lg border border-primary bg-tertiary p-3"
                    >
                      <input
                        type="checkbox"
                        id={`rec-${rec.id}`}
                        checked={selectedRecommendations.includes(rec.title)}
                        onChange={() => handleRecommendationToggle(rec.title)}
                        className="mt-1 size-4 rounded border-primary text-accent-primary focus:ring-2 focus:ring-accent/40"
                      />
                      <label htmlFor={`rec-${rec.id}`} className="flex-1 cursor-pointer">
                        <div className="text-sm font-medium text-primary">{rec.title}</div>
                        <div className="mt-1 text-xs text-secondary">{rec.category}</div>
                      </label>
                    </div>
                  ))}
                  {errors.selectedRecommendations && (
                    <p role="alert" className="text-xs text-accent-error">
                      {errors.selectedRecommendations.message}
                    </p>
                  )}
                </div>
              )}
            </div>
            <SheetFooter>
              <p className="text-xs text-secondary">
                We respect your privacy. Your information is only used to prepare for our consultation.
              </p>
              {submitError && (
                <p role="alert" className="text-sm font-medium text-error-text">
                  {submitError}
                </p>
              )}
              <Button type="submit" disabled={isSubmitting || !isFormValid}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Request a consult'
                )}
              </Button>
              <SheetClose asChild>
                <Button type="button" variant="outline" disabled={isSubmitting}>
                  Close
                </Button>
              </SheetClose>
            </SheetFooter>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
} 