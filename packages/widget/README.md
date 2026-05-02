# @bodhi_lab/bodhi-widget

Small React components for embedding hosted Bodhi agents and widgets.

## Scope

This package does **not** ship agent runtime logic.

It only:

- calls your existing Bodhi API
- creates a short-lived embed session
- renders the hosted `/embed/avatar` iframe

## Components

- `BodhiWidgetFrame` for published `wg_*` widgets
- `BodhiAgentFrame` for saved `ua_*` agents

## Example: published widget

```tsx
import { BodhiWidgetFrame } from '@bodhi_lab/bodhi-widget';

export function Demo() {
  return (
    <BodhiWidgetFrame
      apiBaseUrl="https://YOUR_BODHI_API_ORIGIN"
      webBaseUrl="https://YOUR_BODHI_WEB_ORIGIN"
      widgetId="wg_0123456789abcdef"
      style={{ minHeight: 720 }}
    />
  );
}
```

## Example: saved agent

```tsx
import { BodhiAgentFrame } from '@bodhi_lab/bodhi-widget';

export function Demo() {
  return (
    <BodhiAgentFrame
      apiBaseUrl="https://YOUR_BODHI_API_ORIGIN"
      webBaseUrl="https://YOUR_BODHI_WEB_ORIGIN"
      agentProfile="ua_0123456789abcdef"
      authToken="YOUR_AUTH_TOKEN"
    />
  );
}
```

## Zero-build script install

For plain script-tag installs, keep using the hosted `bodhi-widget.js` from your Bodhi web app.
