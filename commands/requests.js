const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');
const db = require('../database/db');
const config = require('../config.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('requests')
        .setDescription('Talepleri yönet')
        .addUserOption(o => o.setName('user').setRequired(true).setDescription('Müşteri')),

    async execute(interaction) {
        const target = interaction.options.getUser('user');
        const cart = db.prepare('SELECT * FROM carts WHERE user_id = ?').get(target.id);

        if (!cart) return interaction.reply({ content: 'Aktif sepet yok.', ephemeral: true });

        const embed = new EmbedBuilder()
            .setTitle('Talep Yönetimi')
            .setDescription(`**Müşteri:** ${target.tag}\n**Ürünler:** ${JSON.parse(cart.items).join(', ')}`)
            .setColor(config.colors.primary);

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`admin_deliver_${target.id}`).setLabel('Teslim Et').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId(`admin_deny_${target.id}`).setLabel('Reddet').setStyle(ButtonStyle.Danger)
        );

        await interaction.reply({ embeds: [embed], components: [row] });
    }
};
