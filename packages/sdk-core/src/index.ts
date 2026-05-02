// SPDX-License-Identifier: MIT

/** Saved Agent Studio agent id (`ua_` + 16 hex). */
export function isUserAgentProfileId(id: string): boolean {
	const t = id.trim();
	return t.startsWith('ua_') && /^ua_[a-f0-9]{16}$/.test(t);
}

/** Published embed widget id (`wg_` + 16 hex). */
export function isEmbedWidgetId(id: string): boolean {
	const t = id.trim();
	return t.startsWith('wg_') && /^wg_[a-f0-9]{16}$/.test(t);
}

export type EmbedWidgetMode = 'voice' | 'voice_avatar';

export type BodhiApiError = {
	error: string;
	message?: string;
};

export type CreateWidgetEmbedSessionRequest = {
	widgetId: string;
};

export type CreateAgentAvatarEmbedSessionRequest = {
	agentProfile: string;
};

export type BaseEmbedSessionResponse = {
	embedSessionIntentId: string;
	embedToken: string;
	expiresAt: string;
	agentProfile: string;
	spatialAvatarId: string | null;
	avatarProviderId: string | null;
	embedPagePath: string;
};

/** Response from `POST /api/embed/widget-sessions`. */
export type WidgetEmbedSessionResponse = BaseEmbedSessionResponse & {
	widgetId: string;
	embedMode: EmbedWidgetMode;
};

/** Authenticated programmatic embed intent (`POST /api/embed/avatar-sessions`). */
export type BrowserEmbedAvatarSessionResponse = BaseEmbedSessionResponse;
