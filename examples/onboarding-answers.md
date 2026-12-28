# New-hire onboarding: answer sheet

A fictional manufacturer loses a third of its new hires within 90 days. Two meetings discuss what to do. Try the test before you read this.

## What a careful analyst would find

### Kickoff call (13 items)

| Type | Item | Who said it | App finds it today |
| --- | --- | --- | --- |
| Requirement | Send a list of new starters, with shift and shoe size, before Monday | Deshawn | No |
| Requirement | Finish LOTO safety training before anyone uses a machine | Elena | Yes |
| Requirement | Keep training records digitally, ready for an audit | Tomas | Yes |
| Requirement | Read names from the HR system (HRIS) | Priyanka | No |
| Requirement | Let new hires fill in paperwork from home | Rachel | Yes |
| Requirement | Encrypt social security numbers and never email them | Priyanka | Yes |
| Requirement | Offer forms in Spanish | Deshawn | No |
| Requirement | Offer safety videos in Spanish | Elena | No |
| Requirement | Assign a buddy to every new hire | Deshawn | No |
| Decision | English and Spanish from the start | Rachel | Yes |
| Decision | No chatbot for now | Rachel | Yes |
| To-do | Rough estimate by January 15 | Tomas | Yes |
| To-do | Send names of possible buddies by Thursday | Deshawn | Wrong type: it says question |

### Budget check-in (9 items)

| Type | Item | Who said it | App finds it today |
| --- | --- | --- | --- |
| Decision | Tablet in the lobby first, paperwork from home in phase two | Rachel | No |
| Decision | Send the starter list on Wednesday, not Friday | Rachel | No |
| Decision | Hold Spanish safety sessions in person until the videos are ready | Rachel | No |
| Decision | HR owns the system | Rachel | No |
| Requirement | Show how many people leave within 90 days, monthly and by shift | Rachel | Yes |
| To-do | Ask facilities to look at the lobby Wi-Fi this week | Priyanka | No |
| To-do | Name an owner by the end of the month | Rachel | Yes |
| Risk | The lobby has poor Wi-Fi | Deshawn | No |
| Risk | Spanish videos may come in May, after the April audit | Elena | No |

**Score today: 9 of 22.** The app makes 19 suggestions, of which 9 do not match the sheet and one repeats another. It misses most things that people say indirectly, such as "Do that" or "Wednesday it is". An AI model should do better here, and this sheet is how to check.

## Words it should ask about

LOTO: lockout/tagout, a way to make sure machines are off and cannot start. OSHA: the US workplace safety agency. HRIS: the HR information system.

## Build the plan

Set the budget to $150k. Keep the other limits: 12 weeks, 2 people in Technology, 1 in Compliance and 1 in Operations, and $4k for one person for one week.

| Work | Size | Team | Rule | Needs first |
| --- | --- | --- | --- | --- |
| Read names from the HR system (add by hand) | Large | Technology | | |
| Digital training records | Large | Technology | OSHA | HR system |
| LOTO training before machine work | Medium | Compliance | OSHA | |
| Encrypt social security numbers | Small | Technology | Privacy | |
| Send the first-day list (add by hand) | Small | Operations | | HR system |
| Forms in English and Spanish (add by hand) | Small | Operations | | |
| Assign a buddy (add by hand) | Small | Operations | | |
| Show how many people leave each month | Small | Technology | | HR system |
| Paperwork from home | Large | Technology | | HR system, encryption |

Move everything except the last row into "This release". You should see **$132k and 11 weeks**, which fits.

Then move in "Paperwork from home". You should see **$168k and 15.5 weeks**: $18k over budget and 3.5 weeks late. The first suggested fix is to move it out again, which is what the team decided in the second meeting.
