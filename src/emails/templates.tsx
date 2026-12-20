import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
  render,
} from '@react-email/components'
import * as React from 'react'

type Locale = 'fr' | 'en'

function EmailLayout({
  preview,
  title,
  children,
}: {
  preview: string
  title: string
  children: React.ReactNode
}) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: '#f5f7fb', fontFamily: 'Arial, sans-serif' }}>
        <Container
          style={{
            margin: '32px auto',
            maxWidth: '560px',
            borderRadius: '12px',
            backgroundColor: '#ffffff',
            padding: '32px',
          }}
        >
          <Text style={{ color: '#2455a4', fontWeight: 700, letterSpacing: '0.08em' }}>ICAIA</Text>
          <Heading style={{ color: '#17213b', fontSize: '24px' }}>{title}</Heading>
          {children}
          <Hr style={{ borderColor: '#e5e7eb', margin: '28px 0 16px' }} />
          <Text style={{ color: '#667085', fontSize: '12px' }}>ICAIA · HEEC Marrakech</Text>
        </Container>
      </Body>
    </Html>
  )
}

export async function magicLinkEmail(locale: Locale, link: string, ttlMinutes: number) {
  const fr = locale === 'fr'
  return render(
    <EmailLayout
      preview={fr ? 'Votre lien de connexion ICAIA' : 'Your ICAIA sign-in link'}
      title={fr ? 'Connexion à votre espace' : 'Sign in to your account'}
    >
      <Text>
        {fr
          ? `Ce lien est valable ${ttlMinutes} minutes et ne peut être utilisé qu’une fois.`
          : `This link is valid for ${ttlMinutes} minutes and can only be used once.`}
      </Text>
      <Section style={{ textAlign: 'center', margin: '28px 0' }}>
        <Button
          href={link}
          style={{
            backgroundColor: '#2455a4',
            borderRadius: '8px',
            color: '#fff',
            padding: '12px 20px',
          }}
        >
          {fr ? 'Se connecter' : 'Sign in'}
        </Button>
      </Section>
      <Text style={{ color: '#667085', fontSize: '13px' }}>
        {fr
          ? 'Si vous n’êtes pas à l’origine de cette demande, ignorez ce message.'
          : 'If you did not request this link, you can ignore this message.'}
      </Text>
    </EmailLayout>,
  )
}

export async function registrationEmail(locale: Locale, firstName: string, signInUrl?: string) {
  const fr = locale === 'fr'
  return render(
    <EmailLayout
      preview={fr ? 'Inscription ICAIA confirmée' : 'ICAIA registration confirmed'}
      title={fr ? 'Inscription confirmée' : 'Registration confirmed'}
    >
      <Text>{fr ? `Bonjour ${firstName},` : `Hello ${firstName},`}</Text>
      <Text>
        {fr
          ? 'Votre inscription au colloque ICAIA est confirmée. Au plaisir de vous accueillir.'
          : 'Your registration for the ICAIA conference is confirmed. We look forward to welcoming you.'}
      </Text>
      {signInUrl ? (
        <>
          <Text>
            {fr
              ? 'Un espace vous permet de déposer votre résumé et de suivre vos soumissions :'
              : 'You also have an account to submit an abstract and track your submissions:'}
          </Text>
          <Section style={{ textAlign: 'center', margin: '28px 0' }}>
            <Button
              href={signInUrl}
              style={{
                backgroundColor: '#2455a4',
                borderRadius: '8px',
                color: '#fff',
                padding: '12px 20px',
              }}
            >
              {fr ? 'Accéder à mon espace' : 'Sign in to your account'}
            </Button>
          </Section>
          <Text style={{ color: '#667085', fontSize: '13px' }}>
            {fr
              ? 'Ce lien a une durée de validité limitée et ne peut être utilisé qu’une seule fois.'
              : 'This link is valid for a limited time and can only be used once.'}
          </Text>
        </>
      ) : null}
    </EmailLayout>,
  )
}

export async function submissionReceivedEmail(
  locale: Locale,
  title: string,
  submissionID?: number,
  stage: 'abstract' | 'full-paper' = 'full-paper',
) {
  const fr = locale === 'fr'
  const what =
    stage === 'abstract' ? (fr ? 'votre résumé étendu' : 'your extended abstract') : fr ? 'votre soumission' : 'your submission'
  return render(
    <EmailLayout
      preview={fr ? 'Soumission ICAIA reçue' : 'ICAIA submission received'}
      title={fr ? 'Soumission reçue' : 'Submission received'}
    >
      <Text>
        {fr
          ? `Nous avons bien reçu ${what} « ${title} ». Le comité scientifique vous notifiera après relecture.`
          : `We have received ${what} “${title}”. The scientific committee will notify you after review.`}
      </Text>
      {submissionID ? (
        <Text style={{ fontWeight: 700 }}>
          {fr
            ? `Numéro de soumission : ${submissionID}. Rappelez-le dans vos échanges avec le comité.`
            : `Submission number: ${submissionID}. Please quote it when you contact the committee.`}
        </Text>
      ) : null}
    </EmailLayout>,
  )
}

