import type { CmsConfig } from './data';
import { canonicalUrl, instagramHref } from './url';

export type SchemaNode = Record<string, unknown>;

export const SCHEMA_CONTEXT = 'https://schema.org';
export const SITE_LANGUAGE = 'de';
export const DEFAULT_PERSON_IMAGE = '/uploads/mq0uvvd3-20250327-DSC01769.webp';

export const CORE_SERVICE_SLUGS = [
	'hochzeiten',
	'beerdigungen',
	'geburtstage',
	'taufen',
	'konzerte',
	'firmenfeiern',
	'unterricht',
] as const;

export type CoreServiceSlug = typeof CORE_SERVICE_SLUGS[number];

export const COUNTRY_AREA = {
	'@type': 'Country',
	name: 'Deutschland',
};

export const NRW_AREA = {
	'@type': 'AdministrativeArea',
	name: 'Nordrhein-Westfalen',
};

export const DEFAULT_AREA_SERVED = [NRW_AREA, COUNTRY_AREA];

export const CORE_SERVICE_SCHEMA: Record<CoreServiceSlug, {
	name: string;
	serviceType: string;
	description: string;
}> = {
	hochzeiten: {
		name: 'Hochzeitsmusik mit Live-Viola',
		serviceType: 'Hochzeitsmusik',
		description: 'Live-Viola für Trauung, Empfang, Dinner und persönliche Hochzeitsmomente.',
	},
	beerdigungen: {
		name: 'Trauermusik für Beerdigungen und Trauerfeiern',
		serviceType: 'Trauermusik',
		description: 'Würdevolle Viola-Begleitung für Trauerfeier, Beerdigung, Bestattung und Abschied.',
	},
	geburtstage: {
		name: 'Live-Musik für Geburtstage und private Feiern',
		serviceType: 'Geburtstagsmusik und private Feiern',
		description: 'Solo-Viola für Geburtstage, Gartenfeste, Dinner, Empfang und musikalische Überraschungen.',
	},
	taufen: {
		name: 'Musikalische Begleitung von Taufen',
		serviceType: 'Taufmusik',
		description: 'Sanfte Live-Viola für Taufe, Segnung, Gottesdienst und Familienfeier.',
	},
	konzerte: {
		name: 'Konzerte und Veranstaltungen mit Viola',
		serviceType: 'Viola-Konzerte und Kulturveranstaltungen',
		description: 'Kuratierte Viola-Programme für Konzert, Vernissage, Lesung, Kulturabend und besondere Events.',
	},
	firmenfeiern: {
		name: 'Live-Musik für Firmenfeiern und Empfänge',
		serviceType: 'Live-Musik für Business-Events',
		description: 'Dezente Live-Viola für Empfang, Dinner, Jubiläum, Messe und repräsentative Business-Anlässe.',
	},
	unterricht: {
		name: 'Geigen- und Bratschenunterricht',
		serviceType: 'Geigenunterricht, Bratschenunterricht und Violaunterricht',
		description: 'Individueller Geigen-, Bratschen- und Violaunterricht für Kinder, Erwachsene, Anfänger:innen und Fortgeschrittene.',
	},
};

export function pageUrl(site: URL, pathname: string): string {
	return canonicalUrl(site, pathname).href;
}

export function schemaId(site: URL, pathname: string, fragment: string): string {
	const url = canonicalUrl(site, pathname);
	url.hash = fragment;
	return url.href;
}

export function nodeRef(id: string): SchemaNode {
	return { '@id': id };
}

export function personId(site: URL): string {
	return schemaId(site, '/', 'person');
}

export function websiteId(site: URL): string {
	return schemaId(site, '/', 'website');
}

export function offerCatalogId(site: URL): string {
	return schemaId(site, '/', 'offer-catalog');
}

export function profilePageId(site: URL): string {
	return schemaId(site, '/ueber-mich/', 'profile');
}

