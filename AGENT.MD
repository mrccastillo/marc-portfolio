# Portfolio instructions

Read [DESIGN.MD](DESIGN.MD) and inspect the current page before changing the UI. Use the current brief to guide the change. Keep unrelated edits intact.

## Design

- Give each section a job a visitor can recognize. The first screen should make Marc’s name, role, and next useful action easy to find.
- Establish hierarchy with type size, weight, alignment, and spacing. Let text inherit Roboto Flex from `src/index.css` and use `--font-sans` when a component needs an explicit family.
- Choose layouts from the content. Use a project list when visitors need to scan titles and a detail view when there is a case study to read. Use cards, badges, and decorative effects only when they serve a specific purpose.
- Use screenshots or other relevant assets to show the work. Give each animation a purpose, keep essential text readable without interaction, and respect reduced-motion preferences.
- Keep links and controls recognizable, keyboard-accessible, and visibly focused. Check layout, text contrast, and tap targets on narrow screens.

## Copy and project content

- Write in Marc’s voice using short, concrete sentences. Describe what he built, what he contributed, and who it helped when the source material supports those details.
- Use factual project names, roles, dates, and outcomes from the current portfolio or material Marc supplies. Leave out exact metrics, testimonials, or achievements when there is no source.
- Give every label a job. Use specific actions such as “View project” or “See source code” for real destinations. Cut repeated headings, boilerplate introductions, and claims such as “crafting seamless digital experiences.”

## Implementation

- Use the smallest change that works through the app’s normal entry point. Prefer semantic HTML, CSS, and existing React components. Add a dependency or abstraction when it solves a concrete problem in the requested change.
- Keep shared typography and other site-wide styles in `src/index.css`. Keep component styles and behavior with the component. Retain license notices for third-party code and assets.
- Keep links, buttons, and forms functional. If a feature needs content or a destination that is unavailable, omit the control until it can do something useful.

## Before handing back

- Run `npm run build` and `npm run lint` after changing the app.
- For UI changes, inspect a narrow mobile view and a desktop view in the browser. Check for clipping or overflow and exercise the changed interactions with the keyboard and pointer as applicable.
- Review the diff for unrelated edits, dead code, placeholder copy, and duplicate styles. Report what changed, which checks ran, and any relevant gaps.
