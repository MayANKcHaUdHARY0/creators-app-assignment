# Creators.app — Login & Bookings flows

Front-end build of the **login/onboarding** and **bookings** flows from the assignment's Figma file, made to match the design as closely as possible (spacing, type, colours and icons were taken from the Figma file's own values).

All data is mocked on the client and kept in `sessionStorage`, so a refresh keeps your place and nothing leaves the browser.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
```

Stack: Vite, React 19, TypeScript, React Router, plain CSS, [Phosphor icons](https://phosphoricons.com) (the icon set used in the design), Geist / Inter / Manrope fonts.

## Demo credentials

| What | Value |
| --- | --- |
| Existing account email | `aanya@example.com` |
| Password | `Creator@123` |
| Phone OTP code | `482916` |
| Username that is already taken | `aanya` |

Any other email goes through the **sign-up** path (create password → profile → website).

A small purple **Demo** tab on the left edge opens reviewer controls: the credentials, shortcuts to each screen, the "next call" state (in 2h 15m / starting in 10 min / live now) and a reset button. It is not part of the design.

## What's covered

**Login & onboarding**

- Landing page → Sign in (email or phone).
- Existing email → enter password (wrong-password error, show/hide, forgot password → reset link sent).
- New email → create password with strength rule.
- Phone → 6-digit OTP with paste, auto-advance, error state and resend timer.
- Profile: photo upload with crop & zoom, file type/size errors, required-photo error, username taken + suggestions.
- Website preview: pick accent colour and font, live mini-site preview, then continue to Bookings or skip to the dashboard.

**Bookings**

- First-time intro (hero + "Get started" steps) until availability is saved once.
- Availability: weekly hours with inline add/edit (time list greys out times already used, validation for overlaps), remove a block, turn days on/off, copy a day's hours to other days, timezone, booking rules with "Reset to recommended", unavailable days calendar (range select, already-off days, warning for booked calls on those days), save → "Saving…" → toast, unsaved-changes dialog when leaving or switching to Pricing, floating booking-link pill.
- Calls dashboard: stats, requests that need a response, request details side panel, accept / decline (with reason, message and refund note) and a toast with **Undo**, upcoming calls with "⋯" menu, next-call card, AI-agent banner.
- Time-based states from the design: call starting soon (Join), call live, and the top-right call notification that shows on any page.
- Sidebar navigation, account menu with sign-out, and a responsive layout down to mobile (sidebar becomes a drawer).

## Project layout

```
src/
  auth/        landing, sign-in, password, OTP, profile + crop, website
  bookings/    app shell, sidebar, intro, calls, availability, shared UI, mock data
  store.tsx    app state (auth/profile/demo state)
  DemoPanel.tsx
```