export function webPageId(site: URL, pathname: string): string {
	return schemaId(site, pathname, 'webpage');
}

export function breadcrumbId(site: URL, pathname: string): string {
	return schemaId(site, pathname, 'breadcrumb');
}

export function faqPageId(site: URL, pathname: string): string {
	return schemaId(site, pathname, 'faq');
}

export function pageOfferId(site: URL, pathname: string): string {
	return schemaId(site, pathname, 'offer');
}

export function coreServiceId(site: URL, slug: string): string {
	return schemaId(site, `/${slug}/`, 'service');
}

export function coreOfferId(site: URL, slug: string): string {
	return schemaId(site, '/', `offer-${slug}`);
}

export function serviceMetadata(slug: string) {
	return CORE_SERVICE_SCHEMA[slug as CoreServiceSlug];
}

export function graphJsonLd(graph: Array<SchemaNode | undefined>): SchemaNode {
	return {
		'@context': SCHEMA_CONTEXT,
		'@graph': graph.filter(Boolean),
	};
}

function validHttpUrl(value: unknown): value is string {
	if (typeof value !== 'string' || !value.trim()) return false;
	try {
		const url = new URL(value);
		return url.protocol === 'https:' || url.protocol === 'http:';
	} catch {
		return false;
	}
}

export function sameAsUrls(config?: CmsConfig | null): string[] {
	const urls = [
		instagramHref(config?.contact?.instagram ?? config?.footer?.instagram),
		config?.footer?.youtube,
		config?.footer?.googleBusinessProfile,
	].filter(validHttpUrl);
	return [...new Set(urls)];
}

/** Normalized `+49…` phone for schema.org, or undefined when none is configured. */
function schemaPhone(config?: CmsConfig | null): string | undefined {
	const digits = (config?.contact?.phone ?? '').replace(/[^\d]/g, '');
	return digits.length >= 6 ? `+${digits}` : undefined;
}

export function siteEntityJsonLd(site: URL, config?: CmsConfig | null): SchemaNode {
	const email = config?.contact?.email?.trim();
	const sameAs = sameAsUrls(config);
	const telephone = schemaPhone(config);
	const person = personId(site);

	return graphJsonLd([
		{
			'@type': 'Person',
			'@id': person,
			name: config?.brand?.name ?? 'Kim Marie Borger',
			jobTitle: 'Bratschistin',
			hasOccupation: {
				'@type': 'Occupation',
				name: 'Bratschistin',
			},
			description: config?.seo?.description,
			email: email ? `mailto:${email}` : undefined,
			...(telephone ? { telephone } : {}),
			url: pageUrl(site, '/ueber-mich/'),
			image: new URL(DEFAULT_PERSON_IMAGE, site).href,
			mainEntityOfPage: nodeRef(profilePageId(site)),
			knowsLanguage: [SITE_LANGUAGE],
			contactPoint: email ? {
				'@type': 'ContactPoint',
				email,
				...(telephone ? { telephone } : {}),
				contactType: 'booking request',
				areaServed: DEFAULT_AREA_SERVED,
				availableLanguage: [SITE_LANGUAGE],
			} : undefined,
			hasOfferCatalog: nodeRef(offerCatalogId(site)),
			...(sameAs.length ? { sameAs } : {}),
			knowsAbout: ['Viola', 'Bratsche', 'Geige', 'Geigenunterricht', 'Hochzeitsmusik', 'Trauermusik', 'Kammermusik', 'Musikunterricht'],
			award: [
				'Jugend musiziert Regionalwettbewerb 2023: 1. Preis',
				'Jugend musiziert Landeswettbewerb 2023: 1. Preis',
				'Jugend musiziert Bundeswettbewerb 2023: 4. Preis',
				'Jugend musiziert Regionalwettbewerb 2025: 1. Preis',
				'Jugend musiziert Landeswettbewerb 2025: 2. Preis',
			],
		},
		{
			'@type': 'WebSite',
			'@id': websiteId(site),
			name: config?.seo?.title ?? 'Kim Marie Borger · Viola',
			url: pageUrl(site, '/'),
			inLanguage: SITE_LANGUAGE,
			publisher: nodeRef(person),
			about: nodeRef(person),
		},
	]);
}

