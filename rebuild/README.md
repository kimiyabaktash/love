# عشق بی‌نهایت

Serve this folder alone with `python -m http.server 8080 --bind 127.0.0.1 --directory rebuild` from the repository root. Open http://127.0.0.1:8080/ on a separate origin from the original app.

- Keep the shell responsible only for navigation and view lifecycle.
- Put each tab in tabs/<name>/ with its own view, scoped CSS and logic. Load only the selected tab. Release listeners and timers when leaving.
- Share components only after a second use. Never import another tab's private code.
- Inject data access per feature. Start with memory-only fixtures. Keep storage, sync and backup out of views. No reads or writes to legacy data.
- Before merging each tab, compare with the original on mobile and desktop. Check RTL, keyboard navigation, empty and error states, and repeated visits.
