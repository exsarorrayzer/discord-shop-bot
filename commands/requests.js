const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database/db');
const fs = require('fs');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('requests')
        .setDescription('Aktif talebi yönetir')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addUserOption(o => o.setName('user').setDescription('Müşteri').setRequired(true)),

    async execute(interaction) {
        const config = JSON.parse(fs.readFileSync('./config.json', 'utf8'));
        const target = interaction.options.getUser('user');
        
        const cart = db.prepare('SELECT * FROM carts WHERE user_id = ?').get(target.id);

        if (!cart) {
            return interaction.reply({ content: `❌ **${target.tag}** adına aktif bir sepet veya talep bulunamadı.`, ephemeral: true });
        }

        const embed = new EmbedBuilder()
            .setTitle('Talep Yönetimi')
            .setDescription(`**Müşteri:** <@${target.id}>\n**Kanal:** <#${cart.channel_id}>`)
            .setColor(config.colors.primary);

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`admin_deliver_${target.id}`).setLabel('Teslim Et ve Kapat').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId(`admin_deny_${target.id}`).setLabel('Reddet ve Sil').setStyle(ButtonStyle.Danger)
        );

        await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
    }
};
