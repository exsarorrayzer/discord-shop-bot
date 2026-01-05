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
            await interaction.channel.delete().catch(() => {});
        }
    }

    if (interaction.customId === 'confirm_cart') {
        await interaction.update({ components: [] });

        await interaction.channel.permissionOverwrites.edit(interaction.user.id, {
            SendMessages: true
        });

        const welcomeEmbed = new EmbedBuilder()
            .setTitle('Talep Oluşturuldu ✅')
            .setDescription('Siparişiniz onaylandı. Admin ekibi sizinle ilgilenecektir.\nBuraya ödeme kanıtı gönderebilirsiniz.')
            .setColor(config.colors.success)
            .setFooter({ text: config.messages.footer });

        await interaction.channel.send({ content: `<@&${config.roles.admin_role_id}>`, embeds: [welcomeEmbed] });
    }
};
