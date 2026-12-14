import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import Footer from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';
import { ConsultButton } from '@/components/calculator/ConsultButton';
import { SavingsCalculator } from '@/components/calculator/SavingsCalculator';
import { AREA_IDS, AREAS, BENCHMARKS_REVIEWED } from '@/lib/calculator-constants';
import {
  CALCULATOR_ANSWER,
  CALCULATOR_DESCRIPTION,
  CALCULATOR_FAQS,
  CALCULATOR_PATH,
  CALCULATOR_TITLE,
  HOW_TO_STEPS,
  SITE_URL,
} from '@/lib/calculator-content';

const PAGE_URL = `${SITE_URL}${CALCULATOR_PATH}`;

export const metadata: Metadata = {
  title: `${CALCULATOR_TITLE} | BrighterBiz.ai`,
  description: CALCULATOR_DESCRIPTION,
  keywords: [
    'AI savings calculator',
    'AI ROI calculator',
    'how much can AI save my business',
    'AI cost savings for small business',
    'small business automation savings',
    'AI time savings calculator',
  ],
  alternates: { canonical: CALCULATOR_PATH },
  openGraph: {
    title: CALCULATOR_TITLE,
    description: CALCULATOR_DESCRIPTION,
    url: CALCULATOR_PATH,
    siteName: 'BrighterBiz.ai',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: CALCULATOR_TITLE,
    description: CALCULATOR_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large' },
  },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'BrighterBiz.ai',
      url: SITE_URL,
      email: 'hello@brighterbiz.ai',
    },
    {
      '@type': 'WebApplication',
      '@id': `${PAGE_URL}#app`,
      name: 'BrighterBiz.ai AI Savings Calculator',
      url: PAGE_URL,
      description: CALCULATOR_DESCRIPTION,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      featureList: AREA_IDS.map((area) => `${AREAS[area].label}: ${AREAS[area].aiHandles}`),
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'HowTo',
      '@id': `${PAGE_URL}#how-to`,
      name: 'How to estimate what AI could save your small business',
      totalTime: 'PT1M',
      step: HOW_TO_STEPS.map((step, index) => ({
        '@type': 'HowToStep',
        position: index + 1,
        name: step.name,
        text: step.text,
        url: `${PAGE_URL}#calculator`,
      })),
    },
    {
      '@type': 'FAQPage',
      '@id': `${PAGE_URL}#faq`,
      mainEntity: CALCULATOR_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'AI Savings Calculator', item: PAGE_URL },
      ],
    },
  ],
};

