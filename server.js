import {
  Client,
  GatewayIntentBits,
  Events,
  ButtonBuilder,
  ButtonStyle,
  ActionRowBuilder,
} from "discord.js";

import {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  AudioPlayerStatus,
} from "@discordjs/voice";

import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";

// ==== Arreglar __dirname en ES modules ====
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// =========================================

// 🔊 Tiempo máximo de reproducción para TODOS los sonidos (en segundos)
const MAX_SOUND_SECONDS = 8;

// 📂 Carpeta de sonidos
const SOUNDS_DIR = path.join(__dirname, "sounds");

// 🔠 Helper: generar un id y un label bonito a partir del nombre del archivo
function buildSoundInfo(fileName) {
  const parsed = path.parse(fileName); // { name, ext }
  const id = parsed.name.toLowerCase().replace(/\s+/g, "-"); // solo por si acaso
  const label = parsed.name
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase()); // capitalizar

  return { id, file: fileName, label };
}

// 🔄 Cargar sonidos desde la carpeta
function loadSounds() {
  if (!fs.existsSync(SOUNDS_DIR)) {
    fs.mkdirSync(SOUNDS_DIR, { recursive: true });
  }

  const files = fs.readdirSync(SOUNDS_DIR).filter((f) => f.endsWith(".mp3"));

  const sounds = files.map(buildSoundInfo);

  console.log("Sonidos cargados:", sounds.map((s) => s.file));
  return sounds;
}

// 🧾 Lista de sonidos en memoria
let sounds = loadSounds();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates, // importante para voz
  ],
});

client.once(Events.ClientReady, (c) => {
  console.log(`Bot conectado como: ${c.user.tag}`);
});

// 🎧 Helper genérico para reproducir cualquier sonido
async function playSound(interaction, sound) {
  const member = interaction.member;
  const voiceChannel = member.voice?.channel;

  if (!voiceChannel) {
    await interaction.reply({
      content: "❌ Debes estar en un canal de voz para reproducir el sonido.",
      ephemeral: true,
    });
    return;
  }

  const filePath = path.join(SOUNDS_DIR, sound.file);

  const connection = joinVoiceChannel({
    channelId: voiceChannel.id,
    guildId: voiceChannel.guild.id,
    adapterCreator: voiceChannel.guild.voiceAdapterCreator,
    selfDeaf: false,
  });

  const player = createAudioPlayer();
  const resource = createAudioResource(filePath);

  player.play(resource);
  connection.subscribe(player);

  await interaction.reply({
    content: `🎵 Reproduciendo **${sound.label}**...`,
    ephemeral: true,
  });

  // ⏱ límite global
  const timeout = setTimeout(() => {
    player.stop();
    connection.destroy();
  }, MAX_SOUND_SECONDS * 1000);

  player.on(AudioPlayerStatus.Idle, () => {
    clearTimeout(timeout);
    connection.destroy();
  });
}

// ==== Comandos y botones ====
client.on(Events.InteractionCreate, async (interaction) => {
  // Slash command /buttons
  if (interaction.isChatInputCommand()) {
    if (interaction.commandName === "buttons") {
      if (!sounds.length) {
        await interaction.reply({
          content: "No hay sonidos en la carpeta `sounds/` 😢",
          ephemeral: true,
        });
        return;
      }

      // Discord permite máximo 5 botones por fila y 25 por mensaje
      const maxButtons = 25;
      const limitedSounds = sounds.slice(0, maxButtons);

      const rows = [];
      for (let i = 0; i < limitedSounds.length; i += 5) {
        const slice = limitedSounds.slice(i, i + 5);

        const row = new ActionRowBuilder().addComponents(
          ...slice.map((sound) =>
            new ButtonBuilder()
              .setCustomId(`sound:${sound.id}`)
              .setLabel(sound.label)
              .setStyle(ButtonStyle.Primary)
          )
        );

        rows.push(row);
      }

      await interaction.reply({
        content: "Aquí tienes los sonidos disponibles:",
        components: rows,
      });
    }

    return; // Importante
  }

  // ==== CLICK A UN BOTÓN ====
  if (interaction.isButton()) {
    const id = interaction.customId;

    // Esperamos IDs del tipo "sound:slug"
    if (!id.startsWith("sound:")) return;

    const slug = id.replace("sound:", "");

    const sound = sounds.find((s) => s.id === slug);

    if (!sound) {
      await interaction.reply({
        content: "❌ No encontré ese sonido. Tal vez fue borrado.",
        ephemeral: true,
      });
      return;
    }

    await playSound(interaction, sound);
  }
});

client.login(process.env.DISCORD_TOKEN);
