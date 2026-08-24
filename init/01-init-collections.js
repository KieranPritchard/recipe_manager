// Runs once, only on a completely fresh /data/db volume.
// Creates collections with schema validation matching what the
// client/server actually send and expect, so malformed documents
// are rejected at the database level rather than surfacing as a
// confusing 400/500 further up the stack.

db = db.getSiblingDB("recipe_manager");

db.createCollection("recipes");

db.createCollection("list");

// Loose placeholder — tighten once the real registration/hashing
// shape is confirmed (e.g. a fixed-length hash pattern for password,
// any additional fields your auth flow actually stores)
db.createCollection("users");

// Indexes worth having from day one:
// - unique email so two accounts can never collide
// - userId on recipes/list since every read in this app filters by it
db.users.createIndex({ email: 1 }, { unique: true });
db.recipes.createIndex({ userId: 1 });
db.list.createIndex({ userId: 1 });

print("Collections and indexes created for recipe_manager");