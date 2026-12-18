# V550 Android device validation
Status: HOLD for production. CI success is not device validation.
Use an authorized isolated Android test device or emulator with synthetic data only. Do not replace or uninstall the production app. Do not bypass browser or device security warnings. No downloadable candidate is published by this checklist.
## Acceptance checks
- App launches and splash closes.
- Debug-only SMART AI button appears; release builds exclude it.
- All seven division choices open and close without crashing.
- Back navigation returns to the existing screen.
- Rotation, small screens and keyboard do not obscure controls.
- Existing WebView navigation and offline error behavior remain intact.
- No AI requests, business records, external actions or credentials are exposed by the preview.
## Outstanding integration
The native preview is not wired to the web dashboard or task queue. The queue is in memory and role labels are not authenticated identities. Obtain authorized server-side identity and tenant mapping, durable queue and provider security review before integration. Independent review of the previously blocked artifact remains outstanding. Do not publish a production APK/AAB or enable provider access until all release gates and authorized review are complete.
