const db = require('../database/db');
const fs = require('fs');
const { PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = async (interaction, client) => {
    if (!interaction.isButton()) return;
    const config = JSON.parse(fs.readFileSync('./config.json', 'utf8'));

    if (interaction.customId === 'cancel_cart') {
        const cart = db.prepare('SELECT * FROM carts WHERE channel_id = ?').get(interaction.channel.id);
        if (cart) {
            db.prepare('DELETE FROM carts WHERE user_id = ?').run(cart.user_id);
            await interaction.channel.delete();
        }
    }

    if (interaction.customId === 'confirm_cart') {
        // Butonları kaldır
        await interaction.update({ components: [] });

        // Kullanıcının mesaj yazma iznini aç (Ticket formatına dönüştür)
        await interaction.channel.permissionOverwrites.edit(interaction.user.id, {
            SendMessages: true
        });

        const welcomeEmbed = new EmbedBuilder()
            .setTitle('Talep Oluşturuldu ✅')
            .setDescription('Siparişiniz onaylandı. Artık buraya mesaj yazabilir, ödeme kanıtı atabilirsiniz.\nAdmin ekibi birazdan sizinle ilgilenecektir.')
            .setColor(config.colors.success);

        await interaction.channel.send({ content: `<@&${config.roles.admin_role_id}>, yeni bir sipariş talebi var!`, embeds: [welcomeEmbed] });

        const logChannel = client.channels.cache.get(config.channels.log_channel_id);
        if (logChannel) {
            logChannel.send(`📦 **Yeni Ticket:** <#${interaction.channel.id}> - Müşteri: <@${interaction.user.id}>`);
        }
    }
};
