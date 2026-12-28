import { HELP } from '@clarityai/shared/help';

/** Questions that open and close. `ids` picks a few of them. */
export const Faq = ({ ids }: { ids?: string[] }) => (
  <div className="faq">{HELP.filter((h) => !ids || ids.includes(h.id)).map((h) => <details key={h.id}><summary>{h.question}</summary><p>{h.answer}</p></details>)}</div>
);
