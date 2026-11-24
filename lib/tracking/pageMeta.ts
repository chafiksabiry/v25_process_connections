import { DEFAULT_PAGE_DESCRIPTION, HARX_SITE_URL, HUB_DESCRIPTION_EN, HUB_DESCRIPTION_FR } from './constants';
import { getLangFromPath, stripLangPrefix, withLangPrefix, type SiteLang } from '../langRoutes';
import { NOMAD_HOME, isNomadPath } from '../nomadRoutes';
import { CLOUD_HOME, CLOUD_RECEPTIONIST, isCloudPath } from '../cloudRoutes';

export type PageMeta = {
  title: string;
  description: string;
  canonical?: string;
  /** Routes privées / sans valeur SEO : balise robots noindex posée à l'exécution. */
  noindex?: boolean;
  /** Langue de la page (attribut <html lang>). */
  lang?: SiteLang;
  /** Versions linguistiques (balises hreflang). */
  alternates?: Array<{ hreflang: string; href: string }>;
};

const BASE_TITLE = 'HARX';

export const CALLCENTRE_TITLE =
  'HARX Téléphonie : numéro de votre pays, appels et répondeur IA pour freelances, TPE, PME et centres d’appels';
export const CALLCENTRE_DESCRIPTION =
  'Un numéro de votre pays, vos appels entrants et sortants, un répondeur et une IA pour vous assister. Pour les freelances et nomades, les TPE (accueil et secrétariat), les PME et équipes à distance, et les centres d’appels, en Europe, aux États-Unis et en externalisation.';

/**
 * Page de l'offre NOMAD (/nomad, adresses NOMAD du 24/11/2026). Langue officielle : l'anglais, par défaut (robots, pré-rendu de
 * vite.config.ts, visiteurs non francophones) ; le français pour un visiteur dont la langue du site est le français. Descriptions :
 * celles de la page NOMAD de l'application Téléphonie (v25_callcenter_front, src/i18n/waves/nomad-voyageur.ts), dans chaque langue.
 * Une seule adresse (/nomad) pour les deux langues : pas de hreflang (pas de version préfixée à désigner).
 */
export const NOMAD_META: Record<'en' | 'fr', { title: string; description: string }> = {
  en: {
    title: 'HARX NOMAD: your phone number, voicemail and calls, anywhere in the world',
    description:
      'Travel without losing your number: the number from your country rings in your browser, with no roaming. A voicemail takes the message, AI summarizes it. For business travelers, nomads and freelancers on the road.',
  },
  fr: {
    title: 'HARX NOMAD : votre numéro, votre répondeur et vos appels, partout dans le monde',
    description:
      'Voyagez sans perdre votre numéro : le numéro de votre pays sonne dans votre navigateur, sans roaming. Un répondeur prend le message, l’IA le résume. Pour voyageurs d’affaires, nomades et indépendants en déplacement.',
  },
};
/**
 * Page CLOUD (/cloud) et page de l'offre Receptionist (/cloud/receptionist), adresses CLOUD Receptionist du 24/11/2026. Méta en anglais
 * (langue officielle, comme /nomad) ; textes repris des traductions anglaises de la page CLOUD de l'application Téléphonie
 * (v25_callcenter_front). Mêmes textes que le pré-rendu de vite.config.ts (vérifié par lib/cloudRoutes.test.ts).
 */
export const CLOUD_META = {
  title: 'HARX CLOUD: Telephony In The Cloud for your company and your teams — Receptionist, Entreprise, Contact Centre',
  description:
    'Phone service for your company and your teams: Receptionist, agents, managers and the management team, all in one place. A number from your country, inbound and outbound calls, voicemail and AI.',
};
export const CLOUD_RECEPTIONIST_META = {
  title: 'HARX CLOUD Receptionist: every call answered, handled and called back, even when you’re away',
  description:
    'Every call answered, every message followed up, even when your secretary works remotely. A number from your country, a greeting and voicemail suggested by AI, follow-ups, calendar and e-mails for your front desk.',
};

export const NOMAD_TITLE = NOMAD_META.en.title;
export const NOMAD_DESCRIPTION = NOMAD_META.en.description;

