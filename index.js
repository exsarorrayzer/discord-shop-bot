const { Client, GatewayIntentBits, Collection, REST, Routes, Partials } = require('discord.js');
const fs = require('fs');
const path = require('path');
const config = require('./config.json');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildInvites,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.MessageContent
    ],
    partials: [Partials.Channel, Partials.Message]
});

client.commands = new Collection();
const commands = [];

const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const command = require(`./commands/${file}`);
    client.commands.set(command.data.name, command);
    commands.push(command.data.toJSON());
}

client.once('ready', async () => {
    const rest = new REST({ version: '10' }).setToken(config.bot.token);
    try {
        await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
    } catch (error) {
        console.error(error);
    }
    console.log(`${client.user.tag} Online`);
});

client.on('interactionCreate', async (interaction) => {
    const currentConfig = JSON.parse(fs.readFileSync('./config.json', 'utf8'));
    if (currentConfig.bot.maintenance && interaction.user.id !== currentConfig.bot.owner_id) {
        return interaction.reply({ content: '🛠️ Bakım modundayız.', ephemeral: true });
    }

    if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);
        if (!command) return;
        try { await command.execute(interaction); } catch (e) { console.error(e); }
    }

    if (interaction.isButton() || interaction.isModalSubmit()) {
        const buttonHandler = require('./events/buttonHandler');
        const adminActions = require('./events/adminActions');
        const cartHandler = require('./events/cartHandler');

        await buttonHandler(interaction, client);
        await adminActions(interaction, client);
        await cartHandler(interaction, client);
    }
});

client.login(config.bot.token);
