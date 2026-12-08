export const MUSCLE_LABELS = {
  chest: 'Chest', back: 'Back', shoulders: 'Shoulders', biceps: 'Biceps', triceps: 'Triceps', core: 'Core',
  glutes: 'Glutes', quads: 'Quads', hamstrings: 'Hamstrings', calves: 'Calves', full_body: 'Full body',
};
export const EQUIPMENT_LABELS = {
  none: 'No equipment', dumbbell: 'Dumbbell', barbell: 'Barbell', kettlebell: 'Kettlebell', bench: 'Bench',
  pull_up_bar: 'Pull-up bar', resistance_band: 'Resistance band', cardio_machine: 'Cardio machine',
};
export const DIFFICULTY_LABELS = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
export const CATEGORY_LABELS = { strength: 'Strength', core: 'Core', cardio: 'Cardio', mobility: 'Mobility' };
export const GOAL_LABELS = { general_fitness: 'General fitness', strength: 'Strength', muscle_building: 'Muscle building', endurance: 'Endurance' };
export const MEASUREMENT_LABELS = {
  reps: 'Repetitions (bodyweight)', weight_reps: 'Weight and repetitions', time: 'Time', distance: 'Distance',
};

export const toOptions = (labels, allLabel) => [...(allLabel ? [{ value: '', label: allLabel }] : []), ...Object.entries(labels).map(([value, label]) => ({ value, label }))];

export const SAFETY_NOTE = 'Move within your comfort level and stop if something hurts. If you are new to exercise, are pregnant, or have an injury or medical condition, check with a doctor or qualified coach first.';
