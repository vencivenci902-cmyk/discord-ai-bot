require('dotenv').config();

const { Client, GatewayIntentBits } = require('discord.js');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// modelo estável que funciona no SDK atual
const model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash"
});

client.once('ready', () => {
  console.log(`Bot online: ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  try {
    if (message.author.bot) return;

    if (!message.mentions.has(client.user)) return;

    const prompt = message.content
      .replace(`<@${client.user.id}>`, '')
      .trim();

    if (!prompt) return message.reply("fala algo depois da menção");

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    await message.reply(text.slice(0, 1900));

  } catch (err) {
    console.error(err);
    message.reply("Erro ao falar com a IA.");
  }
});

client.login(process.env.DISCORD_TOKEN);
