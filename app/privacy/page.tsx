import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage } from '@/components/legal-page'
import { SITE_NAME } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: `How ${SITE_NAME} handles your data: files are processed in your browser and never uploaded.`,
  alternates: { canonical: '/privacy' },
  openGraph: { url: '/privacy', title: `Privacy Policy | ${SITE_NAME}` },
}

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="December 2026"
      intro={`${SITE_NAME} is built so that your files stay with you. This page explains, in plain language, what that means.`}
      sections={[
        {
          heading: 'Your files never leave your device',
          body: (
            <p>
              Every tool runs entirely in your web browser. Images, videos, PDFs and text you open are read and
              processed on your own device. They are not uploaded to our servers or any third party, and we
              cannot see them.
            </p>
          ),
        },
        {
          heading: 'No account, no personal data',
          body: (
            <p>
              There is no sign-up and we do not ask for your name, email address or any other personal details to
              use the tools.
            </p>
          ),
        },
        {
          heading: 'Anonymous usage statistics',
          body: (
            <p>
              We use privacy-friendly, cookie-free analytics to count page views and understand which tools are
              useful. This data is aggregated and does not identify you.
            </p>
          ),
        },
        {
          heading: 'Advertising',
          body: (
            <p>
              The site may show advertising in the future. If that happens, this policy will be updated before any
              ads go live to explain what the ad provider collects and how you can opt out.
            </p>
          ),
        },
        {
          heading: 'Questions',
          body: (
            <p>
              See our{' '}
              <Link href="/contact" className="text-primary underline underline-offset-4">
                contact page
              </Link>
              .
            </p>
          ),
        },
      ]}
    />
  )
}
