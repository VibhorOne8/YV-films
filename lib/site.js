// Contact details and social links. Set them with environment variables (see .env.example)
// or type them in here. Leave a value empty to show a placeholder on the page.

const digits = (v) => String(v || '').replace(/\D/g, '');

const wa = digits(process.env.NEXT_PUBLIC_WHATSAPP || '919986377340');

export const SITE = {
  name: 'YV Films',
  email: (process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'yvfilmsandassociation@gmail.com').trim(),
  phone: (process.env.NEXT_PUBLIC_CONTACT_PHONE || '+91 99863 77340').trim(),
  address: (process.env.NEXT_PUBLIC_ADDRESS || '').trim(),
  whatsappUrl: wa ? `https://wa.me/${wa}` : '',
  instagramUrl: (process.env.NEXT_PUBLIC_INSTAGRAM_URL || 'https://www.instagram.com/yvfilms_since_2026?fqnt=OWtxMjNlZnVhN2M2').trim(),
  facebookUrl: (process.env.NEXT_PUBLIC_FACEBOOK_URL || '').trim(),
};

export const SOCIALS = [
  { key: 'wa', label: 'Chat with YV Films on WhatsApp', url: SITE.whatsappUrl },
  { key: 'ig', label: 'YV Films on Instagram', url: SITE.instagramUrl },
  { key: 'fb', label: 'YV Films on Facebook', url: SITE.facebookUrl },
];
