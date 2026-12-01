import { Types } from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

type ServiceError = Error & { status: number };
type ActivityInput = { userId: string; teamId: string; type: string; minutes: number };
type TeamInput = { name: string; mascot: string; members?: string[] };

function serviceError(message: string, status = 400): ServiceError {
  return Object.assign(new Error(message), { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requireObjectId(value: unknown, field: string): string {
  if (typeof value !== 'string' || !Types.ObjectId.isValid(value)) {
    throw serviceError(`${field} must be a valid ID`);
  }
  return value;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw serviceError('Activity details are required');

  const userId = requireObjectId(input.userId, 'userId');
  const teamId = requireObjectId(input.teamId, 'teamId');
  if (typeof input.type !== 'string' || !input.type.trim()) {
    throw serviceError('type is required');
  }
  if (typeof input.minutes !== 'number' || !Number.isInteger(input.minutes) || input.minutes < 1) {
    throw serviceError('minutes must be a positive whole number');
  }

  const [user, team] = await Promise.all([User.findById(userId), Team.findById(teamId)]);
  if (!user) throw serviceError('userId does not refer to an existing user');
  if (!team) throw serviceError('teamId does not refer to an existing team');

  return Activity.create({
    user: user._id,
    team: team._id,
    type: input.type.trim(),
    minutes: input.minutes,
    points: input.minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRecord(input)) throw serviceError('Team details are required');
  if (typeof input.name !== 'string' || !input.name.trim()) {
    throw serviceError('name is required');
  }
  if (typeof input.mascot !== 'string' || !input.mascot.trim()) {
    throw serviceError('mascot is required');
  }

  const rawMembers = input.members ?? [];
  if (!Array.isArray(rawMembers)) throw serviceError('members must be an array of user IDs');
  const members = rawMembers.map((member) => requireObjectId(member, 'member'));
  const existingMembers = await User.find({ _id: { $in: members } }).select('_id').lean();
  if (existingMembers.length !== new Set(members).size) {
    throw serviceError('Every member must refer to an existing user');
  }

  return Team.create({
    name: input.name.trim(),
    mascot: input.mascot.trim(),
    members,
  });
}

export async function getLeaderboard() {
  const [teams, totals] = await Promise.all([
    Team.find().select('name').lean(),
    Activity.aggregate<{ _id: Types.ObjectId; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const totalsByTeam = new Map(totals.map(({ _id, totalPoints }) => [_id.toString(), totalPoints]));
  return teams
    .map(({ _id, name }) => ({
      teamName: name,
      totalPoints: totalsByTeam.get(_id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((team, index) => ({ ...team, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) throw serviceError('No user found for that email address', 404);

  const workouts = await Workout.find().lean();
  const goalMatches = workouts.filter((workout) => workout.focus.toLowerCase() === user.fitnessGoal.toLowerCase());
  const latestActivity = goalMatches.length ? undefined : await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const focus = goalMatches.length ? user.fitnessGoal : latestActivity?.type;
  if (!focus) return [];

  const matchingWorkouts = goalMatches.length
    ? goalMatches
    : workouts.filter((workout) => workout.focus.toLowerCase() === focus.toLowerCase());
  const reason = goalMatches.length
    ? `Recommended to support your ${user.fitnessGoal} fitness goal.`
    : `Recommended based on your recent ${focus} activity.`;
  return matchingWorkouts.map((workout) => ({ ...workout, reason }));
}

export { User };
