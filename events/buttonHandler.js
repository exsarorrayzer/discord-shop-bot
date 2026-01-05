const db = require('../database/db');
const config = require('../config.json');

module.exports = async (interaction, client) => {
    if (!interaction.isButton()) return;

    if (interaction.customId === 'cancel_cart') {
        const cart = db.prepare('SELECT * FROM carts WHERE channel_id = ?').get(interaction.channel.id);
        if (cart) {
            db.prepare('DELETE FROM carts WHERE user_id = ?').run(cart.user_id);
            await interaction.channel.delete();
        }
    }

    if (interaction.customId === 'confirm_cart') {
        await interaction.update({ components: [] });
        const logChannel = client.channels.cache.get(config.channels.log_channel_id);
        if (logChannel) {
            logChannel.send(`📦 **Sipariş Onay Bekliyor!**\nMüşteri: <@${interaction.user.id}>`);
        }
    }
};
