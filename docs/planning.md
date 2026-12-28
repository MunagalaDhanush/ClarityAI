# How cost, time and rules are worked out

The code is in `shared/src/plan.ts`. It uses no AI.

## Cost

Size is a rough estimate in weeks of work for one person.

| Small | Medium | Large | Huge |
| --- | --- | --- | --- |
| 2 | 5 | 9 | 16 |

Cost is the size times the cost of one person for one week, plus fixed costs such as licenses.

## Time

- A team works on one item at a time, all together. Nine weeks of work takes three people three weeks.
- Work starts once everything it needs is done and its team is free.
- Among work that could start at the same moment, the item with the most waiting behind it goes first.

The marked items are the chain that decides the finish date. A delay in one of them delays the release.

## Rules

A rule such as HIPAA counts as covered when the work that meets it is in the release. This is a planning aid and not legal or compliance advice.

## Suggested fixes

When a release breaks a limit, the app tries moving each item, works out the whole plan again each time, and offers up to three moves that help most. It never offers a move that uncovers a rule or leaves work without something it needs.

## Suggested plans

"Suggest a plan" goes through the work from most to least important and adds each item if the release still fits. This is quick and easy to explain, but it does not try every combination, so a better mix can exist. A plan that already fits and is worth as much is left alone.

## What this leaves out

Real teams overlap work, lose time when they switch and take holidays. More people do not always make work faster. Treat the dates as a guide for a conversation, not a promise.
