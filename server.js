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

// ==== Arreglar __dirname en ES modules ====
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// =========================================

// 🔊 Tiempo máximo de reproducción para TODOS los sonidos (en segundos)
const MAX_SOUND_SECONDS = 7.5;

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

// ==== Comandos y botones ====

client.on(Events.InteractionCreate, async (interaction) => {
  // Slash command /buttons
  if (interaction.isChatInputCommand()) {
    if (interaction.commandName === "buttons") {
      const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("sound_heavy")
          .setLabel("Heavy Machine Gun")
          .setStyle(ButtonStyle.Primary),

        new ButtonBuilder()
          .setCustomId("sound_goku")
          .setLabel("Goku Eta Vaina E Seria")
          .setStyle(ButtonStyle.Primary),

        new ButtonBuilder()
          .setCustomId("sound_spiderman")
          .setLabel("spiderman-meme")
          .setStyle(ButtonStyle.Primary),

        new ButtonBuilder()
          .setCustomId("sound_3")
          .setLabel("Vine Boom 💥")
          .setStyle(ButtonStyle.Primary),

        new ButtonBuilder()
          .setCustomId("sound_4")
          .setLabel("Among Us 😳")
          .setStyle(ButtonStyle.Primary),
      );

      const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("sound_5")
          .setLabel("Metal Pipe 🧱")
          .setStyle(ButtonStyle.Primary),

        new ButtonBuilder()
          .setCustomId("sound_6")
          .setLabel("Windows Error 💻")
          .setStyle(ButtonStyle.Primary),

        new ButtonBuilder()
          .setCustomId("sound_7")
          .setLabel("Discord Join 🔔")
          .setStyle(ButtonStyle.Primary),

        new ButtonBuilder()
          .setCustomId("sound_8")
          .setLabel("Fart 😂")
          .setStyle(ButtonStyle.Primary),

        new ButtonBuilder()
          .setCustomId("sound_9")
          .setLabel("Wow! 😮")
          .setStyle(ButtonStyle.Primary),
      );

      await interaction.reply({
        content: "Aquí tienes 10 sonidos como botones:",
        components: [row1, row2],
      });
    }

    return; // Importante
  }

  // ==== CLICK A UN BOTÓN ====
  if (interaction.isButton()) {
    const id = interaction.customId;

    const member = interaction.member;
    const voiceChannel = member.voice?.channel;

    // Validar canal de voz
    if (!voiceChannel) {
      await interaction.reply({
        content: "❌ Debes estar en un canal de voz para reproducir el sonido.",
        ephemeral: true,
      });
      return;
    }

    // ==== HEAVY MACHINE GUN ====
    if (id === "sound_heavy") {
      const filePath = path.join(__dirname, "sounds", "heavy-machine-gun.mp3");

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
        content: "🎵 Reproduciendo **Heavy Machine Gun** 🔫...",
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

      return;
    }

    // ==== GOKU ETA VAINA E SERIA ====
    if (id === "sound_goku") {
      const filePath = path.join(
        __dirname,
        "sounds",
        "goku-eta-vaina-e-seria.mp3"
      );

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
        content: "🐉 Reproduciendo **Goku Eta Vaina E Seria**...",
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

      return;
    }

    // ==== SPIDERMAN MEME ====
    if (id === "sound_spiderman") {
      const filePath = path.join(
        __dirname,
        "sounds",
        "spiderman-meme-song.mp3"
      );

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
        content: "🕷️ Reproduciendo **Spiderman Meme Song**...",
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

      return;
    }

    // ==== RESTO (DEMO) ====
    const demos = {
      sound_3: "Vine Boom 💥",
      sound_4: "Among Us 😳",
      sound_5: "Metal Pipe 🧱",
      sound_6: "Windows Error 💻",
      sound_7: "Discord Join 🔔",
      sound_8: "Fart 😂",
      sound_9: "Wow! 😮",
    };

    if (demos[id]) {
      await interaction.reply({
        content: `Aquí sonaría **${demos[id]}** (demo)`,
        ephemeral: true,
      });
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
