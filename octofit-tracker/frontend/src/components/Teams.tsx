import { useApiData } from '../hooks/useApiData.js';

type Team = { _id?: string; name: string; mascot?: string; members?: string[] };
type TeamResponse = { teams: Team[] };

export default function Teams() {
  const { data, error, loading } = useApiData<TeamResponse>('/api/teams');
  return (
    <section>
      <h2>Teams</h2>
      {loading && <p role="status">Loading teams...</p>}
      {error && <p role="alert">Unable to load teams: {error}</p>}
      {data && data.teams.length === 0 && <p>No teams yet.</p>}
      {data && data.teams.length > 0 && (
        <ul className="list-group">
          {data.teams.map((team, index) => (
            <li className="list-group-item" key={team._id ?? `${team.name}-${index}`}>
              <strong>{team.name}</strong>
              {team.mascot && <> — Mascot: {team.mascot}</>}
              <span> ({team.members?.length ?? 0} members)</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
