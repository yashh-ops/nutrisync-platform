import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { startSession } from '../services/workoutLogService.js';
import { localDateKey } from '../utils/dates.js';

// Starts a workout (from a plan day, a saved workout, or an empty one) and opens the logging screen.
//
// Only one workout can be in progress. The server enforces that with 409 SESSION_IN_PROGRESS and sends the id of the
// open one, so a second start is answered by resuming it, never by creating a duplicate. The ref makes a double tap
// a no-op even before React has re-rendered the disabled button (state alone updates a moment too late).
export function useStartWorkout() {
  const navigate = useNavigate();
  const [starting, setStarting] = useState(false);
  const inFlight = useRef(false);

  async function start(from) {
    if (inFlight.current) return;
    inFlight.current = true;
    setStarting(true);
    try {
      const session = await startSession(localDateKey(), from ?? { type: 'freeform' });
      navigate(`/log/${session.id}`);
    } catch (error) {
      if (error.code === 'SESSION_IN_PROGRESS' && error.details?.sessionId) {
        toast('You already have a workout in progress, so it is open again.');
        navigate(`/log/${error.details.sessionId}`);
      } else {
        toast.error(error.message);
        inFlight.current = false;
        setStarting(false);
      }
    }
  }
  return { start, starting };
}