const ROUTE_META: Array<{ test: (path: string) => boolean; meta: PageMeta }> = [
  {
    // Accueil de l'ensemble HARX (hub des offres).
    test: (p) => p === '/' || p === '',
    meta: {
      title: `${BASE_TITLE} — Tous vos appels, où que vous soyez`,
      description: HUB_DESCRIPTION_FR,
      canonical: `${HARX_SITE_URL}/`,
    },
  },
  {
    // Offre TAAS : ancienne page d'accueil (marketplace Transaction-as-a-Service).
    test: (p) => p.split('?')[0].replace(/\/+$/, '') === '/taas',
    meta: {
      title: `${BASE_TITLE} — TAAS : Transaction-as-a-Service`,
      description: DEFAULT_PAGE_DESCRIPTION,
      canonical: `${HARX_SITE_URL}/taas`,
    },
  },
  {
    test: (p) => p.split('?')[0].replace(/\/+$/, '') === '/taas/company',
    meta: {
      title: `${BASE_TITLE} — TAAS · Company`,
      description: DEFAULT_PAGE_DESCRIPTION,
      canonical: `${HARX_SITE_URL}/taas/company`,
    },
  },
  {
    test: (p) => p.split('?')[0].replace(/\/+$/, '') === '/taas/reps',
    meta: {
      title: `${BASE_TITLE} — TAAS · REPS`,
      description: DEFAULT_PAGE_DESCRIPTION,
      canonical: `${HARX_SITE_URL}/taas/reps`,
    },
  },
  {
    test: (p) => p.startsWith('/auth/choice'),
    meta: {
      title: `${BASE_TITLE} — Choix du profil`,
      description: 'Rejoignez HARX en tant qu’entreprise ou rep indépendant.',
      canonical: `${HARX_SITE_URL}/auth/choice`,
    },
  },
  {
    test: (p) => p.startsWith('/auth/signin'),
    meta: {
      title: `${BASE_TITLE} — Connexion`,
      description: 'Connectez-vous à votre espace HARX.',
      canonical: `${HARX_SITE_URL}/auth/signin`,
    },
  },
  {
    test: (p) => p.startsWith('/auth/register-company'),
    meta: {
      title: `${BASE_TITLE} — Inscription entreprise`,
      description: 'Créez votre compte entreprise HARX.',
      canonical: `${HARX_SITE_URL}/auth/register-company`,
    },
  },
  {
    test: (p) => p.startsWith('/auth/register-rep'),
    meta: {
      title: `${BASE_TITLE} — Inscription rep`,
      description: 'Créez votre profil rep certifié HARX avec votre CV.',
      canonical: `${HARX_SITE_URL}/auth/register-rep`,
    },
  },
  {
    test: (p) => p.startsWith('/auth/register'),
    meta: {
      title: `${BASE_TITLE} — Inscription`,
      description: 'Créez votre compte HARX.',
      canonical: `${HARX_SITE_URL}/auth/register`,
    },
  },
  {
    test: (p) => p.startsWith('/auth/recovery'),
    meta: {
      title: `${BASE_TITLE} — Récupération de compte`,
      description: 'Réinitialisez votre mot de passe HARX.',
      canonical: `${HARX_SITE_URL}/auth/recovery`,
    },
  },
  {
    test: (p) => p.startsWith('/auth'),
    meta: {
      title: `${BASE_TITLE} — Authentification`,
      description: 'Accédez à votre espace HARX.',
      canonical: `${HARX_SITE_URL}/auth/signin`,
    },
  },
  {
    test: (p) => p.startsWith('/admin/signin'),
    meta: {
      title: `${BASE_TITLE} — Admin · Connexion`,
      description: 'Connexion back office HARX.',
      canonical: `${HARX_SITE_URL}/admin/signin`,
    },
  },
  {
    test: (p) => p.startsWith('/admin/users'),
    meta: {
      title: `${BASE_TITLE} — Admin · Utilisateurs`,
      description: 'Gestion des utilisateurs HARX.',
      canonical: `${HARX_SITE_URL}/admin/users`,
    },
  },
  {
    test: (p) => p.startsWith('/admin/wallet'),
    meta: {
      title: `${BASE_TITLE} — Admin · Wallet`,
      description: 'Gestion des wallets HARX.',
      canonical: `${HARX_SITE_URL}/admin/wallet`,
    },
  },
  {
    test: (p) => p.startsWith('/admin'),
    meta: {
      title: `${BASE_TITLE} — Admin`,
      description: 'Back office administrateur HARX.',
      canonical: `${HARX_SITE_URL}/admin`,
    },
  },
  {
    // Vitrine publique du micro-frontend téléphonie ; ses sous-parcours (/app, /start, /onboarding) restent en noindex.
    test: (p) => p.split('?')[0].replace(/\/+$/, '') === '/telephony',
    meta: {
      title: CALLCENTRE_TITLE,
      description: CALLCENTRE_DESCRIPTION,
      canonical: `${HARX_SITE_URL}/telephony`,
    },
  },
  {
    // Page CLOUD (ancienne adresse /telephony) ; ses sous-parcours restent en noindex, sauf la page de l'offre Receptionist.
    test: (p) => p.split('?')[0].replace(/\/+$/, '') === CLOUD_HOME,
    meta: {
      ...CLOUD_META,
      canonical: `${HARX_SITE_URL}${CLOUD_HOME}`,
      lang: 'en',
    },
  },
  {
    // Page de l'offre CLOUD Receptionist ; la connexion, l'inscription et les écrans du portail (/cloud/receptionist/<écran>) restent en noindex.
    test: (p) => p.split('?')[0].replace(/\/+$/, '') === CLOUD_RECEPTIONIST,
    meta: {
      ...CLOUD_RECEPTIONIST_META,
      canonical: `${HARX_SITE_URL}${CLOUD_RECEPTIONIST}`,
      lang: 'en',
    },
  },
  {
    // Page de l'offre NOMAD ; la connexion et les écrans du portail NOMAD (/nomad/<écran>) restent en noindex.
    test: (p) => p.split('?')[0].replace(/\/+$/, '') === NOMAD_HOME,
    meta: {
      title: NOMAD_TITLE,
      description: NOMAD_DESCRIPTION,
      canonical: `${HARX_SITE_URL}${NOMAD_HOME}`,
      lang: 'en',
    },
  },
  {
    test: (p) => p.startsWith('/company'),
    meta: {
      title: `${BASE_TITLE} — Portail entreprise`,
      description: 'Pilotez vos opérations, reps et campagnes depuis le portail entreprise HARX.',
      canonical: `${HARX_SITE_URL}/company`,
    },
  },
  {
    test: (p) => p.includes('/reps/orchestrator') || p.includes('/reporchestrator'),
    meta: {
      title: `${BASE_TITLE} — Onboarding rep`,
      description: 'Parcours d’onboarding rep HARX.',
      canonical: `${HARX_SITE_URL}/reps/orchestrator`,
    },
  },
  {
    test: (p) => p.includes('/reps/dashboard') || p.includes('/reps/profile'),
    meta: {
      title: `${BASE_TITLE} — Dashboard rep`,
      description: 'Tableau de bord rep HARX.',
      canonical: `${HARX_SITE_URL}/reps`,
    },
  },
  {
    test: (p) => p.startsWith('/reps') || p.startsWith('/reporchestrator'),
    meta: {
      title: `${BASE_TITLE} — Portail rep`,
      description: 'Gérez votre activité rep, vos gigs et vos revenus sur HARX.',
      canonical: `${HARX_SITE_URL}/reps`,
    },
  },
  {
    test: (p) => p.startsWith('/linkedin'),
    meta: {
      title: `${BASE_TITLE} — LinkedIn`,
      description: 'Connexion LinkedIn HARX.',
    },
  },
];

