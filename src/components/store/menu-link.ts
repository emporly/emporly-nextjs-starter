import type { MenuItem } from '@emporly/emporly-js';

export function resolveMenuHref(item: MenuItem): string {
    switch (item.type) {
        case 'home':
            return '/';
        case 'products':
            return '/shop';
        case 'blog':
            return '/blog';
        case 'page':
            return item.handle ? `/pages/${item.handle}` : '/';
        case 'policy':
            return item.handle ? `/policies/${item.handle}` : '/policies';
        case 'collection':
            return item.handle ? `/collections/${item.handle}` : '/shop';
        case 'category':
            return item.handle ? `/categories/${item.handle}` : '/shop';
        case 'url':
            return item.url || '/';
        default:
            return '/';
    }
}
