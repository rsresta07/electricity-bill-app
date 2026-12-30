# ADR-0001: Calculate and store on the phone, not through the Go API

**Status:** Accepted. Built.
**Date:** 2026-12-30
**Decider:** the owner
**Applies to:** the phone app only

## Context

The bill and forecast calculations existed in `electricity-bill-predictor-go`, a REST API with PostgreSQL, used by the website `electricity-bill-react`. The phone app needs the same answers.

What the design has to respect:

- The API runs on `localhost`, has no login, and keeps one list of readings for everybody. Its readings table has no user.
- A meter is often read where the signal is poor.
- One person maintains all of it.
- The calculations are small: 120 lines of Go, without a library.
- `masanta-app` already works offline with SQLite, so the way of working is known.

## Decision

Port the calculations to TypeScript (`src/core/`) and keep the readings in SQLite on the phone. The app calls no server.

## Options considered

| | A: on the phone (chosen) | B: call the Go API | C: on the phone, and sync with the API |
|---|---|---|---|
| Complexity | Low | Medium: hosting, login, a user per reading | High: B, plus settling conflicts |
| Running cost | None | A server and a database | A server and a database |
| Works offline | Yes | No | Yes |
| Same data on phone and website | No | Yes | Yes |
| New tariff | A new version of the app | Change the database once | Change it once, if the app downloads it |
| Calculations live in | Two places | One place | Two places |
| Readings when the phone is lost | Only in Android's own backup | Safe on the server | Safe on the server |

## Trade-offs

- **B** has the best argument, one set of rules in one place. But it asks for hosting and a login before the first reading can be saved, for calculations that take no time on a phone.
- **C** gives the most and costs the most. Nothing in A blocks it: only raw readings are stored, so they can be sent to a server later.
- The price of **A** is that the rules exist twice. They had already come apart: the Go steps skipped one unit each until 2026-12-30.

## Consequences

- Easier: no server to run, nothing to log in to, and no readings leave the phone through the app.
- Harder: a new tariff reaches people only when they update the app, and each change of the rules has to be made twice.
- The website and the app give the same bills and guesses because both are tested with [the same cases](../forecast.md#3-keeping-the-go-version-the-same).
- Readings in PostgreSQL do not appear in the app.
- To look at again when: the same readings are needed on two devices, someone else starts using the app, or the tariff changes often.

## To do

1. [x] Owner: accept this, or choose B or C.
2. [ ] Compare the Rates page with a recent bill.
3. [x] Correct the steps in `calculator.go`, so both give the same bill.
4. [x] Give each tariff a start date before the first change of rates (`AGENTS.md` E-16).
5. [x] Add a backup file, like Masanta has.
6. [ ] Decide whether the old readings should be brought in once from PostgreSQL.
