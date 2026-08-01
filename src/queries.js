const { Client } = require("pg");
require("dotenv").config();

const DB_NAME = process.env.PGDATABASE || process.env.DB_NAME || "songs_db";
const DEFAULT_CONFIG = {
  host: process.env.PGHOST || "localhost",
  port: Number(process.env.PGPORT || 5432),
  user:
    process.env.PGUSER || process.env.DB_USER || process.env.USER || "postgres",
  password: process.env.PGPASSWORD || process.env.DB_PASSWORD || "",
};

async function connectToDatabase(databaseName = DB_NAME) {
  const client = new Client({
    ...DEFAULT_CONFIG,
    database: databaseName,
  });

  await client.connect();
  return client;
}

async function ensureDatabaseAndSchema() {
  const adminClient = await connectToDatabase("postgres");

  try {
    const { rows } = await adminClient.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [DB_NAME],
    );

    if (rows.length === 0) {
      await adminClient.query(`CREATE DATABASE ${DB_NAME}`);
    }
  } finally {
    await adminClient.end();
  }

  const client = await connectToDatabase(DB_NAME);

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS favorite_songs (
        id SERIAL PRIMARY KEY,
        song_name VARCHAR(100) NOT NULL,
        genre_name VARCHAR(50) NOT NULL
      );
    `);

    const countResult = await client.query(
      "SELECT COUNT(*)::int AS count FROM favorite_songs",
    );

    if (countResult.rows[0].count === 0) {
      await client.query(`
        INSERT INTO favorite_songs (song_name, genre_name)
        VALUES
          ('Wind Parade', 'Jazz'),
          ('Still Dreaming', 'Rap'),
          ('Candy Rain', 'R&B/Neo-Soul'),
          ('Evolution', 'House'),
          ('Last Last', 'Afrobeats'),
          ('Fuego en el 23', 'Salsa');
      `);
    }
  } finally {
    await client.end();
  }
}

async function getSongs() {
  const client = await connectToDatabase(DB_NAME);

  try {
    const { rows } = await client.query(
      "SELECT id, song_name, genre_name FROM favorite_songs ORDER BY id",
    );
    return rows;
  } finally {
    await client.end();
  }
}

async function addSong(songName, genreName) {
  const client = await connectToDatabase(DB_NAME);

  try {
    const { rows } = await client.query(
      "INSERT INTO favorite_songs (song_name, genre_name) VALUES ($1, $2) RETURNING id, song_name, genre_name",
      [songName, genreName],
    );
    return rows[0];
  } finally {
    await client.end();
  }
}

async function updateSong(songId, songName, genreName) {
  const client = await connectToDatabase(DB_NAME);

  try {
    const { rows } = await client.query(
      "UPDATE favorite_songs SET song_name = $1, genre_name = $2 WHERE id = $3 RETURNING id, song_name, genre_name",
      [songName, genreName, songId],
    );
    return rows[0];
  } finally {
    await client.end();
  }
}

async function deleteSong(songId) {
  const client = await connectToDatabase(DB_NAME);

  try {
    const { rows } = await client.query(
      "DELETE FROM favorite_songs WHERE id = $1 RETURNING id, song_name, genre_name",
      [songId],
    );
    return rows[0];
  } finally {
    await client.end();
  }
}

module.exports = {
  ensureDatabaseAndSchema,
  getSongs,
  addSong,
  updateSong,
  deleteSong,
};
