## Rules from corrections

- Always render seat plan rows on a single line, regardless of how many columns an event has.

## Verification commands
- npm test, npm run typecheck and npm run lint must all pass on the branch before reporting a task as done.

## Release pattern
- On "release": create a version-X.Y.Z branch, wait for the "Vercel" check to pass, merge with a merge commit, then check the live site.

## Database
- Any change to src/lib/db/postgres.ts needs a Neon Postgres run before release. The URL is in .env.test.local. The test database gets wiped.

## Data and files
- Test on a copy of the data, never on .data/.
- Never commit Pixel-Art-Role-Avatars-HD/.

## Patch notes
- Artifact: "Judge Queue Updates" — https://claude.ai/artifact/PsTGuorF4B8Ku3Zww8jYeF
