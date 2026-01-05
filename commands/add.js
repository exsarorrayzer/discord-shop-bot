const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('add')
        .setDescription('Markete yeni ürün ekler')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addStringOption(o => o.setName('index').setDescription('Ürün için benzersiz ID').setRequired(true))
        .addStringOption(o => o.setName('name').setDescription('Ürünün adı').setRequired(true))
        .addStringOption(o => o.setName('description').setDescription('Ürünün açıklaması').setRequired(true))
        .addIntegerOption(o => o.setName('stock').setDescription('Stok miktarı').setRequired(true))
        .addNumberOption(o => o.setName('price').setDescription('Birim fiyatı').setRequired(true))
        .addStringOption(o => o.setName('payment').setDescription('Ödeme yöntemleri').setRequired(true)),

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
