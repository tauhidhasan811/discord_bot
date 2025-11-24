import { REST, Routes } from 'discord.js';
import { TOKEN } from './config.js';
import OpenAI from "openai";

// Create OpenAI client
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY // use your environment variable or config
});

const commands = [
  {
    name: 'ping',
    description: 'Replies with Pong!',
  },
];

// Wrap everything in an async IIFE
(async () => {
  try {
    // --- OpenAI example ---
    const response = await client.responses.create({
      model: "gpt-4o-mini", // use a valid model like "gpt-4o-mini" or "gpt-4o"
      input: "Write a short bedtime story about a unicorn.",
    });

    console.log("AI response:", response.output[0].content[0].text);

    // --- Discord command registration ---
    const rest = new REST({ version: '10' }).setToken(TOKEN);

    console.log('Started refreshing application (/) commands.');

    await rest.put(
      Routes.applicationCommands('1434031679567298693'),
      { body: commands }
    );

    console.log('Successfully reloaded application (/) commands.');
  } catch (error) {
    console.error("Error:", error);
  }
})();
