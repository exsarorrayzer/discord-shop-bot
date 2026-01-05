const { EmbedBuilder } = require('discord.js');
const fs = require('fs');

const getConfig = () => JSON.parse(fs.readFileSync('./config.json', 'utf8'));

const createEmbed = (title, description, colorType = 'primary') => {
    const config = getConfig();
    return new EmbedBuilder()
        .setTitle(`${config.emojis.logo} ${title}`)
        .setDescription(description)
        .setColor(config.colors[colorType] || config.colors.primary)
        .setTimestamp()
        .setFooter({ text: "Exclusive Ecosystem" });
};

module.exports = { getConfig, createEmbed };
