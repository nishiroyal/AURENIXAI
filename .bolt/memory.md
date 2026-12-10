# Project memory

## Product intent & audience

- AURENIX: existing lost-and-found web platform; current effort is a feature enhancement release (interactive dashboard, Google Maps integration, AI smart matching, smart reporting, live notifications, recovery tracking, secure communication, premium micro-interactions).
- Audience: users reporting and recovering lost items; platform emphasizes trust, speed, and premium feel.
- App is now auth-gated: users must sign in (email/password, account creation, or Google OAuth) before entering the workspace.

## Brand personality & voice

- Premium, sleek, modern — reinforced by black + metallic-gold theme.
- Branding matters to the user (custom logo asset `aurenix.jpeg` supplied and used app-wide).

## Visual design & UX direction

- Theme: black with metallic-gold accents; must be preserved across all enhancements, including new screens (sign-in follows this premium styling).
- Aesthetic direction: polished, high-end micro-interactions, non-cookie-cutter layouts.
- Logo: `aurenix.jpeg` used as shared branding asset across the app.
- Auth UX pattern: loading states and inline error handling on auth actions; profile menu includes sign-out.

## Decisions, constraints & rationale

- Stack: Vite + React (JSX, Tailwind, lucide-react); avoid extra UI/icon packages unless necessary (per `.bolt/prompt` global rules).
- Authentication implemented via Supabase (email/password, signup, Google OAuth, sign-out); secrets not exposed client-side.
- Google sign-in requires the Google provider to be enabled in the project's Supabase auth settings (user-side step).
- Changes are additive; new features must not break or restyle the established theme.
- Workflow: lint + TypeScript check + production build validation before completing changes (applied to logo swap and auth flow).

## Open questions & assumptions

- Assumption: `aurenix.jpeg` is acceptable for all logo contexts (raster only; may limit sharpness at large sizes).
- Assumption: Google Maps integration implies an API key will be available (not yet confirmed).
- Unconfirmed: exact scope/priority ordering of planned enhancement features.
- Unconfirmed: whether Google provider has been enabled in Supabase auth settings; row-level/security policies for any new data tables not yet discussed.