# myPet

A single-page pet finder built with React, TypeScript, Vite and Tailwind. Visitors can browse the MongoDB catalog, select any of ten optional preferences, compare up to five matches and open a full profile. The catalog refreshes after a recommendation request.

## Local setup

Use Node.js 24 and npm. From the project root, install each package once.

```sh
npm ci --prefix Backend
npm ci --prefix mcp_server
npm ci --prefix frontend
```

Create `Backend/.env` using `Backend/.env.example` if you do not already have one. Set `MONGO_URI` to your local MongoDB or Atlas database. Atlas requires your computer to have network access to the cluster. Add `GROQ_API_KEY` for AI discovery and explanations. An empty database with AI disabled will show an empty collection.

Start the API and UI in separate terminals.

```sh
cd Backend
npm run dev
```

```sh
cd frontend
npm run dev
```

Open http://localhost:5173. Vite prints the actual port. The STDIO MCP child starts on demand inside the backend. Install the MCP package even if you only start the other two applications.

## Configuration

| Setting | Location | Purpose |
| --- | --- | --- |
| MONGO_URI | Backend | Required MongoDB connection URI including database name |
| PORT | Backend | API port, default 3000 |
| GROQ_API_KEY, GROQ_MODEL | Backend | Optional discovery and explanations, default model openai/gpt-oss-120b |
| FRONTEND_ORIGINS | Backend | Comma-separated allowed frontend origins |
| PET_ADMIN_KEY | Backend | Optional service key for manual catalog imports |
| PET_API_URL | MCP | Express origin; backend supplies this when launching its child |
| VITE_API_BASE_URL | frontend | API origin, default http://localhost:3000 |

## Recommendation flow

Express validates the selected fields with Zod. Species, climate, boolean requirements and maximum maintenance constrain eligibility. Each selected preference has equal weight. Adjacent activity levels earn half credit. Shedding and noise represent maximum tolerances. Pets need at least 65% to appear. Scores describe agreement with selected attributes. Individual animals can differ.

Groq can propose up to two additional profiles per request. The backend validates each profile, checks eligibility and performs an atomic insert-or-reuse operation. It then ranks the catalog and asks for explanations tied to the returned IDs. Invalid responses, missing credentials and service outages use catalog-based explanations. All ID, score and persistence decisions stay in the API. Preferences are transient.

The single pets collection has a unique compound index on species and canonical slug. Startup checks existing records for canonical collisions before backfilling slugs and creating the index. A collision stops startup with the affected IDs. Review those records and restart. Existing descriptions, images and verification status are preserved. Budgie, Budgerigar and Common Parakeet share one canonical bird ID. Other synonyms can require review.

## API

| Method | Path | Behavior |
| --- | --- | --- |
| GET | /health | API health |
| GET | /api/pets | Full catalog |
| GET | /api/pets/search | Name, color and trait filters. For climate use climateSuitability. |
| GET | /api/pets/:id | Pet profile |
| POST | /api/pets/recommend | Deterministic ranked matches |
| POST | /api/aiRecommend/recommendByAi | Discover, save, rank and explain |
| POST | /api/pets/create | Manual insert or reuse with x-admin-key and PET_ADMIN_KEY |
| POST | /api/mcp/test | Run recommendPets over STDIO with direct fallback |
| POST | /api/ai/ask | Existing rate-limited Groq prompt endpoint |

Send a JSON body such as `{"size":"Small","beginnerFriendly":false}` to either recommendation endpoint. Omit unselected fields. The hybrid endpoint returns `data.summary`, `data.finalAdvice` and `data.recommendations`. Each match includes the full persisted pet, score, reasons, concerns, explanation source, advantages, challenges and discovery flag.

MCP exposes recommendPets, getAllPets, searchPets and getPetById through the existing REST API. External STDIO clients can run `node --import tsx src/index.ts` with the working directory set to mcp_server and PET_API_URL set to the Express origin. The MCP recommendation tool uses the deterministic endpoint to avoid recursion.

## Checks and production builds

```sh
npm test --prefix Backend
npm run build --prefix Backend
npm run build --prefix mcp_server
npm run build --prefix frontend
npm run lint --prefix frontend
```

The database integration test runs when MYPET_TEST_MONGO_URI is supplied. It creates and removes its own uniquely named test database. Keep the MCP directory beside Backend when running the built API with npm start. Serve frontend/dist as static files.

## MVP limits

The explorer filters the fetched catalog in memory and displays twelve pets at a time. AI discovery stops at 500 AI profiles. The rate limiter and insertion queue assume a single API instance. AI-generated profiles remain unverified until reviewed. Existing breed photographs take precedence. Missing images use labeled species portraits from Pexels, with a text fallback if the image host is unavailable.
