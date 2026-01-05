const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('../database/db');
const config = require('../config.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('referans')
        .setDescription('Referans ve indirim durumunuzu gösterir'),

    async execute(interaction) {
        let user = db.prepare('SELECT * FROM users WHERE user_id = ?').get(interaction.user.id);
        if (!user) {
            db.prepare('INSERT INTO users (user_id, invites) VALUES (?, ?)').run(interaction.user.id, 0);
            user = { invites: 0 };
        }

        const inviteDiscount = Math.min(user.invites * (config.settings?.invite_discount_per_person || 1), config.settings?.max_invite_discount || 20);

        const embed = new EmbedBuilder()
            .setTitle(`${config.emojis.crown} Referans Profilin`)
            .setColor(config.colors.primary)
            .addFields(
                { name: 'Başarılı Davetler', value: `\`${user.invites}\``, inline: true },
                { name: 'Kazanılan İndirim', value: `\`%${inviteDiscount}\``, inline: true }
            )
            .setFooter({ text: 'Davet başına %1 indirim kazanırsınız.' });

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};
