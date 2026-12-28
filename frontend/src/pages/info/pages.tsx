import type { ReactNode } from 'react';
import notices from '../../../../THIRD_PARTY_NOTICES.txt?raw';
import { Faq } from '../../components/Faq';
import { OWNER } from '../../lib/owner';
import { DeleteData } from './DeleteData';

const Mail = () => <a href={`mailto:${OWNER.email}?subject=ClarityAI`}>{OWNER.email}</a>;

export type InfoId = 'how' | 'faq' | 'accuracy' | 'accessibility' | 'privacy' | 'terms' | 'notices';

/** The pages behind the footer. Keep them true: change them when the app changes. */
export const INFO: Record<InfoId, { name: string; dated?: true; body: ReactNode }> = {
  how: { name: 'How it works', body: <>
    <h2>From a meeting to a plan</h2>
    <ol>
      <li><b>Add a meeting.</b> Drop a transcript from Zoom, Teams or your own notes anywhere on the page.</li>
      <li><b>Review what was found.</b> Each finding shows the words behind it. Accept it, correct it or dismiss it.</li>
      <li><b>Plan the release.</b> Drag work between releases. You see the effect on cost, time and rules before you drop it.</li>
      <li><b>Follow up.</b> Promises, open questions and risks are on the To do page.</li>
    </ol>
    <h2>Get help and suggestions</h2>
    <p>Choose “Ask” on any page to open the companion. It suggests questions that suit the page and your project, answers from your meetings, your plan and the help, and shows the source of each answer. It cannot change anything.</p>
    <p>“Suggest a plan” on the Plan page judges how important each piece of work is and finds a release that fits your limits. You see every change with its reason and decide which ones to use.</p>
    <h2>How the numbers are worked out</h2>
    <p>Size is a rough estimate in weeks of work for one person: small 2, medium 5, large 9, huge 16. Cost is that work times the cost of one person for one week, plus fixed costs. Time assumes that a team does one item at a time, all together. There is no AI in these numbers, so the same plan always gives the same answer.</p>
    <h2>Keyboard</h2>
    <dl><div><dt><kbd>Ctrl K</kbd></dt><dd>Search a project. Use Command K on a Mac</dd></div><div><dt><kbd>Ctrl Z</kbd></dt><dd>Undo the last change. Use Command Z on a Mac</dd></div><div><dt><kbd>Esc</kbd></dt><dd>Cancel a drag or close the search</dd></div><div><dt><kbd>Tab</kbd></dt><dd>Reach every card. Each one has buttons that do the same as dragging</dd></div></dl>
  </> },
  faq: { name: 'Questions and answers', body: <><Faq /><p>Something else? Choose “Ask” at the bottom of the page, or write to <Mail />.</p></> },
  accuracy: { name: 'Accuracy', body: <>
    <p>ClarityAI makes suggestions, and a person decides. Expect it to miss things and to suggest things that do not matter.</p>
    <h2>Without AI</h2>
    <p>It looks for signal phrases such as “we need” and “I’ll send”. In two test meetings that were not written around those phrases, it found 9 of 22 expected items. It made 19 suggestions, and 9 of them did not match.</p>
    <h2>With AI</h2>
    <p>AI is optional. On the same two meetings, Google’s gemini-3.5-flash-lite found 17 of the 22 items. It made 21 suggestions, and 4 of them did not match. That is one run on two fictional meetings, so expect other results on yours. Every AI finding must include a quote, and one without a real quote is removed. A real quote shows that the words were said. It does not prove that they were understood.</p>
    <h2>The companion and plan suggestions</h2>
    <p>A statement from the companion is removed when its quote is not in the source or when it uses a number that no cited source has. Cost, time and limits come from the planning engine. How important something is remains a judgement, and the quality of these judgements has not been measured.</p>
  </> },
  accessibility: { name: 'Accessibility', body: <>
    <p>ClarityAI should work for everyone who plans work with other people.</p>
    <h2>What is in place</h2>
    <ul><li>Every drag has a button that does the same thing</li><li>Pages can be used with a keyboard, and the selected item is outlined</li><li>Motion stops when your device asks for less motion</li><li>Color is never the only sign that a limit is broken</li><li>Light and dark mode, and layouts for small screens</li></ul>
    <h2>What we do not know yet</h2>
    <p>No outside expert has checked the app against the WCAG guidelines, and it has not been tested with screen reader users. If something does not work for you, write to <Mail />.</p>
  </> },
  privacy: { name: 'Privacy', dated: true, body: <>
    <p>Your projects stay in your browser. There are no accounts, no advertising, no analytics and no cookies.</p>
    <h2>What is stored, and where</h2>
    <p>Projects, transcripts and your choice of light or dark mode are saved in this browser’s storage on your device. {OWNER.name} cannot see them. They stay until you delete them here or clear your browser data.</p>
    <h2>When something leaves your device</h2>
    <p>Only if AI is set up, and only when you choose an AI button. Then the transcripts are sent through the ClarityAI server to the AI service named on the screen, which has its own privacy terms. For the companion and for plan suggestions, that means all the transcripts in the open project, and its work and plan. Your conversation with the companion is kept in this tab until you close it. The ClarityAI server does not keep them.</p>
    <p>The AI service is currently Google Gemini. On its free plan, Google may use what is sent to improve its products, and people may read it. The app says so next to the AI buttons. Do not send confidential or personal information that way.</p>
    <p>The company that hosts this page may record visits, such as your network address and the time. When you use an AI button, the server also holds your network address in memory for a short time, to limit how many requests one visitor can make.</p>
    <h2>Other people’s words</h2>
    <p>Transcripts hold what other people said. Make sure you are allowed to record and use them, and follow your employer’s rules.</p>
    <h2>Delete your data</h2>
    <DeleteData />
    <h2>Questions</h2>
    <p>Write to <Mail />.</p>
  </> },
  terms: { name: 'Terms', dated: true, body: <>
    <p>By using ClarityAI you agree to these terms. You must be 18 or older.</p>
    <h2>What it is</h2>
    <p>ClarityAI is a demonstration product by {OWNER.name}. It is free, and it can change or stop at any time.</p>
    <h2>Check before you rely on it</h2>
    <p>Findings, costs, dates and rule checks are planning aids. They can be wrong or incomplete. They are not legal, financial, medical or compliance advice. You are responsible for the decisions you make with them.</p>
    <h2>Your content</h2>
    <p>Your transcripts and plans stay yours. Only add content that you have the right to use, and do not add confidential material without permission.</p>
    <h2>Ownership</h2>
    <p>The ClarityAI design, text and code belong to {OWNER.name}, and all rights are reserved. Open-source parts keep their own licenses. Names of other companies and products belong to their owners, who are not connected with ClarityAI. That includes Clarity AI, the sustainability technology company at clarity.ai.</p>
    <h2>No warranty</h2>
    <p>ClarityAI is provided as it is, without a warranty of any kind. As far as the law allows, {OWNER.name} is not liable for loss that comes from using it. Nothing here limits rights that the law says cannot be limited.</p>
    <h2>Contact</h2>
    <p>Write to <Mail />.</p>
  </> },
  notices: { name: 'Open-source notices', body: <>
    <p>ClarityAI is built with the work of many people. Thank you to all of them.</p>
    <dl>
      <div><dt><a href="https://github.com/meta/astryx" target="_blank" rel="noreferrer">Astryx</a></dt><dd>Interface components, by Meta. MIT</dd></div>
      <div><dt><a href="https://github.com/lucasmarkes/hairline" target="_blank" rel="noreferrer">Hairline</a></dt><dd>Engine for the line figure, by Lucas Marques. MIT</dd></div>
      <div><dt><a href="https://21st.dev/@movin/components/particle-agent" target="_blank" rel="noreferrer">Particle Agent</a></dt><dd>The companion’s figure, by Ahmed Raza. MIT</dd></div>
      <div><dt><a href="https://github.com/Nutlope/hallmark" target="_blank" rel="noreferrer">Hallmark</a></dt><dd>Interface design rules. MIT</dd></div>
      <div><dt><a href="https://github.com/heydamir/unslop" target="_blank" rel="noreferrer">Unslop</a></dt><dd>Writing and visual rules, by Damir Sokolovsky. CC BY 4.0</dd></div>
      <div><dt>Instrument Sans, Newsreader</dt><dd>Fonts. SIL Open Font License</dd></div>
    </dl>
    <h2>Full license texts</h2>
    <pre tabIndex={0} role="region" aria-label="Full license texts">{notices}</pre>
  </> },
};
