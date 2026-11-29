// "<" is escaped so a value holding "</script>" can never close the tag early.
export function jsonLdText(data: unknown): string {
    return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function JsonLd({ data }: { data: unknown }) {
    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: jsonLdText(data) }}
        />
    );
}
