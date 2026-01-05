const { Client, GatewayIntentBits, Collection, REST, Routes, Partials } = require('discord.js');
const fs = require('fs');
const { getConfig, createEmbed } = require('./utils');
const db = require('./database');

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
const invites = new Map();

client.once('ready', async () => {
    const config = getConfig();
    const rest = new REST({ version: '10' }).setToken(config.bot.token);
    const commands = [];
    const commandFiles = fs.readdirSync('./commands').filter(file => file.endsWith('.js'));

    for (const file of commandFiles) {
        const command = require(`./commands/${file}`);
        client.commands.set(command.data.name, command);
        commands.push(command.data.toJSON());
    }

    await rest.put(Routes.applicationCommands(client.user.id), { body: commands });

    client.guilds.cache.forEach(async g => {
        const firstInvites = await g.invites.fetch();
        invites.set(g.id, new Map(firstInvites.map(i => [i.code, i.uses])));
    });

    console.log('Ecosystem Active');
});

client.on('guildMemberAdd', async member => {
    const config = getConfig();
    const newInvites = await member.guild.invites.fetch();
    const oldInvites = invites.get(member.guild.id);
    const invite = newInvites.find(i => i.uses > oldInvites.get(i.code));
    
    const accountAge = (Date.now() - member.user.createdTimestamp) / (1000 * 60 * 60 * 24);
    if (accountAge < config.settings.min_account_age_days) {
        await member.kick('Fake/Token Account Protection');
        return;
    }

    if (invite && invite.inviter) {
        db.prepare('INSERT OR IGNORE INTO users (user_id) VALUES (?)').run(invite.inviter.id);
        db.prepare('UPDATE users SET invites = invites + 1 WHERE user_id = ?').run(invite.inviter.id);
    }
    
    invites.set(member.guild.id, new Map(newInvites.map(i => [i.code, i.uses])));
});

const mainHandler = require('./events/mainHandler');
client.on('interactionCreate', (interaction) => {
    const config = getConfig();
    if (config.bot.maintenance && interaction.user.id !== config.bot.owner_id) {
        return interaction.reply({ content: '🛠️ Bot şu an bakımda.', ephemeral: true });
    }
    mainHandler(interaction, client);
});

client.login(getConfig().bot.token);
