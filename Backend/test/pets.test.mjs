import assert from "node:assert/strict";
import { test, after } from "node:test";
import mongoose from "mongoose";
import app from "../src/app.ts";
import {
  preferences,
  profile,
  slugFor,
  saveProfile,
  prepareCatalog,
} from "../src/services/catalog.ts";
import { scorePet } from "../src/services/scoring.ts";
import Pet from "../src/models/pet.model.ts";
import { getMcpClient, closeMcpClient } from "../src/services/mcp.service.ts";
import { aiRecommendService } from "../src/services/aiRecommend.service.ts";

const bird = {
  species: "Bird",
  name: "Budgie",
  size: "Small",
  description: "Sample bird profile for tests.",
  color: "Green",
  lifeSpan: 8,
  activityLevel: "Moderate",
  maintenanceLevel: "Moderate",
  noiseLevel: "Moderate",
  sheddingLevel: "Low",
  apartmentFriendly: true,
  beginnerFriendly: false,
  childFriendly: false,
  climateSuitability: ["Moderate"],
};

test("all fields are optional, at least one is selected, and booleans are literal", () => {
  for (const input of [
    { size: "Small" },
    { beginnerFriendly: false },
    { climate: "Hot" },
  ])
    assert.equal(preferences.safeParse(input).success, true);
  for (const input of [
    {},
    { size: "Huge" },
    { beginnerFriendly: "false" },
    { unexpected: "Cat" },
  ])
    assert.equal(preferences.safeParse(input).success, false);
});
test("score uses only selected preferences and respects capacity and explicit no", () => {
  assert.equal(scorePet(bird, { size: "Small" }).compatibilityScore, 100);
  assert.equal(
    scorePet(bird, { beginnerFriendly: false }).compatibilityScore,
    100
  );
  assert.equal(scorePet(bird, { beginnerFriendly: true }), null);
  assert.equal(scorePet(bird, { maintenanceLevel: "Low" }), null);
  assert.equal(scorePet(bird, { climate: "Cold" }), null);
  assert.equal(
    scorePet(bird, { species: "Bird", activityLevel: "Low" })
      .compatibilityScore,
    75
  );
  assert.equal(scorePet(bird, {}), null);
});
test("aliases, case and whitespace share a species identity; malformed discoveries fail", () => {
  for (const name of [" Budgie ", "BUDGERIGAR", "common parakeet"])
    assert.equal(slugFor(name, "Bird"), "budgerigar");
  assert.equal(slugFor(" GOLDEN   retriever ", "Dog"), "golden-retriever");
  assert.equal(profile.safeParse(bird).success, true);
  assert.equal(profile.safeParse({ ...bird, lifeSpan: -1 }).success, false);
  assert.equal(
    profile.safeParse({ ...bird, image: "invented URL" }).success,
    false
  );
});
test("controllers reject invalid requests before touching Mongo or Groq", async () => {
  const { createPetController, recommendPetsController, searchPetsController } =
    await import("../src/controller/pet.controller.ts");
  const { aiRecommendController } = await import(
    "../src/controller/aiRecommend.controller.ts"
  );
  const { testMcpController } = await import(
    "../src/controller/test-mcp.controller.ts"
  );
  for (const [handler, status] of [
    [createPetController, 403],
    [recommendPetsController, 400],
    [aiRecommendController, 400],
    [testMcpController, 400],
    [searchPetsController, 400],
  ]) {
    const req = {
      body: {},
      query: { beginnerFriendly: "maybe" },
      get: () => undefined,
    };
    const res = {
      status(code) {
        assert.equal(code, status);
        return this;
      },
      json(body) {
        assert.equal(body.success, false);
        return body;
      },
    };
    assert.equal((await handler(req, res)).success, false);
  }
});
test("MCP reuses the child process and reports unavailable API tools", async () => {
  process.env.PET_API_URL = "http://127.0.0.1:1";
  const [a, b] = await Promise.all([getMcpClient(), getMcpClient()]);
  assert.equal(a, b);
  const list = await a.listTools();
  assert.deepEqual(list.tools.map((t) => t.name).sort(), [
    "getAllPets",
    "getPetById",
    "recommendPets",
    "searchPets",
  ]);
  assert.equal(
    (await a.callTool({ name: "recommendPets", arguments: { size: "Small" } }))
      .isError,
    true
  );
});
after(closeMcpClient);

