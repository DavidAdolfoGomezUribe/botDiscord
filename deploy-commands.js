import { REST, Routes } from "discord.js";
import "dotenv/config";

const commands = [
  {
    name: "buttons",
    description: "Muestra un botón para reproducir un sonido en voz",
  },
];

const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

async function main() {
  try {
    console.log("⏳ Registrando comandos...");

    await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID),
      { body: commands }
    );

    console.log("✅ Comandos registrados.");
  } catch (error) {
    console.error(error);
  }
}

main();
