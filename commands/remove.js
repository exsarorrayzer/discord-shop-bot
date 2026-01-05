const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('remove')
        .setDescription('Ürünü marketten siler')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addStringOption(o => o.setName('index').setDescription('Silinecek ürünün ID değeri').setRequired(true)),

    async execute(interaction) {
        const idx = interaction.options.getString('index');
        const result = db.prepare('DELETE FROM products WHERE idx = ?').run(idx);

        if (result.changes === 0) return interaction.reply({ content: 'Ürün bulunamadı.', ephemeral: true });
        await interaction.reply({ content: '🗑️ Ürün başarıyla silindi.', ephemeral: true });
    }
};
