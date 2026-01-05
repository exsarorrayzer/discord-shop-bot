const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('blacklist')
        .setDescription('Kullanıcıyı karalisteye alır veya çıkarır')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addStringOption(o => o.setName('action').setDescription('Yapılacak işlem').setRequired(true).addChoices({name:'Ekle',value:'add'},{name:'Çıkar',value:'remove'}))
        .addUserOption(o => o.setName('target').setDescription('Hedef kullanıcıyı seçin').setRequired(true)),

    async execute(interaction) {
        const action = interaction.options.getString('action');
        const target = interaction.options.getUser('target');

        if (action === 'add') {
            db.prepare('INSERT OR REPLACE INTO blacklist VALUES (?, ?, ?)').run(target.id, 'Yönetici Engeli', new Date().toISOString());
            await interaction.reply({ content: `⛔ ${target.tag} engellendi.`, ephemeral: true });
        } else {
            db.prepare('DELETE FROM blacklist WHERE user_id = ?').run(target.id);
            await interaction.reply({ content: `✅ ${target.tag} engeli kaldırıldı.`, ephemeral: true });
        }
    }
};
