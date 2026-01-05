const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const db = require('../database/db');
const config = require('../config.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('market')
        .setDescription('Ürünleri listele'),

    async execute(interaction) {
        const products = db.prepare('SELECT * FROM products').all();
        if (products.length === 0) return interaction.reply({ content: 'Market boş.', ephemeral: true });

        await interaction.reply({ content: '🔎 Ürünler listeleniyor...', ephemeral: true });

        for (const p of products) {
            const embed = new EmbedBuilder()
                .setTitle(`${config.emojis.logo} ${p.name}`)
                .setDescription(`${p.description}\n\n**Fiyat:** ${p.price}${config.bot.currency}\n**Stok:** ${p.stock}`)
                .setColor(config.colors.primary);

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId(`buy_${p.idx}`)
                    .setLabel('Sepete Ekle')
                    .setStyle(ButtonStyle.Success)
                    .setEmoji(config.emojis.cart)
                    .setDisabled(p.stock <= 0)
            );

            await interaction.channel.send({ embeds: [embed], components: [row] });
        }
    }
};