export function offerCatalogNode(site: URL): SchemaNode {
	return {
		'@type': 'OfferCatalog',
		'@id': offerCatalogId(site),
		name: 'Leistungen von Kim Marie Borger',
		url: pageUrl(site, '/leistungen/'),
		itemListElement: CORE_SERVICE_SLUGS.map((slug, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			item: coreOfferNode(site, slug),
		})),
	};
}

export function coreOfferNode(site: URL, slug: CoreServiceSlug): SchemaNode {
	const service = CORE_SERVICE_SCHEMA[slug];

	return {
		'@type': 'Offer',
		'@id': coreOfferId(site, slug),
		name: service.name,
		url: pageUrl(site, `/${slug}/`),
		offeredBy: nodeRef(personId(site)),
		itemOffered: nodeRef(coreServiceId(site, slug)),
		areaServed: DEFAULT_AREA_SERVED,
	};
}

export function coreServiceNode(site: URL, slug: string, description?: string): SchemaNode | undefined {
	const service = serviceMetadata(slug);
	if (!service) return undefined;

	return {
		'@type': 'Service',
		'@id': coreServiceId(site, slug),
		name: service.name,
		description: description ?? service.description,
		serviceType: service.serviceType,
		provider: nodeRef(personId(site)),
		areaServed: DEFAULT_AREA_SERVED,
		url: pageUrl(site, `/${slug}/`),
		offers: nodeRef(coreOfferId(site, slug)),
		inLanguage: SITE_LANGUAGE,
	};
}

export function pageOfferNode(
	site: URL,
	pathname: string,
	options: {
		name: string;
		description?: string;
		serviceSlug: string;
		areaServed?: SchemaNode;
	},
): SchemaNode {
	return {
		'@type': 'Offer',
		'@id': pageOfferId(site, pathname),
		name: options.name,
		description: options.description,
		url: pageUrl(site, pathname),
		offeredBy: nodeRef(personId(site)),
		itemOffered: nodeRef(coreServiceId(site, options.serviceSlug)),
		...(options.areaServed ? { areaServed: options.areaServed } : {}),
		inLanguage: SITE_LANGUAGE,
	};
}

type TestimonialVoice = {
	text?: string | null;
	author?: string | null;
	date?: string | null;
	rating?: number | null;
};

/**
 * Review- und AggregateRating-Nodes aus den Kundenstimmen einer Seite.
 *
 * Bewusst streng: Ohne echte Sternebewertung entsteht KEIN Rating-Markup.
 * Erfundene oder hochgerechnete Sterne sind ein Google-Verstoss (und
 * wettbewerbsrechtlich angreifbar), deshalb zaehlen nur explizit gepflegte
 * Werte zwischen 1 und 5.
 */
export function reviewNodes(site: URL, voices: TestimonialVoice[]): SchemaNode[] {
	const usable = voices.filter(
		(v) => typeof v?.text === 'string' && v.text.trim() !== '' && typeof v?.author === 'string' && v.author.trim() !== '',
	);
	const rated = usable.filter((v) => typeof v.rating === 'number' && v.rating >= 1 && v.rating <= 5);
	if (rated.length === 0) return [];

	const person = personId(site);
	const reviews: SchemaNode[] = rated.map((v) => ({
		'@type': 'Review',
		reviewBody: v.text?.trim(),
		author: { '@type': 'Person', name: v.author?.trim() },
		...(v.date && /^\d{4}(-\d{2}){0,2}$/.test(v.date) ? { datePublished: v.date } : {}),
		reviewRating: {
			'@type': 'Rating',
			ratingValue: v.rating,
			bestRating: 5,
			worstRating: 1,
		},
		itemReviewed: nodeRef(person),
	}));

	const sum = rated.reduce((acc, v) => acc + (v.rating as number), 0);
	const average = Math.round((sum / rated.length) * 10) / 10;

	return [
		{
			'@type': 'AggregateRating',
			'@id': schemaId(site, '/', 'aggregate-rating'),
			itemReviewed: nodeRef(person),
			ratingValue: average,
			reviewCount: rated.length,
			bestRating: 5,
			worstRating: 1,
		},
		...reviews,
	];
}

