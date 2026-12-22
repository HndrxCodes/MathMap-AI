# Desktop layout (patch 0042)

File: `public/app25.js` (loaded last). Active when `(min-width:960px) and (min-height:520px)`.
It adds `dsk` to `<html>`; every desktop rule is scoped under `:root.dsk`. Extra elements (rail, question
list, chat list, lesson contents, skip link) live outside `#app` and are `display:none` elsewhere.
Phone layout, colours, fonts, motion and features are unchanged.

| Screen | Desktop layout |
|---|---|
| All main pages | Left rail: Home, History, Study plan, Profile (icons + labels below 1200px) |
| Home | Goals as one list, three steps drawn as a path on the right |
| Topic picker, SAT/SNBT setup | Title, search and action buttons on the left, choices on the right |
| Test | Question and options side by side, no rail. The question number opens and closes a list on the left (closed by default, Esc closes it) |
| Result | Summary stays on the left, path in two columns, mistake patterns open |
| History | One row per session, like a table |
| Navigator | Chat list always visible |
| Reading | Page list on the left replaces the progress segments. Interactive tools and examples are wider than the text |
| Tutor, short lesson | Side panel, the question stays visible |

## Rules to keep
- Never add desktop styles outside `:root.dsk`.
- New extra elements must call existing functions or click existing buttons. No desktop-only features.
- One primary action per screen. No new card grids just to fill space.
- Reading text stays near 70 characters per line.
- No single-key shortcuts (WCAG 2.1.4) unless they can be turned off.

## References
- NN/g, content dispersion: https://www.nngroup.com/articles/content-dispersion/
- NN/g, vertical navigation: https://www.nngroup.com/articles/vertical-nav/
- Android canonical layouts (list-detail, supporting pane): https://developer.android.com/develop/ui/views/layout/canonical-layouts
- Baymard, line length: https://baymard.com/blog/line-length-readability
- Impeccable anti-patterns: https://www.mintlify.com/pbakaus/impeccable/concepts/anti-patterns
- 60 signs of AI slop: https://supercharge.design/blog/60-signs-of-ai-slop-in-ui-design
- WCAG 2.1.4: https://www.w3.org/WAI/WCAG21/Understanding/character-key-shortcuts
- Bluebook test tools: https://bluebook.collegeboard.org/students/tools