// A unique test database is created only when a dedicated test connection is supplied.
test(
  "Mongo migration, concurrent inserts, catalog search and Groq outage",
  { skip: !process.env.MYPET_TEST_MONGO_URI },
  async () => {
    const dbName = "mypet_test_" + new mongoose.Types.ObjectId().toString();
    await mongoose.connect(process.env.MYPET_TEST_MONGO_URI, { dbName });
    const server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    try {
      await Pet.collection.insertOne({ ...bird, name: "Legacy finch" });
      await prepareCatalog();
      assert.equal(
        (await Pet.findOne({ name: "Legacy finch" })).slug,
        "legacy-finch"
      );
      const saved = await Promise.all(
        ["Budgie", "Budgerigar", " BUDGIE "].map((name) =>
          saveProfile({ ...bird, name }, "AI")
        )
      );
      assert.equal(new Set(saved.map((s) => String(s.pet._id))).size, 1);
      assert.equal(saved.filter((s) => s.inserted).length, 1);
      const first = saved[0].pet;
      await saveProfile(
        { ...bird, name: "Budgie", description: "Alternate AI description." },
        "AI"
      );
      assert.equal(
        (await Pet.findById(first._id)).description,
        first.description
      );
      const base = "http://127.0.0.1:" + server.address().port;
      assert.equal(
        (
          await (
            await fetch(
              base + "/api/pets/search?name=Budgie&beginnerFriendly=false"
            )
          ).json()
        ).count,
        1
      );
      delete process.env.GROQ_API_KEY;
      const result = await aiRecommendService({ size: "Small" });
      assert.equal(result.recommendations.length, 2);
      assert.equal(result.recommendations[0].explanationSource, "Rules");
    } finally {
      await new Promise((resolve) => server.close(resolve));
      assert.equal(mongoose.connection.name, dbName);
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
  }
);
test("discovery reuses persisted IDs and falls back when Groq returns invalid JSON", async (t) => {
  const rows = [];
  const previousKey = process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY = "offline-test";
  t.after(() => {
    if (previousKey === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = previousKey;
  });
  t.mock.method(Pet, "find", () => ({
    select() {
      return this;
    },
    limit() {
      return this;
    },
    lean: async () => rows,
  }));
  t.mock.method(Pet, "countDocuments", async () => rows.length);
  t.mock.method(Pet, "findOneAndUpdate", async (key, update, options) => {
    assert.equal(options.upsert, true);
    assert.ok(update.$setOnInsert);
    const existing = rows.find(
      (row) => row.slug === key.slug && row.species === key.species
    );
    if (existing) return { value: existing, lastErrorObject: {} };
    const row = {
      ...update.$setOnInsert,
      _id: String(new mongoose.Types.ObjectId()),
    };
    rows.push(row);
    return { value: row, lastErrorObject: { upserted: row._id } };
  });
  let invalid = false;
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    const call = JSON.parse(options.body);
    const discovery = call.messages[0].content.includes("Suggest up to two");
    const content = invalid
      ? "invalid"
      : JSON.stringify(
          discovery
            ? {
                pets: [
                  bird,
                  { ...bird, name: "Not a valid profile", lifeSpan: -1 },
                ],
              }
            : {
                summary: "Matches your size preference.",
                finalAdvice: "Meet your pet first.",
                notes: [
                  {
                    id: rows[0]._id,
                    explanation: "A small bird.",
                    advantages: ["Small size"],
                    challenges: ["Daily care"],
                  },
                ],
              }
        );
    return Response.json({ choices: [{ message: { content } }] });
  });
  const first = await aiRecommendService({ size: "Small" });
  assert.equal(first.recommendations.length, 1);
  assert.equal(first.recommendations[0].isNewlyDiscovered, true);
  assert.equal(first.recommendations[0].explanationSource, "AI");
  const second = await aiRecommendService({ size: "Small" });
  assert.equal(
    second.recommendations[0].pet._id,
    first.recommendations[0].pet._id
  );
  assert.equal(second.recommendations[0].isNewlyDiscovered, false);
  assert.equal(rows.length, 1);
  invalid = true;
  const fallback = await aiRecommendService({ size: "Small" });
  assert.equal(fallback.recommendations[0].explanationSource, "Rules");
  assert.equal(fallback.recommendations[0].compatibilityScore, 100);
});
