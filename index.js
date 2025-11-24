/*import { Client, Events, GatewayIntentBits } from 'discord.js';
import { TOKEN } from './config.js'; 


const client = new Client({ intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages, 
    GatewayIntentBits.MessageContent
    ] 
});

client.on(Events.ClientReady, readyClient => {
  console.log(`Logged in as ${readyClient.user.tag}!`);
});
client.on('messageCreate', (message) =>
{
    if(message.author.bot) return;
    message.reply(
        {
            content : "Boss replying"
        }
    );
    //console.log(message.content);
});

client.login(TOKEN);


import { Client, Events, GatewayIntentBits } from 'discord.js';
import { TOKEN } from './config.js'; 
import OpenAI from "openai";

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // set this in .env
});

const client = new Client({ intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages, 
    GatewayIntentBits.MessageContent
    ] 
});

client.on(Events.ClientReady, readyClient => {
  console.log(`Logged in as ${readyClient.user.tag}!`);
});

client.on('messageCreate', async (message) =>
{
    if(message.author.bot) return;

    try {
        const response = await ai.responses.create({
            model: "gpt-4o-mini",
            input: message.content
        });

        const replyText = response.output[0].content[0].text || "I couldn’t generate a response.";

        await message.reply({ content: replyText });

    } catch (error) {
        console.error("GPT Error:", error);
        await message.reply({ content: "Sorry boss, something went wrong with AI." });
    }
});

client.login(TOKEN);
*/
import { Client, Events, GatewayIntentBits } from 'discord.js';
import { TOKEN } from './config.js'; 
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.once(Events.ClientReady, readyClient => {
  console.log(`✅ Logged in as ${readyClient.user.tag}!`);
});

// 🧠 Store conversation history per channel
const conversationHistory = new Map();

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  // ✅ Only respond if the bot is mentioned
  if (!message.mentions.users.has(client.user.id)) return;

  try {
    const channelId = message.channel.id;

    // 🧩 Remove mention from message
    const userMessage = message.content.replace(`<@${client.user.id}>`, "").trim();

    // 🧠 Retrieve previous 10 exchanges
    const history = conversationHistory.get(channelId) || [];

    // Create conversation context string
    const context = history
      .map(
        (entry) => `User: ${entry.user}\nBot: ${entry.bot}`
      )
      .join("\n\n");

    // Combine context with new user message
    const fullInput = `
You are a friendly Discord chatbot named "tauhidhasan.sluBot".
Always reply with 30–50 words unless the user gives specific instructions.
Here’s the recent conversation:
${context}

User: ${userMessage}
`;

    const response = await ai.responses.create({
      model: "gpt-4o-mini",
      input: fullInput,
    });

    const replyText = response.output?.[0]?.content?.[0]?.text || "I couldn’t generate a response.";

    // 💾 Save message and bot reply to history
    history.push({ user: userMessage, bot: replyText });
    if (history.length > 10) history.shift(); // keep only last 10
    conversationHistory.set(channelId, history);

    await message.reply({ content: replyText });

  } catch (error) {
    console.error("❌ GPT Error:", error);
    await message.reply({ content: "Sorry boss, something went wrong with AI." });
  }
});

client.login(TOKEN);