export function normalizeTrackingPath(path: string): string {
  const withoutHash = path.split('#')[0] || '/';
  const pathname = withoutHash.startsWith('/') ? withoutHash : `/${withoutHash}`;
  return pathname.replace(/\/+$/, '') || '/';
}

const NOINDEX_PREFIXES = [
  '/admin',
  '/company',
  '/call-center',
  '/telephony/app',
  '/telephony/onboarding',
  '/telephony/start',
  '/reps',
  '/reporchestrator',
  '/linkedin',
  '/profile-completion',
  '/auth/signin',
  '/auth/recovery',
];

export function isNoindexPath(rawPath: string): boolean {
  const pathname = normalizeTrackingPath(stripLangPrefix(rawPath.split('?')[0].split('#')[0]));
  // NOMAD : seule la page de l'offre (/nomad) est indexable (le référencement se concentre sur elle) ; l'inscription
  // (/nomad/inscription, formulaire), la connexion (/nomad/connexion) et les écrans du portail (/nomad/poste…) ne le sont pas.
  if (isNomadPath(pathname)) return pathname !== NOMAD_HOME;
  // CLOUD Receptionist : seules la page CLOUD (/cloud) et la page de l'offre (/cloud/receptionist) sont indexables ; l'inscription,
  // la connexion et les écrans du portail (/cloud/receptionist/<écran>) ne le sont pas.
  if (isCloudPath(pathname)) return pathname !== CLOUD_HOME && pathname !== CLOUD_RECEPTIONIST;
  return NOINDEX_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

const LOCALIZED_INDEXABLE_PATHS = [
  '/',
  '/taas',
  '/taas/company',
  '/taas/reps',
  '/auth/choice',
  '/auth/register-company',
  '/auth/register-rep',
  '/privacy',
  '/terms',
  '/cookies',
  '/gdpr',
];

const EN_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: `${BASE_TITLE} — All your calls, wherever you are`,
    description: HUB_DESCRIPTION_EN,
  },
  '/taas': {
    title: `${BASE_TITLE} — TAAS: Transaction-as-a-Service`,
    description: 'HARX TAAS — Transaction as a Service. Marketplace of AI-certified reps for companies and independents.',
  },
  '/taas/company': {
    title: `${BASE_TITLE} — TAAS · Company`,
    description: 'HARX TAAS for companies: define the result and its price, pay only for approved results.',
  },
  '/taas/reps': {
    title: `${BASE_TITLE} — TAAS · REPS`,
    description: 'HARX TAAS for customer service professionals: choose your missions and get paid for results.',
  },
  '/auth/choice': {
    title: `${BASE_TITLE} — Choose your profile`,
    description: 'Join HARX as a company or an independent rep.',
  },
  '/auth/register-company': {
    title: `${BASE_TITLE} — Company sign-up`,
    description: 'Create your HARX company account.',
  },
  '/auth/register-rep': {
    title: `${BASE_TITLE} — Rep sign-up`,
    description: 'Create your certified HARX rep profile with your CV.',
  },
};

