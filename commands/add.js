const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('add')
        .setDescription('Ürün ekle')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addStringOption(o => o.setName('index').setRequired(true).setDescription('ID'))
        .addStringOption(o => o.setName('name').setRequired(true).setDescription('Ad'))
        .addStringOption(o => o.setName('description').setRequired(true).setDescription('Açıklama'))
        .addIntegerOption(o => o.setName('stock').setRequired(true).setDescription('Stok'))
        .addNumberOption(o => o.setName('price').setRequired(true).setDescription('Fiyat'))
        .addStringOption(o => o.setName('payment').setRequired(true).setDescription('Ödeme')),

    async execute(interaction) {
        const data = [
            interaction.options.getString('index'),
            interaction.options.getString('name'),
            interaction.options.getString('description'),
            interaction.options.getInteger('stock'),
            interaction.options.getNumber('price'),
            interaction.options.getString('payment')
        ];

        db.prepare('INSERT OR REPLACE INTO products (idx, name, description, stock, price, payment_methods) VALUES (?, ?, ?, ?, ?, ?)').run(...data);
        await interaction.reply({ content: '✅ Ürün başarıyla eklendi.', ephemeral: true });
    }
};
