# DOCS.md: Documentation Standard (`electricity-bill-app`)

How to write and maintain `docs/` and `README.md` in this repository.

## 1. When to update docs

In the same change whenever you:

- add, rename or remove a screen
- add a step to `src/data/schema.ts`
- change the tariff or the forecast
- change permissions, the build script, signing or the version of Expo

## 2. Where things go

- One file per topic: `docs/<kebab-case-name>.md`.
- One file per decision: `docs/adr/<number>-<name>.md`. A decision that changes gets a new file; the old one is marked as replaced.
- Running it, the folder tree and the docs index: [README.md](./README.md).
- Look and feel stay in `DESIGN.md`. Rules for changing the code stay in `AGENTS.md`. Docs explain how things work; they do not repeat either.

## 3. Structure of a topic

One or two sentences, then the sections that apply: Overview, Data, Workflows & Edge Cases, Current Scope & Limitations, Source Files Reference.

## 4. Mandatory rules

1. **Ground truth only.** Check every screen, table and limit in the code before writing it down. Say what is missing under Current Scope & Limitations.
2. **Relative links inside this repository**, never `file://`. Put `<...>` around a path with brackets: `[Home](<../src/app/(tabs)/index.tsx>)`.
3. **Keep the index in step.** A new file gets a line in the docs table in [README.md](./README.md).
4. **Short and scannable.** Tables and lists before paragraphs.
5. **Nothing private.** No real readings or signing keys.
