import { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { startSession } from '../services/workoutLogService.js';
import { localDateKey } from '../utils/dates.js';

// Starts a workout (from a plan day, a saved workout, or blank) and opens the logging screen.
// Only one workout can be in progress, so if there already is one we simply resume it.
export function useStartWorkout() {
  const navigate = useNavigate();
  const [starting, setStarting] = useState(false);

  async function start(from) {
    setStarting(true);
    try {
      const session = await startSession(localDateKey(), from);
      navigate(`/log/${session.id}`);
    } catch (error) {
      if (error.code === 'SESSION_IN_PROGRESS' && error.details?.sessionId) {
        toast('You already have a workout in progress. Resuming it.');
        navigate(`/log/${error.details.sessionId}`);
      } else {
        toast.error(error.message);
        setStarting(false);
      }
    }
  }
  return { start, starting };
}
