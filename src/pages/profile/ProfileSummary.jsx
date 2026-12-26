import { PageHeader } from '../../components/common/PageHeader.jsx';
import { ACTIVITY_OPTIONS, DIET_OPTIONS, GOAL_OPTIONS } from '../../constants/profileOptions.js';
import { UI_IMAGES } from '../../constants/uiImages.js';
import { cmToFeetInches, fromKg } from '../../utils/units.js';

const labelOf = (options, value) => options.find((o) => o.value === value)?.label;

function ageFrom(dateOfBirth) {
  if (!dateOfBirth) return null;
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return null;
  const now = new Date();
  let age = now.getUTCFullYear() - dob.getUTCFullYear();
  if (now.getUTCMonth() < dob.getUTCMonth() || (now.getUTCMonth() === dob.getUTCMonth() && now.getUTCDate() < dob.getUTCDate())) age -= 1;
  return age >= 0 && age < 130 ? age : null;
}

// A read-only overview at the top of the profile, taken from the saved profile. Anything not filled in says so
// instead of showing a made-up value; the forms below are where it is changed.
export default function ProfileSummary({ user }) {
  const p = user.profile ?? {};
  const prefs = user.preferences ?? {};
  const weightUnit = prefs.weightUnit ?? 'kg';
  const feetInches = p.heightCm && prefs.heightUnit === 'ft_in' ? cmToFeetInches(p.heightCm) : null;
  const age = ageFrom(p.dateOfBirth);
  const diets = (p.dietaryPreferences ?? []).map((d) => labelOf(DIET_OPTIONS, d)).filter(Boolean);

  const body = [
    ['Current weight', p.weightKg ? `${fromKg(p.weightKg, weightUnit)} ${weightUnit}` : 'Not set'],
    ['Height', p.heightCm ? (feetInches ? `${feetInches.feet} ft ${feetInches.inches} in` : `${Math.round(p.heightCm)} cm`) : 'Not set'],
    ['Age', age === null ? 'Not set' : `${age} yrs`],
  ];
  const plan = [
    ['Your goal', labelOf(GOAL_OPTIONS, p.fitnessGoal) ?? 'Not set'],
    ['Diet preferences', diets.length ? diets.join(', ') : 'Not set'],
    ['Workout frequency', p.workoutsPerWeek ? `${p.workoutsPerWeek} ${p.workoutsPerWeek === 1 ? 'day' : 'days'} a week` : 'Not set'],
    ['Activity level', labelOf(ACTIVITY_OPTIONS, p.activityLevel)?.split(' (')[0] ?? 'Not set'],
  ];

  return (
    <PageHeader tone="inverse" image={UI_IMAGES.plant} imagePosition="50% 40%" eyebrow="Your profile" title={`Welcome back, ${user.name.split(' ')[0]}.`} description="Here is your personal fitness overview. Change anything in the forms below.">
      <dl className="grid max-w-md grid-cols-3 gap-4">
        {body.map(([term, value]) => (
          <div key={term}><dt className="text-xs text-cream/75">{term}</dt><dd className="mt-0.5 font-display text-2xl font-normal leading-tight tabular text-cream">{value}</dd></div>
        ))}
      </dl>
      <dl className="mt-5 grid grid-cols-1 max-w-xl gap-x-6 gap-y-3 border-t border-cream/20 pt-4 sm:grid-cols-2">
        {plan.map(([term, value]) => (
          <div key={term}><dt className="text-xs text-cream/75">{term}</dt><dd className="text-sm font-medium text-cream">{value}</dd></div>
        ))}
      </dl>
    </PageHeader>
  );
}
