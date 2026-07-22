# Design QA

## Visual target

- User-provided Vedøy Assist robot and marketing images from 22 July 2026.
- Direction used: bold black and sage typography, friendly green robot, bright open space, rounded white surfaces, calm safety language and clear green calls to action.
- The poster references were translated into a responsive product interface rather than embedded as static posters.

## Desktop verification

- Checked at 1440 × 900 in the rendered production app.
- Hero, robot, chat and CTA form a clear first-screen hierarchy.
- Robot is a transparent project asset with no visible rectangular background.
- Chat history reset, language switch, quick-topic selection and input focus were verified.
- Quick-topic selection correctly populated the chat input with `Wi-Fi virker ikke`.
- No browser console errors.

## Mobile verification

- Checked at 390 × 844 and as a full-page capture.
- Hero, robot, trust points and chat stack vertically without horizontal overflow.
- Touch controls stay at least 44px high in the core chat flow.
- Composer remains usable with image, microphone, text and send actions.
- Reduced-motion preferences are respected.
- No browser console errors.

## Automated verification

- Next.js production build passed TypeScript and route generation.
- Chat validation and rate-limit tests: 4 passed, 0 failed.

## Remaining launch input

- Live AI responses still require a valid `OPENAI_API_KEY` in the server environment.

final result: passed