export async function submissionDecisionEmail({
  locale,
  title,
  status,
  decisionComments,
  reviewReports,
}: {
  locale: Locale
  title: string
  status: 'accepted' | 'revision-required' | 'rejected'
  decisionComments?: string | null
  reviewReports?: Array<string | null | undefined>
}) {
  const fr = locale === 'fr'
  const outcome =
    status === 'accepted'
      ? fr
        ? 'acceptée'
        : 'accepted'
      : status === 'revision-required'
        ? fr
          ? 'acceptée sous réserve de modifications'
          : 'conditionally accepted subject to revision'
        : fr
          ? 'refusée'
          : 'rejected'
  const reports = reviewReports?.filter((report): report is string => Boolean(report?.trim())) ?? []
  return render(
    <EmailLayout
      preview={fr ? 'Décision concernant votre soumission' : 'Decision on your submission'}
      title={fr ? 'Décision du comité scientifique' : 'Scientific committee decision'}
    >
      <Text>
        {fr
          ? `Votre soumission « ${title} » a été ${outcome}.`
          : `Your submission “${title}” has been ${outcome}.`}
      </Text>
      {decisionComments ? (
        <Section style={{ borderLeft: '3px solid #d5a72e', paddingLeft: '16px' }}>
          <Text>{decisionComments}</Text>
        </Section>
      ) : null}
      {reports.map((report, index) => (
        <Section key={index} style={{ marginTop: '20px' }}>
          <Text style={{ fontWeight: 700 }}>
            {fr ? `Rapport anonymisé ${index + 1}` : `Anonymized review ${index + 1}`}
          </Text>
          <Text>{report}</Text>
        </Section>
      ))}
    </EmailLayout>,
  )
}

export async function revisionRequestEmail({
  accountUrl,
  deadline,
  instructions,
  locale,
  roundNumber,
  title,
  reviewReports,
}: {
  accountUrl: string
  deadline?: string | null
  instructions: string
  locale: Locale
  roundNumber: number
  title: string
  reviewReports?: Array<string | null | undefined>
}) {
  const fr = locale === 'fr'
  const formattedDeadline = deadline
    ? new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', {
        dateStyle: 'long',
        timeStyle: 'short',
        timeZone: 'Europe/Paris',
      }).format(new Date(deadline))
    : null
  return render(
    <EmailLayout
      preview={fr ? 'Une révision de votre soumission est demandée' : 'A revision is requested'}
      title={
        fr ? `Révision demandée — tour ${roundNumber}` : `Revision requested — round ${roundNumber}`
      }
    >
      <Text>
        {fr
          ? `Une révision de votre soumission « ${title} » est demandée.`
          : `A revision is requested for your submission “${title}”.`}
      </Text>
      <Section style={{ borderLeft: '3px solid #d5a72e', paddingLeft: '16px' }}>
        <Text>{instructions}</Text>
      </Section>
      {formattedDeadline ? (
        <Text>{fr ? `Date limite : ${formattedDeadline}` : `Deadline: ${formattedDeadline}`}</Text>
      ) : null}
      {(reviewReports?.filter((report): report is string => Boolean(report?.trim())) ?? []).map(
        (report, index) => (
          <Section key={index} style={{ marginTop: '20px' }}>
            <Text style={{ fontWeight: 700 }}>
              {fr ? `Rapport anonymisé ${index + 1}` : `Anonymized review ${index + 1}`}
            </Text>
            <Text>{report}</Text>
          </Section>
        ),
      )}
      <Section style={{ textAlign: 'center', margin: '28px 0' }}>
        <Button
          href={accountUrl}
          style={{
            backgroundColor: '#2455a4',
            borderRadius: '8px',
            color: '#fff',
            padding: '12px 20px',
          }}
        >
          {fr ? 'Déposer la révision' : 'Upload the revision'}
        </Button>
      </Section>
    </EmailLayout>,
  )
}

export async function abstractAcceptedEmail({
  accountUrl,
  decisionComments,
  deadline,
  locale,
  title,
}: {
  accountUrl: string
  decisionComments?: string | null
  deadline?: string | null
  locale: Locale
  title: string
}) {
  const fr = locale === 'fr'
  const formattedDeadline = deadline
    ? new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', {
        dateStyle: 'long',
        timeStyle: 'short',
        timeZone: 'Europe/Paris',
      }).format(new Date(deadline))
    : null
  return render(
    <EmailLayout
      preview={fr ? 'Votre résumé étendu est accepté' : 'Your extended abstract is accepted'}
      title={fr ? 'Résumé étendu accepté' : 'Extended abstract accepted'}
    >
      <Text>
        {fr
          ? `Votre résumé étendu « ${title} » est accepté. Merci de déposer l’article complet depuis votre espace, sous la même soumission.`
          : `Your extended abstract “${title}” is accepted. Please upload the full paper from your account, under the same submission.`}
      </Text>
      {decisionComments ? (
        <Section style={{ borderLeft: '3px solid #d5a72e', paddingLeft: '16px' }}>
          <Text>{decisionComments}</Text>
        </Section>
      ) : null}
      {formattedDeadline ? (
        <Text>{fr ? `Date limite : ${formattedDeadline}` : `Deadline: ${formattedDeadline}`}</Text>
      ) : null}
      <Section style={{ textAlign: 'center', margin: '28px 0' }}>
        <Button
          href={accountUrl}
          style={{
            backgroundColor: '#2455a4',
            borderRadius: '8px',
            color: '#fff',
            padding: '12px 20px',
          }}
        >
          {fr ? 'Déposer l’article complet' : 'Upload the full paper'}
        </Button>
      </Section>
    </EmailLayout>,
  )
}
