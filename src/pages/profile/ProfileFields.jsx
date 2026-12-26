import { useRef } from 'react';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import {
  ACTIVITY_OPTIONS, DIET_OPTIONS, DIRECTION_OPTIONS, GOAL_OPTIONS, HEIGHT_UNIT_OPTIONS, SEX_OPTIONS, WEIGHT_UNIT_OPTIONS,
} from '../../constants/profileOptions.js';
import { usePublicSettings } from '../../hooks/usePublicSettings.js';
import { availableUnitOptions, cmToFeetInches, feetInchesToCm, fromKg, round1, toKg } from '../../utils/units.js';
import { heightFromForm } from '../../utils/profileForm.js';

// Field groups shared by the onboarding steps and the profile page.
// Each one explains WHY we ask, so people can decide what to share. `form` is the object from useForm().

export function AboutFields({ form }) {
  const { register, watch, getValues, setValue, formState: { errors } } = form;
  const heightUnit = watch('heightUnit');
  const weightUnitNow = watch('weightUnit');
  const { settings } = usePublicSettings();
  const prevWeightUnit = useRef(getValues('weightUnit'));
  const prevHeightUnit = useRef(getValues('heightUnit'));

  // Changing a unit converts what is already typed, so "70 kg" becomes "154.3 lb", not "70 lb".
  const weightUnit = register('weightUnit', {
    onChange: (event) => {
      const next = event.target.value;
      const typed = getValues('weight');
      if (typed !== '' && !Number.isNaN(Number(typed))) {
        setValue('weight', fromKg(toKg(Number(typed), prevWeightUnit.current), next));
      }
      prevWeightUnit.current = next;
    },
  });

  const heightUnitField = register('heightUnit', {
    onChange: (event) => {
      const next = event.target.value;
      const cm = heightFromForm({ ...Object.fromEntries(['heightUnit', 'heightCm', 'heightFt', 'heightIn'].map((k) => [k, parseNumber(getValues(k))])), heightUnit: prevHeightUnit.current });
      if (cm !== undefined) {
        if (next === 'cm') setValue('heightCm', round1(cm));
        else {
          const { feet, inches } = cmToFeetInches(cm);
          setValue('heightFt', feet);
          setValue('heightIn', inches);
        }
      }
      prevHeightUnit.current = next;
    },
  });

  return (
    <div className="space-y-4">
      <Input
        label="Date of birth"
        type="date"
        autoComplete="bday"
        hint="Only your age is used, to estimate how much energy your body needs."
        error={errors.dateOfBirth?.message}
        {...register('dateOfBirth')}
      />
      <Select
        label="Sex (optional)"
        options={SEX_OPTIONS}
        hint="Used in the same estimate. Leave it blank if you prefer; a neutral value is used instead."
        error={errors.sex?.message}
        {...register('sex')}
      />
      <div className="grid grid-cols-[1fr_6rem] items-start gap-3">
        <Input label="Weight" type="number" step="any" inputMode="decimal" error={errors.weight?.message} {...register('weight')} />
        <Select label="Unit" options={availableUnitOptions(WEIGHT_UNIT_OPTIONS, weightUnitNow, settings)} {...weightUnit} />
      </div>
      <div className="grid grid-cols-[1fr_6rem] items-start gap-3">
        {heightUnit === 'cm' ? (
          <Input label="Height" type="number" step="any" inputMode="decimal" error={errors.heightCm?.message} {...register('heightCm')} />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <Input label="Height (ft)" type="number" inputMode="numeric" error={errors.heightFt?.message} {...register('heightFt')} />
            <Input label="Height (in)" type="number" inputMode="numeric" error={errors.heightIn?.message} {...register('heightIn')} />
          </div>
        )}
        <Select label="Unit" options={availableUnitOptions(HEIGHT_UNIT_OPTIONS, heightUnit, settings)} {...heightUnitField} />
      </div>
    </div>
  );
}

const parseNumber = (v) => (v === '' || v === undefined || v === null || Number.isNaN(Number(v)) ? undefined : Number(v));

export function GoalFields({ form }) {
  const { register, watch, formState: { errors } } = form;
  const goal = watch('fitnessGoal');
  return (
    <div className="space-y-4">
      <Select
        label="Activity level"
        options={[{ value: '', label: 'Choose one' }, ...ACTIVITY_OPTIONS]}
        hint="Everyday movement plus exercise. Be honest rather than ambitious."
        error={errors.activityLevel?.message}
        {...register('activityLevel')}
      />
      <Select
        label="Main goal"
        options={[{ value: '', label: 'Choose one' }, ...GOAL_OPTIONS]}
        hint="Sets how your calorie and protein targets are adjusted."
        error={errors.fitnessGoal?.message}
        {...register('fitnessGoal')}
      />
      {goal === 'weight_management' && <Select label="Direction" options={DIRECTION_OPTIONS} {...register('weightDirection')} />}
      <Input label="Workouts per week (optional)" type="number" inputMode="numeric" error={errors.workoutsPerWeek?.message} {...register('workoutsPerWeek')} />
    </div>
  );
}

export function FoodFields({ form }) {
  const { register } = form;
  return (
    <fieldset>
      <legend className="text-sm font-medium text-ink">Dietary preferences (optional)</legend>
      <p className="mt-1 text-xs text-muted">Used to filter food suggestions. Choose any that apply.</p>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {DIET_OPTIONS.map(({ value, label }) => (
          <label key={value} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-card px-4 py-2.5 text-sm">
            <input type="checkbox" value={value} className="h-4 w-4 rounded border-line accent-brand-700" {...register('dietaryPreferences')} />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
