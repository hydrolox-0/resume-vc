import pool from "../config/db.js";
import { DEFAULT_USER_EMAIL, FIXED_USER_ID } from "../config/constants.js";

export async function initDb() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY,
        email TEXT
      );
      CREATE TABLE IF NOT EXISTS resumes (
        id UUID PRIMARY KEY,
        user_id UUID,
        title TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS branches (
        id UUID PRIMARY KEY,
        resume_id UUID,
        name TEXT,
        start_commit_id UUID NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS commits (
        id UUID PRIMARY KEY,
        resume_id UUID,
        branch_id UUID,
        parent_id UUID NULL,
        content TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    await client.query(
      "ALTER TABLE branches ADD COLUMN IF NOT EXISTS start_commit_id UUID NULL",
    );

    await client.query(
      "INSERT INTO users (id, email) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [FIXED_USER_ID, DEFAULT_USER_EMAIL],
    );

    console.log("Database initialized");
  } catch (error) {
    console.error("Error initializing DB", error);
  } finally {
    client.release();
  }
}
