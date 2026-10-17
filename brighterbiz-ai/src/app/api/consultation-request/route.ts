import { NextRequest, NextResponse } from 'next/server';
import { ConvexHttpClient } from 'convex/browser';
import { z } from 'zod';
import { api } from '../../../../convex/_generated/api';

const consultationRequestSchema = z.object({
  contactInfo: z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: z.string().email('Invalid email address'),
    phone: z.string().optional(),
    preferredContactMethod: z.enum(['email', 'phone']),
  }),
  businessInfo: z.object({
    businessName: z.string().optional(),
    website: z.string().url().optional().or(z.literal('')),
    businessDescription: z.string().optional(),
    companySize: z.string().optional(),
    industry: z.string().optional(),
  }),
  projectDetails: z.object({
    selectedRecommendations: z.array(z.string()),
    timeline: z.string().optional(),
    budget: z.string().optional(),
    biggestChallenge: z.string().optional(),
  }),
  metadata: z.object({
    source: z.enum(['home-page', 'results-page']),
    timestamp: z.string(),
    sessionId: z.string(),
    originalRecommendations: z.array(z.any()).optional(),
  }),
});

function emptyToUndefined(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validationResult = consultationRequestSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: 'Invalid request data',
          details: validationResult.error.errors,
        },
        { status: 400 }
      );
    }

    const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!convexUrl) {
      throw new Error('NEXT_PUBLIC_CONVEX_URL environment variable is not set');
    }

    const payload = validationResult.data;
    const client = new ConvexHttpClient(convexUrl);
    const result = await client.mutation(api.consultationRequests.submit, {
      firstName: payload.contactInfo.firstName,
      lastName: payload.contactInfo.lastName,
      email: payload.contactInfo.email,
      phone: emptyToUndefined(payload.contactInfo.phone),
      preferredContactMethod: payload.contactInfo.preferredContactMethod,
      businessName: emptyToUndefined(payload.businessInfo.businessName),
      website: emptyToUndefined(payload.businessInfo.website),
      businessDescription: emptyToUndefined(payload.businessInfo.businessDescription),
      companySize: emptyToUndefined(payload.businessInfo.companySize),
      industry: emptyToUndefined(payload.businessInfo.industry),
      selectedRecommendations: payload.projectDetails.selectedRecommendations,
      timeline: emptyToUndefined(payload.projectDetails.timeline),
      budget: emptyToUndefined(payload.projectDetails.budget),
      biggestChallenge: emptyToUndefined(payload.projectDetails.biggestChallenge),
      source: payload.metadata.source,
      sessionId: payload.metadata.sessionId,
      submittedAt: payload.metadata.timestamp,
      ...(payload.metadata.originalRecommendations
        ? { originalRecommendations: payload.metadata.originalRecommendations }
        : {}),
    });

    return NextResponse.json({
      success: true,
      message: 'Consultation request submitted successfully',
      data: {
        submissionId: result.id,
        timestamp: payload.metadata.timestamp,
        email: payload.contactInfo.email,
        selectedRecommendations: payload.projectDetails.selectedRecommendations,
      },
    });
  } catch (error) {
    console.error('Error processing consultation request:', error);

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: 'Failed to process consultation request. Please try again.',
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}
