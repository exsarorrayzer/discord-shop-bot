const { SlashCommandBuilder } = require('discord.js');
const db = require('../database');
const { createEmbed, getConfig } = require('../utils');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('referans')
        .setDescription('Referans durumunuzu gösterir'),

    async execute(interaction) {
        const config = getConfig();
        const user = db.prepare('SELECT * FROM users WHERE user_id = ?').get(interaction.user.id);
        const inviteCount = user ? user.invites : 0;
        
        const discount = Math.min(inviteCount * config.settings.invite_discount_per_person, config.settings.max_invite_discount);

        const embed = createEmbed('Referans Paneli', `Davetlerin: **${inviteCount}**\nKazandığın İndirim: **%${discount}**\n\n*Not: İndirimler ödeme aşamasında sepetinize otomatik yansır.*`);
        
        return interaction.reply({ embeds: [embed], ephemeral: true });
    }
};