/** Sammelt Kundenstimmen aus den Blöcken einer Seite. */
export function collectTestimonialVoices(blocks: unknown): TestimonialVoice[] {
	if (!Array.isArray(blocks)) return [];
	const out: TestimonialVoice[] = [];
	for (const block of blocks) {
		const b = block as { __typename?: string; _template?: string; appearance?: string | null; voices?: unknown } | null;
		if (!b) continue;
		const isTestimonials = b.__typename === 'PageBlocksTestimonials' || b._template === 'testimonials';
		// A curated Google excerpt section displays the full profile's rating separately.
		// Its selected cards must not become a new aggregate calculated from this subset.
		if (isTestimonials && b.appearance !== 'google' && Array.isArray(b.voices)) out.push(...(b.voices as TestimonialVoice[]));
	}
	return out;
}

export function courseId(site: URL, pathname: string): string {
	return schemaId(site, pathname, 'course');
}

/**
 * Wahrheitsgetreuer Course-Node fuer die Unterrichtsseiten.
 *
 * Lieferform, Ort und Dauer bleiben bewusst ausserhalb des Markups: Die
 * sichtbare Seite nennt 45 oder 60 Minuten, waehrend Online-Unterricht noch
 * nicht als bestaetigtes Angebot dokumentiert ist. Das generische Markup soll
 * den Inhalt beschreiben und beansprucht ohne Course-Liste kein Rich Result.
 */
export function courseNode(
	site: URL,
	pathname: string,
	options: { name: string; description?: string },
): SchemaNode {
	return {
		'@type': 'Course',
		'@id': courseId(site, pathname),
		name: options.name,
		description: options.description,
		url: pageUrl(site, pathname),
		provider: nodeRef(personId(site)),
		inLanguage: SITE_LANGUAGE,
		educationalLevel: ['Anfänger', 'Fortgeschrittene'],
		teaches: ['Geige spielen', 'Bratsche spielen', 'Notenlesen', 'Bogentechnik', 'Intonation'],
	};
}

export function breadcrumbListNode(
	site: URL,
	pathname: string,
	items: Array<{ name: string; item: string }>,
): SchemaNode {
	return {
		'@type': 'BreadcrumbList',
		'@id': breadcrumbId(site, pathname),
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: item.item,
		})),
	};
}

export function webPageNode(
	site: URL,
	pathname: string,
	options: {
		type?: 'WebPage' | 'ProfilePage' | 'ContactPage' | 'CollectionPage';
		name: string;
		description?: string;
		mainEntityId?: string;
		aboutIds?: string[];
	},
): SchemaNode {
	const type = options.type ?? 'WebPage';
	const id = type === 'ProfilePage' ? profilePageId(site) : webPageId(site, pathname);
	const about = options.aboutIds?.map(nodeRef);

	return {
		'@type': type,
		'@id': id,
		url: pageUrl(site, pathname),
		name: options.name,
		description: options.description,
		inLanguage: SITE_LANGUAGE,
		isPartOf: nodeRef(websiteId(site)),
		...(options.mainEntityId ? { mainEntity: nodeRef(options.mainEntityId) } : {}),
		...(about && about.length === 1 ? { about: about[0] } : {}),
		...(about && about.length > 1 ? { about } : {}),
		...(pathname !== '/' ? { breadcrumb: nodeRef(breadcrumbId(site, pathname)) } : {}),
	};
}
