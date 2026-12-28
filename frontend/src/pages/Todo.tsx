import type { Item, Kind } from '@clarityai/shared/types';
import { editItem as edit, type PageProps } from '../hooks/useWork';
import { speaker } from '../lib/names';

const LISTS: { kind: Kind; name: string; none: string }[] = [
  { kind: 'action', name: 'To do', none: 'No one promised anything yet.' },
  { kind: 'question', name: 'Questions to answer', none: 'No open questions.' },
  { kind: 'risk', name: 'Risks to watch', none: 'No risks were raised.' },
];
export function Todo({ project, change, show }: PageProps) {
  return (
    <div className="todo">
      {LISTS.map(({ kind, name, none }) => {
        const list = project.items.filter((i) => i.kind === kind && i.status === 'accepted').sort((a, b) => Number(a.done) - Number(b.done));
        const left = list.filter((i) => !i.done).length;
        return (
          <section key={kind}><h2>{name} <span className="meta">{list.length ? `${left} left` : ''}</span></h2>
            {list.length ? <ul>{list.map((i: Item) => (
              <li key={i.id} data-done={i.done}><label><input type="checkbox" checked={i.done} onChange={(e) => change(edit(i.id, { done: e.target.checked }))} /><span>{i.title}</span></label>
                <span className="meta">{[i.who, i.due && `due ${i.due}`].filter(Boolean).join(', ')} <button type="button" className="link" onClick={() => show(i)}>{i.who ? 'See where' : `${speaker(project, i)}, line ${i.line}`}</button></span></li>
            ))}</ul> : <p className="none">{none}</p>}
          </section>
        );
      })}
    </div>
  );
}
