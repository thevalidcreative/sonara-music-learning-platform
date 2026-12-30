/** Everything that may change lives here. Set the environment variables in Vercel, or edit the defaults. */
export const site = {
  name: 'SONARA',
  tagline: 'Your instrument. Your camera. Your personal music teacher.',
  description: 'SONARA is your personal AI music instructor. It uses your camera, microphone and compatible musical devices to understand how you play, identify mistakes and help you become a better musician.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://sonata.thevalidcreative.com',
  /** The SONARA app. Leave empty to show a "not open yet" state in place of every link to it. */
  appUrl: process.env.NEXT_PUBLIC_SONARA_APP_URL ?? 'https://claude.ai/artifact/SYrvZ99NWWoUdreR7TMv5C',
  /** Set to "public" once the app has been shared from claude.ai. Until then the site says that an invitation is needed. */
  appAccess: (process.env.NEXT_PUBLIC_SONARA_APP_ACCESS ?? 'invited') as 'invited' | 'public',
  /** Not supplied yet. Nothing is shown while these are empty. */
  contactEmail: '',
  social: [] as { label: string; href: string }[],
};
export const nav = [['/how-it-works', 'How it works'], ['/instruments', 'Instruments'], ['/features', 'Features'], ['/learning-experience', 'Learning'], ['/faq', 'FAQ'], ['/about', 'About']] as const;
