# Short screens with Previous / Next

December 13, 2026

The main app now divides long setup, dashboard, live-stop, settings and reply-list content into pages based on the actual available viewport height. Text is not shrunk to make a long screen fit. Previous and Next move between pages; the page count is visible. During setup, the existing Next button first reaches continuation pages, then validates and advances to the next question. Previous reverses the current question's pages before moving to the preceding question. Save & return remains an explicit way out of editing.

The pager uses CSS column flow rather than copying or rebuilding form controls. Existing field IDs, values and event listeners are retained. Resize, browser font loading, expanded sections and dynamic content remeasure the page count. A focused input is kept on its page. A page is remembered across a setting-triggered rerender. Keyboard tab focus can also bring another page into view.

During a live stop, End stop and Alert contact remain in the fixed footer. A pending speech Cancel control is also repeated there, outside the page flow. A nonrecording status and Core-Only state context remain visible across pages when applicable. A new response, crash question or ambiguous-choice prompt opens its relevant page. The current-guidance shortcut returns to that content. A certified-test advisory opens at the advisory, before its decision buttons. Camera preview movement and recording streams are not restarted by page navigation.

Readability takes precedence at extreme zoom or unusually small viewports. Ordinary scrolling remains available for a widget taller than a full content page; nothing is intentionally clipped or removed. The map and full camera/media views keep their specialized layouts. The local prototype is unchanged.

Validation includes existing legal, audio and state-selection checks, pager boundary/clamping checks, and rendered interaction/layout checks in the deploy preview. CSS fragmentation and native keyboard behavior must still be verified on physical devices, particularly Safari with the keyboard open or large accessibility text.
