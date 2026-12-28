import { round, type Plan } from '@clarityai/shared/plan';
import type { Limits } from '@clarityai/shared/types';

function Meter({ name, value, text, over = value > 1.0001 }: { name: string; value: number; text: string; over?: boolean }) {
  return (
    <div className="meter" data-over={over}>
      <span className="meter-name">{name}</span><span className="meter-text">{text}</span>
      <span className="bar" aria-hidden="true"><span className="fill" style={{ transform: `scaleX(${Math.min(1, value)})` }} /></span>
    </div>
  );
}

/** Cost, time and rules against their limits. */
export function Meters({ limits, plan }: { limits: Limits; plan: Plan }) {
  const { met, total } = plan.rules;
  return (
    <div className="meters">
      <Meter name="Cost" value={plan.cost / limits.budget} text={`$${plan.cost}k of $${limits.budget}k`} />
      <Meter name="Time" value={plan.weeks / limits.weeks} text={`${round(plan.weeks)} of ${limits.weeks} weeks`} />
      <Meter name="Rules" value={total ? met / total : 1} over={met < total} text={total ? `${met} of ${total} covered` : 'None added'} />
    </div>
  );
}
