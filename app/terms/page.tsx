import type { Metadata } from 'next'
import { LegalPage } from '@/components/legal-page'
import { SITE_NAME } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Terms of Use',
  description: `The terms for using the free browser-based tools on ${SITE_NAME}.`,
  alternates: { canonical: '/terms' },
  openGraph: { url: '/terms', title: `Terms of Use | ${SITE_NAME}` },
}

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      updated="December 2026"
      intro={`By using ${SITE_NAME} you agree to these short terms.`}
      sections={[
        {
          heading: 'Free to use',
          body: <p>All tools are free for personal and commercial use. No account is required.</p>,
        },
        {
          heading: 'Your content is your responsibility',
          body: (
            <p>
              Only process files you have the right to use. Because files are handled on your device, you remain
              fully in control of them and of the results you create.
            </p>
          ),
        },
        {
          heading: 'Check important results',
          body: (
            <p>
              The tools are provided “as is”, without warranty. Before relying on a result — for example a blurred
              document you plan to share publicly — open the downloaded file and check it. For sensitive
              information, prefer the solid black box effect.
            </p>
          ),
        },
        {
          heading: 'Fair use',
          body: <p>Do not attempt to disrupt the site or use it to break any law.</p>,
        },
        {
          heading: 'Changes',
          body: <p>We may update these terms. The date at the top of this page shows the latest version.</p>,
        },
      ]}
    />
  )
}
