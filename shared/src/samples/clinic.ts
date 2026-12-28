import type { Sample } from './shape.js';

/** A fictional company. */
export const clinic: Sample = {
  id: 'clinic', name: 'Online booking', company: 'Lakeside Clinics', industry: 'Healthcare',
  limits: { budget: 180, weeks: 12, rate: 4, people: { Technology: 3, Compliance: 1, Operations: 2 } },
  meetings: [
    { title: 'Kickoff', date: '2026-10-06', text: `Nora Blake: Let's keep this tight, I have a hard stop at eleven. We want patients to book visits online by the spring.
Grace Lin: The phones are killing us. Patients need to book, move and cancel visits without calling the front desk.
Ines Kaur: It has to read my real schedule from the EHR. Double booking is worse than no online booking.
Sam Ortiz: The EHR vendor gives us an interface, but it must be set up and tested first. Nothing else works without it.
Paul Reed: Anything that shows a patient name falls under HIPAA. We need a signed BAA with every vendor before go-live.
Grace Lin: We also need text reminders. No-shows are running at about one in eight.
Omar Diaz: What does a text service cost us?
Sam Ortiz: I'll get a quote from two vendors by October 13.
Paul Reed: Reminders must not say why the patient is coming in. Time and place only.
Ines Kaur: I would love a symptom checker that sends people to the right doctor.
Nora Blake: Let's not boil the ocean. Park that one.
Omar Diaz: The budget is $180,000 and that includes training.
Paul Reed: We need an access log that shows who looked at each record.
Nora Blake: Agreed. Grace, please write up how the desk handles a cancellation today.` },
    { title: 'Scope review', date: '2026-10-20', text: `Sam Ortiz: The quotes are in. Texts cost about $9,000 a year, which is less than I feared.
Nora Blake: Then we decided, reminders are in the first release.
Grace Lin: My staff must be able to override the system and squeeze in an urgent patient.
Ines Kaur: Patients over seventy will not use an app. The booking page has to work on a plain phone browser.
Paul Reed: It also needs to meet WCAG 2.1 AA, so people who use screen readers can book.
Sam Ortiz: I'm worried about the EHR interface. The vendor is slipping and might be three weeks late.
Nora Blake: Can we launch without it?
Ines Kaur: No. I won't sign off on a calendar that can be wrong.
Omar Diaz: Insurance checks at booking would save my team two days a week. We need that at some point.
Nora Blake: Let's table the insurance check until the second release.
Grace Lin: I'll run training for the desk staff in January.
Paul Reed: Who signs the BAA on our side?
Nora Blake: I will. Send it to me by October 27.
Sam Ortiz: We should add a waiting list that offers cancelled slots to other patients.` },
  ],
  needs: [
    { id: 'link', title: 'Connect to the health record system', at: [0, 4], quote: 'it must be set up and tested first', size: 'L', team: 'Technology', extra: 12 },
    { id: 'book', title: 'Book, move and cancel visits online', at: [0, 2], quote: 'Patients need to book, move and cancel visits', size: 'L', team: 'Technology', needs: ['link'] },
    { id: 'baa', title: 'Sign privacy agreements with vendors', at: [0, 5], quote: 'We need a signed BAA with every vendor', size: 'S', team: 'Compliance', rule: 'HIPAA' },
    { id: 'text', title: 'Send text reminders', at: [0, 6], quote: 'We also need text reminders', size: 'M', team: 'Technology', extra: 9, needs: ['book', 'words'] },
    { id: 'words', title: 'Keep the visit reason out of texts', at: [0, 9], quote: 'Reminders must not say why the patient is coming in', size: 'S', team: 'Compliance', rule: 'HIPAA' },
    { id: 'log', title: 'Log who opens each record', at: [0, 13], quote: 'We need an access log', size: 'M', team: 'Technology', needs: ['link'], rule: 'HIPAA' },
    { id: 'desk', title: 'Let staff add urgent patients', at: [1, 3], quote: 'override the system and squeeze in an urgent patient', size: 'S', team: 'Operations', needs: ['book'] },
    { id: 'phone', title: 'Work in a plain phone browser', at: [1, 4], quote: 'has to work on a plain phone browser', size: 'S', team: 'Technology', needs: ['book'] },
    { id: 'reader', title: 'Work with screen readers', at: [1, 5], quote: 'needs to meet WCAG 2.1 AA', size: 'S', team: 'Technology', needs: ['book'], rule: 'Accessibility' },
    { id: 'insure', title: 'Check insurance when booking', at: [1, 9], quote: 'Insurance checks at booking would save my team two days a week', size: 'L', team: 'Technology', extra: 15, needs: ['book'], release: 'next' },
    { id: 'wait', title: 'Offer cancelled slots to a waiting list', at: [1, 14], quote: 'add a waiting list that offers cancelled slots', size: 'M', team: 'Technology', needs: ['book', 'text'], review: true },
    { id: 'symptom', title: 'Guide patients with a symptom checker', at: [0, 10], quote: 'a symptom checker that sends people to the right doctor', size: 'XL', team: 'Technology', extra: 30, needs: ['book'], release: 'later' },
  ],
  notes: [
    { kind: 'question', title: 'What does a text service cost?', at: [0, 7], quote: 'What does a text service cost us?' },
    { kind: 'action', title: 'Get quotes from two text vendors', at: [0, 8], quote: "I'll get a quote from two vendors by October 13", who: 'Sam Ortiz', due: 'October 13' },
    { kind: 'decision', title: 'Leave the symptom checker for later', at: [0, 11], quote: 'Park that one' },
    { kind: 'action', title: 'Write up how cancellations work today', at: [0, 14], quote: 'please write up how the desk handles a cancellation', who: 'Grace Lin' },
    { kind: 'decision', title: 'Reminders are in the first release', at: [1, 2], quote: 'Then we decided, reminders are in the first release' },
    { kind: 'risk', title: 'The record system link may be three weeks late', at: [1, 6], quote: 'The vendor is slipping and might be three weeks late' },
    { kind: 'question', title: 'Can we launch without the record system link?', at: [1, 7], quote: 'Can we launch without it?' },
    { kind: 'decision', title: 'Move the insurance check to the second release', at: [1, 10], quote: "Let's table the insurance check until the second release" },
    { kind: 'action', title: 'Train the desk staff', at: [1, 11], quote: "I'll run training for the desk staff in January", who: 'Grace Lin', due: 'January' },
    { kind: 'question', title: 'Who signs the privacy agreement?', at: [1, 12], quote: 'Who signs the BAA on our side?' },
    { kind: 'action', title: 'Send the privacy agreement to Nora', at: [1, 13], quote: 'Send it to me by October 27', who: 'Paul Reed', due: 'October 27' },
  ],
  changes: [{ topic: 'Text reminders', steps: [{ at: [0, 6], text: 'Asked for, cost unknown' }, { at: [1, 2], text: 'Confirmed for the first release' }] }],
  terms: { EHR: 'Electronic health record', HIPAA: 'US law that protects patient information', BAA: 'Business associate agreement: a vendor promises to protect patient data', 'No-shows': 'Patients who miss a visit without telling anyone', WCAG: 'Rules that make websites usable for people with disabilities', AA: 'The middle level of the WCAG rules' },
};
