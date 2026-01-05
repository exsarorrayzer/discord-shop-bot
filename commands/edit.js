const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('edit')
        .setDescription('Ürün bilgilerini günceller')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addStringOption(o => o.setName('index').setDescription('Düzenlenecek ürünün ID değeri').setRequired(true))
        .addStringOption(o => o.setName('name').setDescription('Yeni ürün adı').setRequired(false))
        .addStringOption(o => o.setName('description').setDescription('Yeni açıklama metni').setRequired(false))
        .addIntegerOption(o => o.setName('stock').setDescription('Yeni stok sayısı').setRequired(false))
        .addNumberOption(o => o.setName('price').setDescription('Yeni birim fiyatı').setRequired(false))
        .addStringOption(o => o.setName('payment').setDescription('Yeni ödeme yöntemleri').setRequired(false)),

    async execute(interaction) {
        const idx = interaction.options.getString('index');
        const product = db.prepare('SELECT * FROM products WHERE idx = ?').get(idx);

        if (!product) return interaction.reply({ content: 'Ürün bulunamadı.', ephemeral: true });

        const updates = {
            name: interaction.options.getString('name') || product.name,
            description: interaction.options.getString('description') || product.description,
            stock: interaction.options.getInteger('stock') ?? product.stock,
            price: interaction.options.getNumber('price') ?? product.price,
            payment_methods: interaction.options.getString('payment') || product.payment_methods
        };

        db.prepare('UPDATE products SET name = ?, description = ?, stock = ?, price = ?, payment_methods = ? WHERE idx = ?')
          .run(updates.name, updates.description, updates.stock, updates.price, updates.payment_methods, idx);

        await interaction.reply({ content: `✅ **${idx}** kodlu ürün güncellendi.`, ephemeral: true });
    }
};
