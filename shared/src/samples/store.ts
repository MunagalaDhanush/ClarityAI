import type { Sample } from './shape.js';

/** A fictional company. */
export const store: Sample = {
  id: 'store', name: 'Order online, collect in store', company: 'Fernway Stores', industry: 'Retail',
  limits: { budget: 260, weeks: 11, rate: 5, people: { Technology: 3, Compliance: 1, Operations: 3 } },
  meetings: [
    { title: 'Kickoff', date: '2026-11-03', text: `Theo Lang: Shoppers keep asking for BOPIS. They need to buy online and collect in the store the same day.
Holly Grant: Then stock has to be right. Today the website and the shelf disagree about one time in ten.
Anya Shah: We need a live stock feed from the tills. Right now it syncs overnight.
Holly Grant: Staff need a picking list on the handheld scanners, not another screen.
Joel Stone: Anything that touches a card must stay inside PCI DSS. No card numbers on the handhelds.
Colin West: The budget is $260,000, and it has to be live before Easter.
Mina Park: Customers should get a message when the order is ready, or they turn up too early.
Theo Lang: I'd like lockers outside so people can collect after hours.
Colin West: Lockers are a can of worms. Let's park them.
Holly Grant: What happens when nobody collects the order?
Mina Park: We need a rule for that. I suggest a refund after five days.
Holly Grant: Agreed, five days.
Anya Shah: I'll test the till feed in two stores by November 17.` },
    { title: 'Pilot planning', date: '2026-11-17', text: `Anya Shah: The till feed works in one store. The other store has tills from 2009 and they need new software.
Colin West: How many stores have the old tills?
Anya Shah: Eleven of forty. The risk is that we find more once we look.
Theo Lang: Then we decided to pilot in eight stores with the new tills.
Holly Grant: Returns must work at the same desk, or we will have two queues.
Mina Park: Five days is too short. People travel, so let's go with seven.
Holly Grant: Agreed, seven days.
Joel Stone: The handhelds need a PIN lock before they show customer names.
Theo Lang: We should offer a substitute when an item is out of stock.
Colin West: What does a substitute do to our margin?
Mina Park: I'll draft the pickup messages by November 24.
Anya Shah: Store Wi-Fi has to reach the pickup desk. In three stores it does not.` },
  ],
  needs: [
    { id: 'stock', title: 'Show live stock from the tills', at: [0, 3], quote: 'We need a live stock feed from the tills', size: 'L', team: 'Technology', extra: 20 },
    { id: 'card', title: 'Keep card details off the handhelds', at: [0, 5], quote: 'Anything that touches a card must stay inside PCI DSS', size: 'S', team: 'Compliance', rule: 'Card security' },
    { id: 'collect', title: 'Buy online and collect the same day', at: [0, 1], quote: 'They need to buy online and collect in the store', size: 'L', team: 'Technology', needs: ['stock', 'card'] },
    { id: 'pick', title: 'Picking list on the scanners', at: [0, 4], quote: 'Staff need a picking list on the handheld scanners', size: 'M', team: 'Technology', needs: ['collect'] },
    { id: 'ready', title: 'Tell customers when the order is ready', at: [0, 7], quote: 'Customers should get a message when the order is ready', size: 'S', team: 'Technology', extra: 6, needs: ['collect'] },
    { id: 'refund', title: 'Refund orders after seven days', at: [1, 6], quote: "let's go with seven", size: 'S', team: 'Technology', needs: ['collect'] },
    { id: 'returns', title: 'Take returns at the pickup desk', at: [1, 5], quote: 'Returns must work at the same desk', size: 'M', team: 'Operations', needs: ['collect'] },
    { id: 'pin', title: 'Lock the scanners with a PIN', at: [1, 8], quote: 'The handhelds need a PIN lock', size: 'S', team: 'Compliance', needs: ['pick'], rule: 'Customer privacy' },
    { id: 'wifi', title: 'Bring Wi-Fi to every pickup desk', at: [1, 12], quote: 'Store Wi-Fi has to reach the pickup desk', size: 'M', team: 'Operations', extra: 14 },
    { id: 'swap', title: 'Offer a substitute for missing items', at: [1, 9], quote: 'We should offer a substitute', size: 'M', team: 'Technology', needs: ['pick'], review: true },
    { id: 'tills', title: 'Update the tills from 2009', at: [1, 1], quote: 'they need new software', size: 'L', team: 'Technology', extra: 45, needs: ['stock'], release: 'next' },
    { id: 'locker', title: 'Lockers for pickup after hours', at: [0, 8], quote: "I'd like lockers outside", size: 'L', team: 'Operations', extra: 80, needs: ['collect'], release: 'later' },
  ],
  notes: [
    { kind: 'decision', title: 'Leave lockers for later', at: [0, 9], quote: "Let's park them" },
    { kind: 'question', title: 'What happens to orders nobody collects?', at: [0, 10], quote: 'What happens when nobody collects the order?' },
    { kind: 'decision', title: 'Refund after five days', at: [0, 12], quote: 'Agreed, five days' },
    { kind: 'action', title: 'Test the till feed in two stores', at: [0, 13], quote: "I'll test the till feed in two stores by November 17", who: 'Anya Shah', due: 'November 17' },
    { kind: 'question', title: 'How many stores have the old tills?', at: [1, 2], quote: 'How many stores have the old tills?' },
    { kind: 'risk', title: 'More stores may have old tills', at: [1, 3], quote: 'The risk is that we find more once we look' },
    { kind: 'decision', title: 'Pilot in eight stores', at: [1, 4], quote: 'Then we decided to pilot in eight stores' },
    { kind: 'decision', title: 'Refund after seven days', at: [1, 7], quote: 'Agreed, seven days' },
    { kind: 'question', title: 'How does a substitute affect margin?', at: [1, 10], quote: 'What does a substitute do to our margin?' },
    { kind: 'action', title: 'Draft the pickup messages', at: [1, 11], quote: "I'll draft the pickup messages by November 24", who: 'Mina Park', due: 'November 24' },
  ],
  changes: [{ topic: 'Refund for uncollected orders', steps: [{ at: [0, 12], text: 'After five days' }, { at: [1, 7], text: 'After seven days' }] }],
  terms: { BOPIS: 'Buy online, pick up in store', PCI: 'Payment card industry', DSS: 'Data security standard: rules for handling card details', tills: 'Cash registers', margin: 'What is left of the price after costs', handhelds: 'The small scanners that staff carry' },
};
