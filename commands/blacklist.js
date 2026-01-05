const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('blacklist')
        .setDescription('Karaliste yönetimi')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addStringOption(o => o.setName('action').setRequired(true).addChoices({name:'Add',value:'add'},{name:'Remove',value:'remove'}))
        .addUserOption(o => o.setName('target').setRequired(true).setDescription('Kullanıcı')),

    async execute(interaction) {
        const action = interaction.options.getString('action');
        const target = interaction.options.getUser('target');

        if (action === 'add') {
            db.prepare('INSERT OR REPLACE INTO blacklist VALUES (?, ?, ?)').run(target.id, 'Admin', new Date().toISOString());
            await interaction.reply({ content: '⛔ Engellendi.', ephemeral: true });
        } else {
            db.prepare('DELETE FROM blacklist WHERE user_id = ?').run(target.id);
            await interaction.reply({ content: '✅ Engel kaldırıldı.', ephemeral: true });
        }
    }
};
