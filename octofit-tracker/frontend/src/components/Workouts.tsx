import { useApiData } from '../hooks/useApiData.js';

type WorkoutSuggestion = { _id?: string; title: string; focus?: string; minutes?: number; reason: string };
type WorkoutResponse = { suggestions: WorkoutSuggestion[] };
const suggestedUserEmail = 'mona@example.com';

export default function Workouts() {
  const path = `/api/workouts/suggestions/${encodeURIComponent(suggestedUserEmail)}`;
  const { data, error, loading } = useApiData<WorkoutResponse>(path);
  return (
    <section>
      <h2>Workout suggestions</h2>
      {loading && <p role="status">Loading workout suggestions...</p>}
      {error && <p role="alert">Unable to load workout suggestions: {error}</p>}
      {data && data.suggestions.length === 0 && <p>No workout suggestions yet.</p>}
      {data && data.suggestions.length > 0 && (
        <ul className="list-group">
          {data.suggestions.map((suggestion, index) => (
            <li className="list-group-item" key={suggestion._id ?? `${suggestion.title}-${index}`}>
              <strong>{suggestion.title}</strong>
              {suggestion.focus && <> — Focus: {suggestion.focus}</>}
              {suggestion.minutes && <> ({suggestion.minutes} minutes)</>}
              <p className="mb-0">{suggestion.reason}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
