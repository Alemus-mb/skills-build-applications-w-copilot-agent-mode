# Build and test a multi-tier application with GitHub Copilot

<img src="https://octodex.github.com/images/Professortocat_v2.png" align="right" height="200px" />

Hey Alemus-mb!

Mona here. I'm done preparing your exercise. Hope you enjoy! 💚

Remember, it's self-paced so feel free to take a break! ☕️

## OctoFit Tracker implementation

The application is implemented as three tiers:

- **Data:** Mongoose models validate users, teams, activities, and workouts. The seed script uses stable keys and upserts so reruns preserve unrelated MongoDB records.
- **API:** Express endpoints validate activity and team input, calculate team leaderboard totals, and suggest workouts based on a user's goal or recent activity.
- **Presentation:** React pages load activities, teams, leaderboard rankings, and workout suggestions through a shared API client, with accessible loading, empty, and error states.

Verification completed:

| Check | Result |
| --- | --- |
| `npm run test:data --prefix octofit-tracker/backend` | Passed (5 tests) |
| `npm run test:api --prefix octofit-tracker/backend` | Passed (4 tests) |
| `npm test --prefix octofit-tracker/frontend` | Passed (15 tests) |
| `npm run build --prefix octofit-tracker/backend` | Passed |
| `npm run build --prefix octofit-tracker/frontend` | Passed |

[![](https://img.shields.io/badge/Go%20to%20Exercise-%E2%86%92-1f883d?style=for-the-badge&logo=github&labelColor=197935)](https://github.com/Alemus-mb/skills-build-applications-w-copilot-agent-mode/issues/1)

