// SPDX-License-Identifier: MIT
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	buildEmbedAvatarPageUrl,
	createAgentAvatarEmbedSession,
	createWidgetEmbedSession,
} from './index.js';

const originalFetch = globalThis.fetch;

afterEach(() => {
	globalThis.fetch = originalFetch;
});

describe('@bodhi/web-sdk', () => {
	it('buildEmbedAvatarPageUrl adds embed params', () => {
		const u = buildEmbedAvatarPageUrl('https://bodhi.example.com', {
			embedSessionIntentId: 'emb_1',
			embedToken: 'tok',
			agentProfile: 'ua_0123456789abcdef',
			embedMode: 'voice',
			spatialAvatarId: null,
			embedPagePath: '/embed/avatar',
		});
		expect(u.origin).toBe('https://bodhi.example.com');
		expect(u.pathname).toBe('/embed/avatar');
		expect(u.searchParams.get('embedMode')).toBe('voice');
	});

	it('createWidgetEmbedSession posts widgetId to the hosted API', async () => {
		const fetchMock = vi.fn(
			async () =>
				new Response(
					JSON.stringify({
						embedSessionIntentId: 'emb_1',
						embedToken: 'tok',
						expiresAt: '2026-05-01T00:00:00.000Z',
						agentProfile: 'ua_0123456789abcdef',
						widgetId: 'wg_0123456789abcdef',
						embedMode: 'voice',
						spatialAvatarId: null,
						avatarProviderId: null,
						embedPagePath: '/embed/avatar',
					}),
					{ status: 200, headers: { 'Content-Type': 'application/json' } },
				),
		);
		globalThis.fetch = fetchMock as typeof fetch;

		const session = await createWidgetEmbedSession(
			'https://api.example.com/',
			'wg_0123456789abcdef',
		);

		expect(session.widgetId).toBe('wg_0123456789abcdef');
		expect(fetchMock).toHaveBeenCalledWith(
			'https://api.example.com/api/embed/widget-sessions',
			expect.objectContaining({
				method: 'POST',
				body: JSON.stringify({ widgetId: 'wg_0123456789abcdef' }),
			}),
		);
	});

	it('createAgentAvatarEmbedSession surfaces API error text', async () => {
		globalThis.fetch = vi.fn(
			async () =>
				new Response(
					JSON.stringify({ error: 'avatar_not_enabled', message: 'Enable avatar first.' }),
					{
						status: 400,
						headers: { 'Content-Type': 'application/json' },
					},
				),
		) as typeof fetch;

		await expect(
			createAgentAvatarEmbedSession('https://api.example.com', 'ua_0123456789abcdef'),
		).rejects.toThrow('Enable avatar first.');
	});
});
