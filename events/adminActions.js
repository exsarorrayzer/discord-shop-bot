const { EmbedBuilder } = require('discord.js');
const db = require('../database/db');
const fs = require('fs');

module.exports = async (interaction, client) => {
    if (!interaction.isButton() || !interaction.customId.startsWith('admin_')) return;

    const config = JSON.parse(fs.readFileSync('./config.json', 'utf8'));
    const [_, action, targetId] = interaction.customId.split('_');
    const cart = db.prepare('SELECT * FROM carts WHERE user_id = ?').get(targetId);

    if (action === 'deliver') {
        const targetUser = await client.users.fetch(targetId).catch(() => null);
        if (targetUser) {
            const embed = new EmbedBuilder()
                .setTitle('Siparişiniz Teslim Edildi! 🎉')
                .setDescription('Talebiniz onaylandı ve ürününüz teslim edildi.')
                .setColor(config.colors.success);
            await targetUser.send({ embeds: [embed] }).catch(() => {});
        }
    }

    if (cart) {
        const ch = interaction.guild.channels.cache.get(cart.channel_id);
        if (ch) await ch.delete().catch(() => {});
        db.prepare('DELETE FROM carts WHERE user_id = ?').run(targetId);
    }

    await interaction.reply({ content: 'İşlem tamamlandı.', ephemeral: true });
};