/**
 * Métadonnées d'une route, avec gestion du préfixe de langue (/fr/…, /en/…). `visitorLang` (langue du site pour ce visiteur, voir
 * cookieBannerI18n.readCookieBannerLang) ne sert qu'à la page NOMAD : français pour un visiteur francophone, anglais sinon.
 */
export function resolvePageMeta(rawPath: string, visitorLang?: SiteLang): PageMeta {
  const full = rawPath || '/';
  const [pathOnly, ...rest] = full.split('?');
  const barePath = pathOnly.split('#')[0] || '/';
  const urlLang = getLangFromPath(barePath);
  const stripped = stripLangPrefix(barePath);
  const meta = resolveUnprefixedPageMeta(`${stripped}${rest.length ? `?${rest.join('?')}` : ''}`);
  const pathname = normalizeTrackingPath(stripped);
  const lang: SiteLang = urlLang ?? 'fr';
  if (!urlLang && pathname === NOMAD_HOME && visitorLang === 'fr') return { ...meta, ...NOMAD_META.fr, lang: 'fr' };

  if (!LOCALIZED_INDEXABLE_PATHS.includes(pathname)) {
    if (!urlLang) return meta;
    return { ...meta, lang, canonical: meta.canonical ? `${HARX_SITE_URL}${normalizeTrackingPath(barePath)}` : undefined };
  }
  return {
    ...meta,
    // Pas encore de méta propre à l'espagnol et à l'arabe : l'anglais sert de repli.
    ...(lang !== 'fr' ? EN_META[pathname] : undefined),
    lang,
    canonical: `${HARX_SITE_URL}${withLangPrefix(pathname, lang)}`,
    alternates: [
      { hreflang: 'fr', href: `${HARX_SITE_URL}${withLangPrefix(pathname, 'fr')}` },
      { hreflang: 'en', href: `${HARX_SITE_URL}${withLangPrefix(pathname, 'en')}` },
      { hreflang: 'es', href: `${HARX_SITE_URL}${withLangPrefix(pathname, 'es')}` },
      { hreflang: 'ar', href: `${HARX_SITE_URL}${withLangPrefix(pathname, 'ar')}` },
      ...(pathname === '/' ? [{ hreflang: 'x-default', href: `${HARX_SITE_URL}/fr` }] : []),
    ],
  };
}

function resolveUnprefixedPageMeta(full: string): PageMeta {
  const match = ROUTE_META.find(({ test }) => test(full) || test(normalizeTrackingPath(full)));
  return (
    match?.meta ?? {
      title: BASE_TITLE,
      description: DEFAULT_PAGE_DESCRIPTION,
      canonical: `${HARX_SITE_URL}${normalizeTrackingPath(full) === '/' ? '' : normalizeTrackingPath(full)}`,
    }
  );
}

export function buildTrackingPath(): string {
  return `${window.location.pathname}${window.location.search}${window.location.hash}`;
}
