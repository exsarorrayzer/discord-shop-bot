const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database/db');
const fs = require('fs');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('requests')
        .setDescription('Aktif talebi veya sepeti yönetir')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addUserOption(o => o.setName('user').setDescription('Müşteri').setRequired(true)),

    async execute(interaction) {
        const config = JSON.parse(fs.readFileSync('./config.json', 'utf8'));
        const target = interaction.options.getUser('user');
        
        const cart = db.prepare('SELECT * FROM carts WHERE user_id = ?').get(target.id);

        if (!cart) {
            return interaction.reply({ content: `❌ **${target.tag}** adına veritabanında kayıtlı bir işlem bulunamadı.`, ephemeral: true });
        }

        const items = JSON.parse(cart.items || "[]");
        const channelExists = interaction.guild.channels.cache.has(cart.channel_id);

        const embed = new EmbedBuilder()
            .setTitle('Talep & Sepet Yönetimi')
            .addFields(
                { name: 'Müşteri', value: `<@${target.id}>`, inline: true },
                { name: 'Kanal', value: channelExists ? `<#${cart.channel_id}>` : 'Kanal Silinmiş', inline: true },
                { name: 'Ürünler', value: items.length > 0 ? items.join(', ') : 'Boş' }
            )
            .setColor(config.colors.primary);

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`admin_deliver_${target.id}`).setLabel('Teslim Et ve Kapat').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId(`admin_deny_${target.id}`).setLabel('Reddet ve Sil').setStyle(ButtonStyle.Danger)
        );

        await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
    }
};
