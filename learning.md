# Project Learnings

- Keep language switching on descriptive copy and gallery labels. Leave language controls and action buttons in their original wording.
- The translation walker must retain each text node's original English value so repeated language changes do not translate already translated text.
- Keep every descriptive paragraph and plan inclusion mapped for Setswana, isiXhosa, and isiZulu. Dynamic benefit text must use the active language immediately after a casket change.
- Descriptions also appear in plan metadata, member boxes, service captions, and comparison-table cells; include those in translation coverage while leaving buttons, links, and image alt text alone.
- Casket selector buttons use `data-price` for their own option amount. The visible amount below them uses `data-price-display`; keep these selectors distinct.
- Do not query a plan card for a generic `[data-price]` selector: it matches the option buttons before the displayed premium and can leave the monthly amount unchanged.
- When a casket option changes, update its displayed amount, casket image, and associated descriptive benefits together. Preserve English source text on dynamic nodes so later language changes still work.
- Apply shared image grading centrally so gallery, hero, plan, and lightbox photos receive the same treatment.
- Keep the grade in one CSS custom property and apply it to every `<img>`; this makes future tone adjustments consistent across all image placements.
- Gallery lightbox captions are titles, while image alt text remains separate. Translate visible title and category strings without replacing the accessible alt descriptions; verify people are identified accurately in the captions.
- Keep casket images responsive within plan cards.
- For every future repository change, update both `changelog.md` and `learning.md`.
- After a UI change, refresh the local page before checking it; the browser can keep an older script or stylesheet loaded even though the files on disk have changed.
- Audit fragmented HTML text too: a sentence split across `<strong>` tags may need translations for each individual text node, not just the full sentence.
- Confirm language coverage after a full page refresh; the initial browser view can retain stale script state. Check both the visible amount below each selector and its image/benefit changes.
- Translation keys must match the actual text-node boundaries in comparison cells; avoid splitting a translatable description with inline markup unless each fragment has its own translation.
- Include descriptive footer copy in the translation walk while keeping regulatory identifiers and navigation labels untouched.
