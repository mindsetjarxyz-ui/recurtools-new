import type { Metadata } from 'next'
import { Mail } from 'lucide-react'
import { LegalPage } from '@/components/legal-page'
import { CONTACT_EMAIL, SITE_NAME } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Contact',
  description: `Get in touch with the ${SITE_NAME} team about feedback, bugs or tool ideas.`,
  alternates: { canonical: '/contact' },
  openGraph: { url: '/contact', title: `Contact | ${SITE_NAME}` },
}

export default function ContactPage() {
  return (
    <LegalPage
      title="Contact"
      intro="Found a bug, have an idea for a new tool, or need help with an existing one? We would like to hear from you."
    >
      <div className="flex items-start gap-4 rounded-xl border border-border bg-muted p-5">
        <Mail aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
        {CONTACT_EMAIL ? (
          <div className="flex flex-col gap-1">
            <p className="font-medium">Email us</p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline underline-offset-4">
              {CONTACT_EMAIL}
            </a>
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            <p className="font-medium">Contact email coming soon</p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Our support address is being set up. Please check back shortly.
            </p>
          </div>
        )}
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Please do not send us files you processed. We never need them, and the tools work without sharing anything.
      </p>
    </LegalPage>
  )
}
