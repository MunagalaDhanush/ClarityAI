import { OWNER, years } from '../lib/owner';
import { INFO, type InfoId } from '../pages/info/pages';
import { Logo } from './Logo';

const Links = ({ ids, onInfo }: { ids: InfoId[]; onInfo(id: InfoId): void }) => <ul>{ids.map((id) => <li key={id}><button type="button" onClick={() => onInfo(id)}>{INFO[id].name}</button></li>)}</ul>;
const out = { target: '_blank', rel: 'noreferrer' };

/** The full footer, for the home page and the information pages. */
export function Footer({ onInfo }: { onInfo(id: InfoId): void }) {
  return (
    <footer className="footer">
      <div className="footer-in">
        <div className="footer-about">
          <Logo size={32} />
          <p>From what was said to what happens next. A planning workspace for business analysts.</p>
          <p className="footer-by">Designed by {OWNER.name}<br /><a href={`mailto:${OWNER.email}?subject=ClarityAI`}>{OWNER.email}</a></p>
        </div>
        <nav aria-label="Product"><h2>Product</h2><Links ids={['how', 'faq', 'accuracy', 'accessibility']} onInfo={onInfo} /></nav>
        <nav aria-label="Legal"><h2>Legal</h2><Links ids={['privacy', 'terms', 'notices']} onInfo={onInfo} /></nav>
        <nav aria-label="Contact"><h2>Contact</h2><ul>
          <li><a href={`mailto:${OWNER.email}?subject=ClarityAI`}>Email</a></li>
          <li><a href={OWNER.website} {...out}>Website</a></li>
          <li><a href={OWNER.linkedin} {...out}>LinkedIn</a></li>
          <li><a href={OWNER.github} {...out}>GitHub</a></li>
        </ul></nav>
      </div>
      <div className="footer-end"><p>© {years()} {OWNER.name}. All rights reserved.</p><p>Sample companies and people are fictional</p><p>Version {OWNER.version}</p></div>
    </footer>
  );
}

/** One quiet line under the pages of a project. */
export function FooterLine({ onInfo }: { onInfo(id: InfoId): void }) {
  return (
    <footer className="footer-line">
      <p>© {years()} {OWNER.name}. All rights reserved.</p>
      <Links ids={['faq', 'privacy', 'terms']} onInfo={onInfo} />
      <a href={`mailto:${OWNER.email}?subject=ClarityAI`}>Contact</a>
    </footer>
  );
}
