const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('../database/db');
const config = require('../config.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stock')
        .setDescription('Tüm ürünlerin stok durumunu listeler'),

    async execute(interaction) {
        const products = db.prepare('SELECT name, stock, idx FROM products').all();
        if (products.length === 0) return interaction.reply({ content: 'Market boş.', ephemeral: true });

        const embed = new EmbedBuilder()
            .setTitle(`${config.emojis.logo} Güncel Stok Listesi`)
            .setColor(config.colors.primary)
            .setTimestamp();

        const stockList = products.map(p => `\`[${p.idx}]\` **${p.name}**: ${p.stock > 0 ? p.stock : '❌ Tükendi'}`).join('\n');
        embed.setDescription(stockList);

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};
