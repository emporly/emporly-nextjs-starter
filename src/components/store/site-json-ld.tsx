import type { StoreOrganization } from '@emporly/emporly-js';
import { absoluteUrl, siteUrl } from '@/lib/site-url';
import { JsonLd } from './json-ld';

export function SiteJsonLd({
    organization,
}: {
    organization: StoreOrganization;
}) {
    const url = absoluteUrl('/');
    const organizationId = `${url}#organization`;

    return (
        <JsonLd
            data={[
                {
                    '@context': 'https://schema.org',
                    '@type': 'OnlineStore',
                    '@id': organizationId,
                    name: organization.name,
                    url,
                    logo: organization.logo ?? undefined,
                    description: organization.description ?? undefined,
                    email: organization.email ?? undefined,
                    telephone: organization.telephone ?? undefined,
                },
                {
                    '@context': 'https://schema.org',
                    '@type': 'WebSite',
                    name: organization.name,
                    url,
                    publisher: { '@id': organizationId },
                    potentialAction: {
                        '@type': 'SearchAction',
                        target: {
                            '@type': 'EntryPoint',
                            urlTemplate: `${siteUrl()}/shop?search={search_term_string}`,
                        },
                        'query-input': 'required name=search_term_string',
                    },
                },
            ]}
        />
    );
}
