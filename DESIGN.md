# DESIGN.md: electricity-bill-app

How the app looks, reads and behaves. It follows the design system of `masanta-app`, with its own colors.

## 1. Principles

1. **The next bill comes first.** Home opens with what it will likely cost, then shows where that comes from.
2. **A guess looks like a guess.** It says "likely", comes with a range, has its own color in the chart, and what it is based on stands below it.
3. **One thumb.** Main actions sit in the lower half. Nothing needs a hover, a long press or a hidden swipe.
4. **Plain words.** Written for someone who only knows their paper bill.

## 2. Logo and colors

The logo is a bolt in steel blue on amber, drawn in `assets/icon.svg`.

The colors are in `src/palette.ts` as `oklch`, exactly as given. **Main:** brick ember, amber flame, steel blue. **Supporting:** slate grey for quiet text and field edges, lime cream for good news. Muted teal and banana cream are there but not used now. `src/theme.ts` gives each color a purpose; screens use only `useColors()`.

| Name | Light | Dark | Use |
|---|---|---|---|
| `background` | steel blue 50 | steel blue 950 | Behind cards, inside fields |
| `card` | white | steel blue 900 | Cards, bottom bar |
| `foreground` | steel blue 950 | steel blue 50 | Text and amounts |
| `mutedText` | slate grey 600 | slate grey 300 | Labels and explanations |
| `border`, `input` | steel blue 100, slate grey 300 | steel blue 800, slate grey 600 | Lines, edges of fields |
| `primary` | amber flame 500 | amber flame 400 | Main button, +, the guess |
| `primaryPressed`, `primaryEdge` | amber flame 600, 700 | amber flame 600, 400 | Pressed, and the outline of the guess in the chart |
| `onPrimary` | steel blue 950 | steel blue 950 | Text on amber. Never white |
| `accent` | steel blue 600 | steel blue 500 | What was really used, icons, a field in use |
| `accentText`, `accentSoft` | steel blue 700, 100 | steel blue 200, 800 | Chosen items, second buttons |
| `good` | lime cream 700 | lime cream 300 | Using less |
| `warning` | amber flame 800 | amber flame 300 | Using more |
| `destructive`, `destructiveSoft` | brick ember 600, 50 | brick ember 300, 900 | Errors, delete. Nothing else |

- Color never carries a meaning alone: a word or an icon says it too.
- Amber never colors text on a light card: use `warning`.
- Text has a contrast of at least 4.5 to 1 with what is behind it. Check it again after changing a color.

## 3. Type

The phone's own font. Sizes are kinds of `<Txt>`; do not set `fontSize` elsewhere without a reason.

| Kind | Size | Use |
|---|---|---|
| `hero` | 36 bold | One per card at most: the figure the card is about |
| `title` | 17 bold | Card titles |
| `value` | 20 semibold | What is in a field |
| `body` | 15 | Everything else |
| `small` | 13 | Labels, dates, explanations. Nothing smaller, except the words in the bar |

Text follows the size set on the phone. Let it wrap.

## 4. Space and shape

- `space`: 4, 8, 12, 16, 20. Screen edge 16, inside a card 20, between cards 16.
- `radius`: fields 14, cards 24, buttons and chips fully round.
- One card level. No shadows, no outlines around cards.
- Everything tappable is at least 44 high. Buttons with only an icon need a `label` for screen readers.

## 5. Moving around

```
Bar:   Home   History   [ + ]   Calculator   Rates
                          |
                   reading form (whole screen)
```

- 64 high, icon 20 with an 11 label, + in a 48 circle. It stays under every page; only the reading form hides it.
- A tap on a reading in History opens the same form to change or delete it.

## 6. Building blocks

| Need | Use |
|---|---|
| A page that scrolls and makes room for the keyboard | `Screen` |
| A group of things | `Card` with `title`, `note` |
| Name on the left, amount on the right | `Fact` |
| A number | `NumberField`, with the phone's number keyboard |
| A date | `DateField`: a calendar in the form. Days in the future can't be chosen |
| 5, 15, 30 or 60 A | `AmpsPicker` |
| How a bill adds up | `BillLines` |
| Units per bill | `UsageChart` |
| What went wrong | `Problem`, just above the button |
| Something that can't be undone | `confirm`, with what happens in one sentence |

One primary button per screen; others are `secondary`. Ask only for what is needed: a reading is a number and a date, and the capacity hides behind *Change* once it is known. Long lists use `FlatList`.

## 7. Words

- "will likely be", never "projected" or "forecasted". "Units", never "consumption".
- Buttons say what happens: "Save reading". Not "Submit" or "OK".
- An error says what to do: "Enter at least 1,220, the reading of 1 Dec 2026."
- An empty page says how to fill it. No jokes, no exclamation marks.
- Amounts always through `formatNPR`, with decimals.

## 8. Check before done

- Light and dark, 390 wide, and with large text on the phone.
- No reading, one reading, and years of them.
- Keyboard open: the field and the button can be reached.
