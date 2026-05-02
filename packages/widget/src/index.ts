// SPDX-License-Identifier: MIT

import type { BrowserEmbedAvatarSessionResponse, EmbedWidgetMode } from '@bodhi_lab/bodhi-sdk-core';
import {
	type BodhiRequestOptions,
	buildEmbedAvatarPageUrl,
	createAgentAvatarEmbedSession,
	createWidgetEmbedSession,
} from '@bodhi_lab/bodhi-web-sdk';
import {
	type CSSProperties,
	Fragment,
	type ReactNode,
	createElement,
	useEffect,
	useState,
} from 'react';

export type {
	BrowserEmbedAvatarSessionResponse,
	EmbedWidgetMode,
	WidgetEmbedSessionResponse,
} from '@bodhi_lab/bodhi-sdk-core';
export {
	buildEmbedAvatarPageUrl,
	createAgentAvatarEmbedSession,
	createWidgetEmbedSession,
} from '@bodhi_lab/bodhi-web-sdk';

type CommonFrameProps = {
	apiBaseUrl: string;
	webBaseUrl?: string;
	title?: string;
	className?: string;
	style?: CSSProperties;
	allow?: string;
	loadingFallback?: ReactNode;
	errorFallback?: ReactNode | ((error: Error) => ReactNode);
	requestInit?: BodhiRequestOptions;
	onError?: (error: Error) => void;
	onFrameUrl?: (url: string) => void;
};

export type BodhiWidgetFrameProps = CommonFrameProps & {
	widgetId: string;
};

export type BodhiAgentFrameProps = CommonFrameProps & {
	agentProfile: string;
	authToken?: string;
	embedMode?: EmbedWidgetMode;
};

function withBearerToken(
	requestInit: BodhiRequestOptions | undefined,
	authToken: string | undefined,
): BodhiRequestOptions | undefined {
	if (!authToken?.trim()) {
		return requestInit;
	}
	const headers = new Headers(requestInit?.headers);
	headers.set('Authorization', `Bearer ${authToken.trim()}`);
	return { ...requestInit, headers };
}

function defaultAllowValue(allow: string | undefined): string {
	return allow?.trim() || 'microphone; camera; autoplay';
}

function renderErrorFallback(fallback: CommonFrameProps['errorFallback'], error: Error): ReactNode {
	if (typeof fallback === 'function') {
		return fallback(error);
	}
	return fallback ?? `Failed to load Bodhi embed: ${error.message}`;
}

function EmbeddingFrame({
	frameUrl,
	title,
	className,
	style,
	allow,
}: Required<Pick<CommonFrameProps, 'title'>> &
	Pick<CommonFrameProps, 'className' | 'style' | 'allow'> & { frameUrl: string }) {
	return createElement('iframe', {
		src: frameUrl,
		title,
		className,
		style: {
			width: '100%',
			minHeight: 640,
			border: 0,
			...style,
		},
		allow: defaultAllowValue(allow),
	});
}

export function BodhiWidgetFrame({
	apiBaseUrl,
	webBaseUrl,
	widgetId,
	title = 'Bodhi widget',
	className,
	style,
	allow,
	loadingFallback = 'Loading Bodhi widget...',
	errorFallback,
	requestInit,
	onError,
	onFrameUrl,
}: BodhiWidgetFrameProps) {
	const [frameUrl, setFrameUrl] = useState<string | null>(null);
	const [error, setError] = useState<Error | null>(null);

	useEffect(() => {
		let cancelled = false;
		setFrameUrl(null);
		setError(null);
		void createWidgetEmbedSession(apiBaseUrl, widgetId, requestInit)
			.then((session) => buildEmbedAvatarPageUrl(webBaseUrl ?? apiBaseUrl, session).toString())
			.then((nextFrameUrl) => {
				if (cancelled) return;
				setFrameUrl(nextFrameUrl);
				onFrameUrl?.(nextFrameUrl);
			})
			.catch((caught: unknown) => {
				if (cancelled) return;
				const resolved = caught instanceof Error ? caught : new Error(String(caught));
				setError(resolved);
				onError?.(resolved);
			});
		return () => {
			cancelled = true;
		};
	}, [apiBaseUrl, webBaseUrl, widgetId, requestInit, onError, onFrameUrl]);

	if (error) {
		return createElement(Fragment, null, renderErrorFallback(errorFallback, error));
	}
	if (!frameUrl) {
		return createElement(Fragment, null, loadingFallback);
	}
	return createElement(EmbeddingFrame, {
		frameUrl,
		title,
		className,
		style,
		allow,
	});
}

export function BodhiAgentFrame({
	apiBaseUrl,
	webBaseUrl,
	agentProfile,
	authToken,
	embedMode = 'voice_avatar',
	title = 'Bodhi agent',
	className,
	style,
	allow,
	loadingFallback = 'Loading Bodhi agent...',
	errorFallback,
	requestInit,
	onError,
	onFrameUrl,
}: BodhiAgentFrameProps) {
	const [frameUrl, setFrameUrl] = useState<string | null>(null);
	const [error, setError] = useState<Error | null>(null);

	useEffect(() => {
		let cancelled = false;
		setFrameUrl(null);
		setError(null);
		void createAgentAvatarEmbedSession(
			apiBaseUrl,
			agentProfile,
			withBearerToken(requestInit, authToken),
		)
			.then((session) => {
				const withMode: BrowserEmbedAvatarSessionResponse & { embedMode: EmbedWidgetMode } = {
					...session,
					embedMode,
				};
				return buildEmbedAvatarPageUrl(webBaseUrl ?? apiBaseUrl, withMode).toString();
			})
			.then((nextFrameUrl) => {
				if (cancelled) return;
				setFrameUrl(nextFrameUrl);
				onFrameUrl?.(nextFrameUrl);
			})
			.catch((caught: unknown) => {
				if (cancelled) return;
				const resolved = caught instanceof Error ? caught : new Error(String(caught));
				setError(resolved);
				onError?.(resolved);
			});
		return () => {
			cancelled = true;
		};
	}, [
		apiBaseUrl,
		webBaseUrl,
		agentProfile,
		authToken,
		embedMode,
		requestInit,
		onError,
		onFrameUrl,
	]);

	if (error) {
		return createElement(Fragment, null, renderErrorFallback(errorFallback, error));
	}
	if (!frameUrl) {
		return createElement(Fragment, null, loadingFallback);
	}
	return createElement(EmbeddingFrame, {
		frameUrl,
		title,
		className,
		style,
		allow,
	});
}
