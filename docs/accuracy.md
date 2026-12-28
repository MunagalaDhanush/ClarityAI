# Accuracy

## Results so far

| Method | Meetings | Expected items found | Other suggestions |
| --- | --- | --- | --- |
| Signal phrases | Six sample meetings | 64 of 66 | 9 |
| Signal phrases | Two onboarding meetings | **9 of 22** | 9, plus 1 repeat |
| AI | None yet | Not measured | Not measured |

The first row looks good because the sample meetings and the phrases were written together. The second row is the fairer one. Those conversations were written the way people talk, without looking at the phrases. Neither is a test on real meetings.

The tests fail if the numbers for signal phrases stop being true.

## Measure it yourself

```bash
npm run evaluate            # signal phrases
npm run evaluate -- --ai    # the AI service set up in backend/.env
```

The answer key is `examples/onboarding-key.json`. An item counts as found when the kind and the line are right. The score does not judge the wording of a title.

## What a proper test needs

- Meetings recorded or written by other people, such as the AMI and QMSum research collections. Check their licenses first
- Two people who mark the expected items separately, to see how often people agree
- Several industries, accents and meeting sizes
