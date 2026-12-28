import type { Sample } from './shape.js';

/** A fictional company. */
export const bank: Sample = {
  id: 'bank', name: 'Small-business loans online', company: 'Harbor Community Bank', industry: 'Banking',
  limits: { budget: 420, weeks: 12, rate: 6, people: { Technology: 4, Compliance: 2, Operations: 2 } },
  meetings: [
    { title: 'Kickoff', date: '2026-09-15', text: `Dana Moss: Owners drop off halfway through our paper form. We need an online application that takes under fifteen minutes.
Carla Ruiz: Branch staff need to see where each application stands, so they stop calling me.
Raj Menon: Every new customer must pass KYC checks before we open anything. That is not optional.
Victor Hale: I want automatic credit scoring, but a person has to approve anything above $100,000.
Lena Fox: The core banking system is thirty years old. We need a connector before any loan can be booked.
Dana Moss: What is the low-hanging fruit here?
Lena Fox: Document upload. Customers should be able to send photos of their papers from a phone.
Raj Menon: We must keep every decision and the reason for seven years, in case the examiner asks.
Ben Ash: The budget is $420,000. I can't go back to the board for more this year.
Victor Hale: If we say no, we have to send an adverse action notice with the reasons.
Lena Fox: I'm concerned about the core connector. The only person who knows that system retires in March.
Carla Ruiz: I'll map the current branch process by September 22.
Dana Moss: Agreed, let's circle back in two weeks.` },
    { title: 'Risk and scope', date: '2026-09-29', text: `Lena Fox: I spoke to the core vendor. The connector will take longer than we thought.
Dana Moss: That hurts. Then we decided to start it first and build the form beside it.
Victor Hale: I have changed my mind on the limit. A person should approve anything above $50,000.
Raj Menon: Good, the examiner will like that. We also need AML screening on every payment.
Ben Ash: What does the screening service cost?
Raj Menon: I'll bring a price by October 6.
Dana Moss: Customers should get a text when their application moves to the next step.
Carla Ruiz: The branch screen must work on the old tablets we already have.
Victor Hale: A pre-approved offer for existing customers would be a quick win.
Raj Menon: Not before we check fair lending rules. The risk is that we leave people out without noticing.
Dana Moss: Let's park pre-approved offers until the second release.
Lena Fox: Can you send me the test accounts, Carla?
Carla Ruiz: I will, by Friday.` },
  ],
  needs: [
    { id: 'core', title: 'Connect to the core banking system', at: [0, 5], quote: 'We need a connector before any loan can be booked', size: 'XL', team: 'Technology', extra: 40 },
    { id: 'apply', title: 'Apply online in under 15 minutes', at: [0, 1], quote: 'We need an online application', size: 'L', team: 'Technology' },
    { id: 'kyc', title: 'Check the identity of new customers', at: [0, 3], quote: 'Every new customer must pass KYC checks', size: 'M', team: 'Compliance', extra: 15, needs: ['apply'], rule: 'KYC' },
    { id: 'papers', title: 'Upload papers from a phone', at: [0, 7], quote: 'send photos of their papers from a phone', size: 'S', team: 'Technology', needs: ['apply'] },
    { id: 'score', title: 'Score credit, with a person above $50,000', at: [1, 3], quote: 'A person should approve anything above $50,000', size: 'L', team: 'Technology', needs: ['kyc'] },
    { id: 'record', title: 'Keep each decision for seven years', at: [0, 8], quote: 'We must keep every decision and the reason for seven years', size: 'S', team: 'Compliance', needs: ['score'], rule: 'Record keeping' },
    { id: 'notice', title: 'Send the reasons when a loan is refused', at: [0, 10], quote: 'we have to send an adverse action notice', size: 'S', team: 'Compliance', needs: ['score'], rule: 'Fair lending' },
    { id: 'status', title: 'Show branches where each application is', at: [0, 2], quote: 'Branch staff need to see where each application stands', size: 'M', team: 'Technology', needs: ['apply'] },
    { id: 'aml', title: 'Screen payments for money laundering', at: [1, 4], quote: 'We also need AML screening on every payment', size: 'M', team: 'Compliance', extra: 20, needs: ['core'], rule: 'AML' },
    { id: 'tablet', title: 'Work on the old branch tablets', at: [1, 8], quote: 'must work on the old tablets', size: 'S', team: 'Operations', needs: ['status'] },
    { id: 'notify', title: 'Text customers at each step', at: [1, 7], quote: 'Customers should get a text when their application moves', size: 'M', team: 'Technology', extra: 8, needs: ['apply'], review: true },
    { id: 'offer', title: 'Pre-approved offers for customers', at: [1, 9], quote: 'A pre-approved offer for existing customers', size: 'L', team: 'Technology', needs: ['score'], release: 'next' },
  ],
  notes: [
    { kind: 'question', title: 'What is the easiest useful first step?', at: [0, 6], quote: 'What is the low-hanging fruit here?' },
    { kind: 'risk', title: 'The only core system expert retires in March', at: [0, 11], quote: 'The only person who knows that system retires in March' },
    { kind: 'action', title: 'Map how branches work today', at: [0, 12], quote: "I'll map the current branch process by September 22", who: 'Carla Ruiz', due: 'September 22' },
    { kind: 'decision', title: 'Start the core connector first', at: [1, 2], quote: 'Then we decided to start it first' },
    { kind: 'question', title: 'What does payment screening cost?', at: [1, 5], quote: 'What does the screening service cost?' },
    { kind: 'action', title: 'Bring a price for payment screening', at: [1, 6], quote: "I'll bring a price by October 6", who: 'Raj Menon', due: 'October 6' },
    { kind: 'risk', title: 'Pre-approved offers could leave people out', at: [1, 10], quote: 'The risk is that we leave people out without noticing' },
    { kind: 'decision', title: 'Move pre-approved offers to the second release', at: [1, 11], quote: "Let's park pre-approved offers until the second release" },
    { kind: 'action', title: 'Send the test accounts to Lena', at: [1, 13], quote: 'I will, by Friday', who: 'Carla Ruiz', due: 'Friday' },
  ],
  changes: [{ topic: 'Loans a person must approve', steps: [{ at: [0, 4], text: 'Above $100,000' }, { at: [1, 3], text: 'Above $50,000' }] }],
  terms: { KYC: 'Know your customer: proof of who a customer is', AML: 'Anti-money laundering', 'core': 'The main system that holds accounts and loans', examiner: 'An official who inspects the bank', 'adverse action notice': 'A letter that explains why credit was refused', 'fair lending': 'Rules against unfair treatment of borrowers' },
};
