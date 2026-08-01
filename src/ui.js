const inquirer = require("inquirer");

async function promptForMainAction() {
  return inquirer.prompt([
    {
      type: "list",
      name: "action",
      message: "What would you like to do?",
      choices: [
        { name: "View all songs", value: "view" },
        { name: "Add a song", value: "add" },
        { name: "Update a song", value: "update" },
        { name: "Delete a song", value: "delete" },
        { name: "Exit", value: "exit" },
      ],
    },
  ]);
}

async function promptForSong() {
  return inquirer.prompt([
    {
      type: "input",
      name: "songName",
      message: "Enter the song name:",
    },
    {
      type: "input",
      name: "genreName",
      message: "Enter the genre:",
    },
  ]);
}

async function promptForSongSelection(songs) {
  if (songs.length === 0) {
    console.log("No songs found yet.");
    return null;
  }

  const { songId } = await inquirer.prompt([
    {
      type: "list",
      name: "songId",
      message: "Choose a song:",
      choices: songs.map((song) => ({
        name: `${song.song_name} (${song.genre_name})`,
        value: song.id,
      })),
    },
  ]);

  return songId;
}

module.exports = {
  promptForMainAction,
  promptForSong,
  promptForSongSelection,
};
