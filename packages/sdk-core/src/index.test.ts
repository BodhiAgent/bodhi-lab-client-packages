// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import type {
	BaseEmbedSessionResponse,
	BodhiApiError,
	CreateAgentAvatarEmbedSessionRequest,
	CreateWidgetEmbedSessionRequest,
} from './index.js';
import { isEmbedWidgetId, isUserAgentProfileId } from './index.js';

describe('@bodhi/sdk-core', () => {
	it('isUserAgentProfileId accepts ua_ + 16 hex', () => {
		expect(isUserAgentProfileId('ua_0123456789abcdef')).toBe(true);
		expect(isUserAgentProfileId('standard')).toBe(false);
	});

	it('isEmbedWidgetId accepts wg_ + 16 hex', () => {
		expect(isEmbedWidgetId('wg_0123456789abcdef')).toBe(true);
		expect(isEmbedWidgetId('wg_SHORT')).toBe(false);
	});

	it('exports request and response shapes for thin clients', () => {
		const widgetReq: CreateWidgetEmbedSessionRequest = { widgetId: 'wg_0123456789abcdef' };
		const agentReq: CreateAgentAvatarEmbedSessionRequest = {
			agentProfile: 'ua_0123456789abcdef',
		};
		const session: BaseEmbedSessionResponse = {
			embedSessionIntentId: 'emb_1',
			embedToken: 'tok',
			expiresAt: '2026-05-01T00:00:00.000Z',
			agentProfile: agentReq.agentProfile,
			spatialAvatarId: 'avatar_123',
			avatarProviderId: 'spatialreal',
			embedPagePath: '/embed/avatar',
		};
		const err: BodhiApiError = { error: 'bad_request', message: 'oops' };
		expect(widgetReq.widgetId).toContain('wg_');
		expect(session.agentProfile).toBe(agentReq.agentProfile);
		expect(err.error).toBe('bad_request');
	});
});
