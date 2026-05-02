// SPDX-License-Identifier: MIT

import type {
	BaseEmbedSessionResponse,
	BodhiApiError,
	BrowserEmbedAvatarSessionResponse,
	WidgetEmbedSessionResponse,
} from '@bodhi_lab/bodhi-sdk-core';

export type {
	BaseEmbedSessionResponse,
	BodhiApiError,
	BrowserEmbedAvatarSessionResponse,
	CreateAgentAvatarEmbedSessionRequest,
	CreateWidgetEmbedSessionRequest,
	EmbedWidgetMode,
	WidgetEmbedSessionResponse,
} from '@bodhi_lab/bodhi-sdk-core';

export type BodhiRequestOptions = Omit<RequestInit, 'body' | 'method'> & {
	fetch?: typeof fetch;
};

function stripTrailingSlash(base: string): string {
	return base.replace(/\/+$/, '');
}

function asErrorMessage(prefix: string, status: number, err: BodhiApiError | null): string {
	if (err?.message?.trim()) {
		return `${prefix} failed: HTTP ${status} (${err.message.trim()})`;
	}
	if (err?.error?.trim()) {
		return `${prefix} failed: HTTP ${status} (${err.error.trim()})`;
	}
	return `${prefix} failed: HTTP ${status}`;
}

async function readJsonError(res: Response): Promise<BodhiApiError | null> {
	const text = await res.text();
	if (!text.trim()) {
		return null;
	}
	try {
		return JSON.parse(text) as BodhiApiError;
	} catch {
		return { error: 'unknown_error', message: text.trim() };
	}
}

async function postJson<TResponse>(
	url: string,
	body: unknown,
	options: BodhiRequestOptions | undefined,
	action: string,
): Promise<TResponse> {
	const fetchImpl = options?.fetch ?? fetch;
	const headers = new Headers(options?.headers);
	headers.set('Accept', 'application/json');
	headers.set('Content-Type', 'application/json');
	const res = await fetchImpl(url, {
		...options,
		method: 'POST',
		headers,
		body: JSON.stringify(body),
	});
	if (!res.ok) {
		throw new Error(asErrorMessage(action, res.status, await readJsonError(res)));
	}
	return (await res.json()) as TResponse;
}

/** Mint a short-lived embed session for a published widget (`wg_*`). */
export async function createWidgetEmbedSession(
	apiBaseUrl: string,
	widgetId: string,
	options?: BodhiRequestOptions,
): Promise<WidgetEmbedSessionResponse> {
	return postJson<WidgetEmbedSessionResponse>(
		`${stripTrailingSlash(apiBaseUrl)}/api/embed/widget-sessions`,
		{ widgetId },
		options,
		'createWidgetEmbedSession',
	);
}

/** Mint a short-lived embed session for a saved agent (`ua_*`). */
export async function createAgentAvatarEmbedSession(
	apiBaseUrl: string,
	agentProfile: string,
	options?: BodhiRequestOptions,
): Promise<BrowserEmbedAvatarSessionResponse> {
	return postJson<BrowserEmbedAvatarSessionResponse>(
		`${stripTrailingSlash(apiBaseUrl)}/api/embed/avatar-sessions`,
		{ agentProfile },
		options,
		'createAgentAvatarEmbedSession',
	);
}

/** Build hosted `/embed/avatar` URL with intent query params. */
export function buildEmbedAvatarPageUrl(
	bodhiOrigin: string,
	session: Pick<
		BaseEmbedSessionResponse,
		'embedSessionIntentId' | 'embedToken' | 'agentProfile' | 'spatialAvatarId' | 'embedPagePath'
	> & { embedMode?: 'voice' | 'voice_avatar' },
): URL {
	const base = stripTrailingSlash(bodhiOrigin);
	const path = session.embedPagePath?.startsWith('/') ? session.embedPagePath : '/embed/avatar';
	const u = new URL(path, `${base}/`);
	u.searchParams.set('embedSessionIntentId', session.embedSessionIntentId);
	u.searchParams.set('embedToken', session.embedToken);
	u.searchParams.set('agentProfile', session.agentProfile);
	u.searchParams.set('embedMode', session.embedMode ?? 'voice_avatar');
	if (session.spatialAvatarId) {
		u.searchParams.set('spatialAvatarId', session.spatialAvatarId);
	}
	return u;
}