export default function SavingsCalculatorPage() {
  return (
    <div className="relative min-h-[100dvh] bg-paper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />
      <div aria-hidden className="hero-wash pointer-events-none absolute inset-x-0 top-0 h-[90dvh]" />
      <SiteHeader current={CALCULATOR_PATH} />

      <main className="relative">
        <section className="px-4 pb-10 pt-32 sm:px-6 md:pb-14 md:pt-40">
          <div className="mx-auto max-w-3xl text-center">
            <nav aria-label="Breadcrumb" className="mb-6 text-[13px] text-tertiary">
              <ol className="inline-flex items-center gap-1.5">
                <li>
                  <Link href="/" className="hover:text-primary">
                    Home
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-secondary">
                  AI Savings Calculator
                </li>
              </ol>
            </nav>
            <h1 className="hero-headline text-balance text-[2.4rem] font-medium leading-[1.06] tracking-[-0.042em] sm:text-5xl lg:text-[3.5rem]">
              {CALCULATOR_TITLE}
            </h1>
            <p className="mx-auto mt-6 max-w-[40rem] text-[16px] leading-relaxed text-secondary md:text-[17px]">
              {CALCULATOR_ANSWER}
            </p>
            <p className="mt-4 text-[13px] text-tertiary">Free · No account · About a minute</p>
          </div>
        </section>

        <section aria-label="Calculator" className="px-4 pb-20 sm:px-6 md:pb-28">
          <div className="mx-auto max-w-3xl">
            <SavingsCalculator />
          </div>
        </section>

        <section id="how-it-works" aria-labelledby="method-heading" className="px-4 pb-16 sm:px-6 md:pb-24">
          <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-10 px-0 lg:grid-cols-12 lg:px-2">
            <div className="lg:col-span-5">
              <h2 id="method-heading" className="text-3xl font-semibold tracking-[-0.02em] text-primary md:text-4xl">
                How the calculator works
              </h2>
              <ol className="mt-6 flex flex-col">
                {HOW_TO_STEPS.map((step, index) => (
                  <li
                    key={step.name}
                    className="border-b border-[rgb(24_24_27/0.08)] py-5 first:pt-0 last:border-b-0 dark:border-white/10"
                  >
                    <p className="text-xs tabular-nums text-tertiary">0{index + 1}</p>
                    <h3 className="mt-2 text-base font-semibold tracking-[-0.02em] text-primary">{step.name}</h3>
                    <p className="mt-1.5 max-w-[40ch] text-sm leading-relaxed text-secondary">{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="lg:col-span-7">
              <h3 className="text-lg font-semibold tracking-[-0.02em] text-primary">The math</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-secondary">
                For each area, hours saved are your weekly hours multiplied by the share of that work AI typically
                handles. That share is adjusted for your industry and reduced if you already use AI. Hours saved are
                valued at your hourly labor cost, then an estimated monthly tool cost is subtracted. Payback is the
                one-time setup estimate divided by net monthly savings. Results are shown with a range of 25% either
                side.
              </p>

              <div className="mt-8 overflow-x-auto rounded-xl border border-primary bg-primary shadow-[var(--highlight-hairline),var(--elevate-sm)]">
                <table className="w-full min-w-[34rem] text-left text-[14px]">
                  <caption className="px-5 pt-4 text-left text-[13px] text-tertiary">
                    Share of routine hours AI typically takes on, by area
                  </caption>
                  <thead>
                    <tr className="border-b border-primary text-[13px] text-tertiary">
                      <th scope="col" className="px-5 py-3 font-medium">Area</th>
                      <th scope="col" className="px-5 py-3 font-medium">What AI handles</th>
                      <th scope="col" className="px-5 py-3 text-right font-medium">Hours saved</th>
                    </tr>
                  </thead>
                  <tbody>
                    {AREA_IDS.map((area) => (
                      <tr key={area} className="border-b border-primary last:border-b-0 align-top">
                        <th scope="row" className="px-5 py-3.5 font-medium text-primary">
                          {AREAS[area].label}
                        </th>
                        <td className="px-5 py-3.5 leading-relaxed text-secondary">{AREAS[area].aiHandles}</td>
                        <td className="px-5 py-3.5 text-right font-medium tabular-nums text-primary">
                          {AREAS[area].benchmark}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-[13px] text-tertiary">
                Benchmarks last reviewed {BENCHMARKS_REVIEWED}. These are planning estimates, not quotes.
              </p>
            </div>
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-heading" className="px-4 pb-20 sm:px-6 md:pb-28">
          <div className="mx-auto max-w-6xl lg:px-2">
            <h2 id="faq-heading" className="mb-8 text-3xl font-semibold tracking-[-0.02em] text-primary md:text-4xl">
              Questions
            </h2>
            <div className="max-w-3xl border-t border-primary">
              {CALCULATOR_FAQS.map((faq) => (
                <details key={faq.question} className="group border-b border-primary">
                  <summary className="-mx-2 flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg px-2 py-3.5 transition-colors duration-160 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-tertiary/50 [&::-webkit-details-marker]:hidden">
                    <h3 className="text-[15px] font-medium text-primary">{faq.question}</h3>
                    <ChevronDown className="size-4 shrink-0 text-secondary transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <p className="max-w-prose pb-3.5 text-[15px] leading-relaxed text-secondary">{faq.answer}</p>
                  {faq.cta === 'consult' && (
                    <div className="pb-5">
                      <ConsultButton />
                    </div>
                  )}
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-black px-5 py-24 text-center sm:px-8 md:py-32 dark:bg-white">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-white/45 dark:text-black/45">
            Know your number?
          </p>
          <h2 className="mx-auto mt-5 max-w-[16ch] text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.04em] text-white sm:max-w-none sm:text-5xl dark:text-black">
            See what to build first
          </h2>
          <p className="mx-auto mt-5 max-w-[26rem] text-[15px] leading-relaxed text-white/60 md:text-base dark:text-black/60">
            Describe the business in one sentence. A short plan comes back in the same chat.
          </p>
          <Link
            href="/"
            className="mt-10 inline-flex h-11 items-center justify-center rounded-full bg-white px-6 text-[15px] font-medium tracking-[-0.01em] text-zinc-950 shadow-[0_8px_32px_rgb(255_255_255/0.22)] transition-[transform,box-shadow] duration-200 hover:-translate-y-px active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none dark:bg-zinc-950 dark:text-white dark:shadow-[0_8px_32px_rgb(0_0_0/0.18)]"
          >
            Try for free
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
