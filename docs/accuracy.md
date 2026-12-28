# Accuracy

## Results so far

| Method | Meetings | Expected items found | Other suggestions |
| --- | --- | --- | --- |
| Signal phrases | Six sample meetings | 64 of 66 | 9 |
| Signal phrases | Two onboarding meetings | **9 of 22** | 9, plus 1 repeat |
| AI, gemini-3.5-flash-lite | Two onboarding meetings | **17 of 22** | 4 |

The first row looks good because the sample meetings and the phrases were written together. The second row is the fairer one. Those conversations were written the way people talk, without looking at the phrases. Neither is a test on real meetings.

The AI row is one run on December 28, 2026, on the live site. The key was not shown to the model. Two fictional meetings are a small test, and another run can give another number. Three of the four other suggestions were real statements that the key does not list. The fourth was a decision that was filed as a requirement. The AI missed that forms and safety videos must be in Spanish, that someone must assign each buddy, and that HR owns the system.

The tests in the repository fail if the numbers for signal phrases stop being true.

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
