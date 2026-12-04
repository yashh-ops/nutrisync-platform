import { z } from 'zod';

export const exerciseFormSchema = z.object({
  name: z.string().trim().min(2, 'Enter a name').max(100, 'Use at most 100 characters'),
  description: z.string().trim().max(600, 'Use at most 600 characters'),
  category: z.enum(['strength', 'core', 'cardio', 'mobility']),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  measurementType: z.enum(['reps', 'weight_reps', 'time', 'distance']),
  muscleGroups: z.array(z.string()).min(1, 'Choose at least one muscle group').max(5, 'Choose at most 5'),
  equipment: z.array(z.string()).min(1, 'Choose at least one (or "No equipment")').max(4, 'Choose at most 4'),
  instructions: z.array(z.object({ text: z.string().trim().min(1, 'Write the step or remove it').max(400, 'Use at most 400 characters') })).min(1, 'Add at least one step').max(15, 'Use at most 15 steps'),
  mediaUrl: z.string().trim().max(500).refine((url) => url === '' || /^https:\/\/\S+$/i.test(url), 'Use a link that starts with https://'),
});

export const emptyExercise = {
  name: '', description: '', category: 'strength', difficulty: 'beginner', measurementType: 'reps',
  muscleGroups: [], equipment: [], instructions: [{ text: '' }], mediaUrl: '',
};

export const exerciseToForm = (e) => ({
  name: e.name, description: e.description ?? '', category: e.category, difficulty: e.difficulty, measurementType: e.measurementType,
  muscleGroups: e.muscleGroups, equipment: e.equipment, instructions: e.instructions.map((text) => ({ text })), mediaUrl: e.mediaUrl ?? '',
});

export const formToBody = (v) => ({
  name: v.name, description: v.description, category: v.category, difficulty: v.difficulty, measurementType: v.measurementType,
  muscleGroups: v.muscleGroups, equipment: v.equipment, instructions: v.instructions.map((s) => s.text), mediaUrl: v.mediaUrl,
});
