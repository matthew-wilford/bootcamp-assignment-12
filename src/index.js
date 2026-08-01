const {
  ensureDatabaseAndSchema,
  getSongs,
  addSong,
  updateSong,
  deleteSong,
} = require("./queries");
const {
  promptForMainAction,
  promptForSong,
  promptForSongSelection,
} = require("./ui");

async function showMenu() {
  while (true) {
    const { action } = await promptForMainAction();

    if (action === "view") {
      const songs = await getSongs();
      console.table(songs);
    }

    if (action === "add") {
      const { songName, genreName } = await promptForSong();
      const newSong = await addSong(songName, genreName);
      console.log(`Added: ${newSong.song_name} (${newSong.genre_name})`);
    }

    if (action === "update") {
      const songs = await getSongs();
      const songId = await promptForSongSelection(songs);
      if (!songId) {
        continue;
      }

      const { songName, genreName } = await promptForSong();
      const updatedSong = await updateSong(songId, songName, genreName);
      console.log(
        `Updated: ${updatedSong.song_name} (${updatedSong.genre_name})`,
      );
    }

    if (action === "delete") {
      const songs = await getSongs();
      const songId = await promptForSongSelection(songs);
      if (!songId) {
        continue;
      }

      const deletedSong = await deleteSong(songId);
      console.log(
        `Deleted: ${deletedSong.song_name} (${deletedSong.genre_name})`,
      );
    }

    if (action === "exit") {
      console.log("Goodbye!");
      return;
    }
  }
}

async function main() {
  process.on("SIGINT", () => {
    console.log("\nGoodbye!");
    process.exit(0);
  });

  if (!process.stdin.isTTY) {
    console.log("Run this app in an interactive terminal to use the menu.");
    return;
  }

  try {
    if (process.argv.includes("--init")) {
      await ensureDatabaseAndSchema();
      console.log("Database initialized successfully.");
      return;
    }

    console.log("Initializing the songs database...");
    await ensureDatabaseAndSchema();
    console.log("Connected to PostgreSQL.");
    await showMenu();
  } catch (error) {
    console.error("Unable to start the app:", error.message);
    process.exit(1);
  }
}

main();
