import 'server-only';
import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse, type NextRequest } from 'next/server';
import { CART_COOKIE_NAME, SESSION_COOKIE_NAME } from './cookies';
import {
    applyEmporlyCookies,
    createRouteEmporly,
    type ServerEmporly,
} from './emporly-server';
import { refreshSessionCookie } from './session-refresh';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export class RouteInputError extends Error {
    constructor(
        public status: number,
        public code: string,
        message: string,
    ) {
        super(message);
    }
}

function errorJson(
    status: number,
    code: string,
    message: string,
    errors: Record<string, string[]> = {},
): NextResponse {
    return NextResponse.json({ code, message, errors }, { status });
}

/** Refuses a state changing request that a page on another site made the browser send. */
export function refuseCrossSite(
    request: NextRequest,
    siteUrl: string,
): NextResponse | null {
    if (request.headers.get('sec-fetch-site') === 'same-origin') {
        return null;
    }

    const origin = request.headers.get('origin');

    if (origin !== null && origin === new URL(siteUrl).origin) {
        return null;
    }

    return errorJson(
        403,
        'cross_site_request',
        'This request must come from this website.',
    );
}

/** Reads a JSON object body; a form post from another site cannot send application/json without a preflight. */
export async function readJsonBody<T extends object>(
    request: NextRequest,
): Promise<Partial<T>> {
    const contentType = request.headers.get('content-type') ?? '';

    if (
        contentType.split(';')[0]?.trim().toLowerCase() !== 'application/json'
    ) {
        throw new RouteInputError(
            415,
            'unsupported_media_type',
            'Send the request body as application/json.',
        );
    }

    const body: unknown = await request.json().catch(() => undefined);

    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        throw new RouteInputError(
            400,
            'invalid_json',
            'The request body must be a JSON object.',
        );
    }

    return body as Partial<T>;
}

/** Reads a multipart body (file uploads); the cross site check in emporlyRoute is what protects it. */
export async function readFormBody(request: NextRequest): Promise<FormData> {
    const contentType = request.headers.get('content-type') ?? '';

    if (
        contentType.split(';')[0]?.trim().toLowerCase() !==
        'multipart/form-data'
    ) {
        throw new RouteInputError(
            415,
            'unsupported_media_type',
            'Send the request body as multipart/form-data.',
        );
    }

    return request.formData().catch(() => {
        throw new RouteInputError(
            400,
            'invalid_form',
            'The request body could not be read.',
        );
    });
}

async function errorResponse(
    ctx: ServerEmporly,
    error: unknown,
    fallbackMessage: string,
): Promise<NextResponse> {
    if (error instanceof RouteInputError) {
        return errorJson(error.status, error.code, error.message);
    }

    if (error instanceof EmporlyError) {
        if (error.status === 401 && error.code === 'customer_unauthenticated') {
            await ctx.cookieStore.storage.remove(SESSION_COOKIE_NAME);
        }

        if (error.code === 'cart_not_found') {
            await ctx.cookieStore.storage.remove(CART_COOKIE_NAME);
        }

        return errorJson(error.status, error.code, error.message, error.errors);
    }

    return errorJson(500, 'server_error', fallbackMessage);
}

/** Refuses cross site writes, maps API errors to JSON and writes every cookie change onto the response. */
export function emporlyRoute<Params = Record<string, string>>(
    fallbackMessage: string,
    handle: (
        ctx: ServerEmporly,
        request: NextRequest,
        params: Params,
    ) => Promise<NextResponse>,
) {
    return async (
        request: NextRequest,
        context: { params: Promise<Params> },
    ): Promise<NextResponse> => {
        let ctx: ServerEmporly;

        try {
            ctx = createRouteEmporly(request);
        } catch (error) {
            return errorJson(
                500,
                'not_configured',
                error instanceof Error ? error.message : fallbackMessage,
            );
        }

        if (!SAFE_METHODS.has(request.method)) {
            const refused = refuseCrossSite(request, ctx.env.siteUrl);

            if (refused) {
                return refused;
            }
        }

        try {
            const response = await handle(ctx, request, await context.params);

            return applyEmporlyCookies(response, ctx);
        } catch (error) {
            return applyEmporlyCookies(
                await errorResponse(ctx, error, fallbackMessage),
                ctx,
            );
        }
    };
}

/** For a long response that starts with the current token: refresh it first and keep the result in ctx. */
export async function refreshSessionBeforeStreaming(
    ctx: ServerEmporly,
): Promise<void> {
    const storage = ctx.cookieStore.storage;
    const outcome = await refreshSessionCookie(
        await storage.get(SESSION_COOKIE_NAME),
        { shopperIp: ctx.shopperIp },
    );

    if (outcome.kind === 'refreshed') {
        await storage.set(SESSION_COOKIE_NAME, outcome.value);
    } else if (outcome.kind === 'signed_out') {
        await storage.remove(SESSION_COOKIE_NAME);
    }
}
