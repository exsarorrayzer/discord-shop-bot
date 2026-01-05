const { ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const db = require('../database/db');
const fs = require('fs');

module.exports = async (interaction, client) => {
    if (!interaction.isButton() || !interaction.customId.startsWith('buy_')) return;

    const config = JSON.parse(fs.readFileSync('./config.json', 'utf8'));
    const banned = db.prepare('SELECT * FROM blacklist WHERE user_id = ?').get(interaction.user.id);
    if (banned) return interaction.reply({ content: 'Karalistedesiniz.', ephemeral: true });

    const idx = interaction.customId.split('_')[1];
    const product = db.prepare('SELECT * FROM products WHERE idx = ?').get(idx);
    if (!product || product.stock <= 0) return interaction.reply({ content: 'Ürün stokta yok.', ephemeral: true });

    let cart = db.prepare('SELECT * FROM carts WHERE user_id = ?').get(interaction.user.id);
    let channel;

    if (!cart) {
        channel = await interaction.guild.channels.create({
            name: `sepet-${interaction.user.username}`,
            type: ChannelType.GuildText,
            parent: config.channels.order_category_id,
            permissionOverwrites: [
                { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel], deny: [PermissionFlagsBits.SendMessages] }
            ]
        });
        db.prepare('INSERT INTO carts VALUES (?, ?, ?)').run(interaction.user.id, channel.id, JSON.stringify([idx]));
    } else {
        channel = interaction.guild.channels.cache.get(cart.channel_id);
        if (!channel) {
            db.prepare('DELETE FROM carts WHERE user_id = ?').run(interaction.user.id);
            return interaction.reply({ content: 'Eski sepet kanalı bulunamadı, lütfen tekrar deneyin.', ephemeral: true });
        }
        const items = JSON.parse(cart.items);
        items.push(idx);
        db.prepare('UPDATE carts SET items = ? WHERE user_id = ?').run(JSON.stringify(items), interaction.user.id);

        const messages = await channel.messages.fetch({ limit: 20 });
        for (const msg of messages.values()) {
            if (msg.components.length > 0) await msg.edit({ components: [] }).catch(() => {});
        }
    }

    const embed = new EmbedBuilder()
        .setTitle('Sepete Eklendi 🛒')
        .setDescription(`**Ürün:** ${product.name}\n**Fiyat:** ${product.price}${config.bot.currency}`)
        .setColor(config.colors.primary);

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('confirm_cart').setLabel('Siparişi Onayla ve Ticket Aç').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId('cancel_cart').setLabel('Sepeti İptal Et').setStyle(ButtonStyle.Danger)
    );

    await channel.send({ embeds: [embed], components: [row] });
    await interaction.reply({ content: 'Ürün eklendi.', ephemeral: true });
};
