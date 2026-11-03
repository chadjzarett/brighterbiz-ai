'use client';

import { useState } from 'react';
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

// Simplified form validation schema for home page
const consultationFormSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  businessName: z.string().optional(),
  message: z.string().optional(),
});

type ConsultationFormData = z.infer<typeof consultationFormSchema>;

interface HomePageConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HomePageConsultationModal({
  isOpen,
  onClose,
}: HomePageConsultationModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ConsultationFormData>({
    resolver: zodResolver(consultationFormSchema),
  });

  const onSubmit = async (data: ConsultationFormData) => {
    setIsSubmitting(true);
    
    try {
      // Prepare simplified payload for home page
      const payload = {
        contactInfo: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone || '',
          preferredContactMethod: 'email' as const,
        },
        businessInfo: {
          businessName: data.businessName || '',
          businessDescription: data.message || '',
          website: '',
          companySize: '',
          industry: '',
        },
        projectDetails: {
          selectedRecommendations: [],
          timeline: '',
          budget: '',
          biggestChallenge: data.message || '',
        },
        metadata: {
          source: 'home-page',
          timestamp: new Date().toISOString(),
          sessionId: Math.random().toString(36).substr(2, 9),
        },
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
        throw new Error('Failed to submit consultation request');
      }

      setShowSuccess(true);
      setIsSubmitting(false);
      
      // Reset form and close modal after 3 seconds
      setTimeout(() => {
        reset();
        setShowSuccess(false);
        onClose();
      }, 3000);
      
    } catch (error) {
      console.error('Error submitting consultation request:', error);
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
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
            <p className="max-w-md leading-relaxed text-secondary">
              We&apos;ve received your consultation request and will reach out within 24-48 hours.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
            <SheetHeader>
              <SheetTitle>Schedule your free consultation</SheetTitle>
              <SheetDescription>
                Tell us how to reach you. We&apos;ll follow up about the gaps and what to set up first.
              </SheetDescription>
            </SheetHeader>
            <div className="grid flex-1 auto-rows-min gap-6 overflow-y-auto px-4">
              <div className="grid gap-3">
                <Label htmlFor="sheet-first-name">
                  First name <span className="text-accent-error">*</span>
                </Label>
                <Input
                  id="sheet-first-name"
                  {...register('firstName')}
                  className="border-primary bg-tertiary"
                  placeholder="John"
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
                <Label htmlFor="sheet-last-name">
                  Last name <span className="text-accent-error">*</span>
                </Label>
                <Input
                  id="sheet-last-name"
                  {...register('lastName')}
                  className="border-primary bg-tertiary"
                  placeholder="Doe"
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
                <Label htmlFor="sheet-email">
                  Email <span className="text-accent-error">*</span>
                </Label>
                <Input
                  id="sheet-email"
                  type="email"
                  {...register('email')}
                  className="border-primary bg-tertiary"
                  placeholder="john@example.com"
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
                <Label htmlFor="sheet-phone">
                  Phone <span className="font-normal text-tertiary">(optional)</span>
                </Label>
                <Input
                  id="sheet-phone"
                  type="tel"
                  {...register('phone')}
                  className="border-primary bg-tertiary"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="sheet-business">
                  Business name <span className="font-normal text-tertiary">(optional)</span>
                </Label>
                <Input
                  id="sheet-business"
                  {...register('businessName')}
                  className="border-primary bg-tertiary"
                  placeholder="Acme Inc."
                />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="sheet-message">What would you like help with?</Label>
                <Textarea
                  id="sheet-message"
                  {...register('message')}
                  className="min-h-[100px] resize-none border-primary bg-tertiary"
                  placeholder="Describe your business and what you'd like to learn about..."
                />
              </div>
            </div>
            <SheetFooter>
              <p className="text-xs text-secondary">
                We respect your privacy. Your information is only used to prepare for our consultation.
              </p>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Schedule consultation'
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
