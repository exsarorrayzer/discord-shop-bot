const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const db = require('../database/db');
const config = require('../config.json');

module.exports = async (interaction, client) => {
    if (interaction.isButton() && interaction.customId.startsWith('admin_')) {
        const [_, type, targetId] = interaction.customId.split('_');
        const targetUser = await client.users.fetch(targetId);
        const cart = db.prepare('SELECT * FROM carts WHERE user_id = ?').get(targetId);

        if (type === 'deliver') {
            const embed = new EmbedBuilder()
                .setTitle(`ADMIN - ${interaction.user.username} Ticketinizi Teslim Etti`)
                .setDescription(`Ürünleriniz başarıyla teslim edildi.`)
                .setColor(config.colors.success)
                .setFooter({ text: config.messages.footer });

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('open_complaint').setLabel('Şikayet/İletişim').setStyle(ButtonStyle.Danger)
            );

            await targetUser.send({ embeds: [embed], components: [row] }).catch(() => {});
        }

        if (cart) {
            const ch = interaction.guild.channels.cache.get(cart.channel_id);
            if (ch) await ch.delete().catch(() => {});
            db.prepare('DELETE FROM carts WHERE user_id = ?').run(targetId);
        }
        await interaction.reply({ content: 'İşlem tamam.', ephemeral: true });
    }

    if (interaction.isButton() && interaction.customId === 'open_complaint') {
        const modal = new ModalBuilder().setCustomId('complaint_modal').setTitle('Şikayet Formu');
        const input = new TextInputBuilder().setCustomId('text').setLabel('Açıklama').setStyle(TextInputStyle.Paragraph).setRequired(true);
        modal.addComponents(new ActionRowBuilder().addComponents(input));
        await interaction.showModal(modal);
    }

    if (interaction.isModalSubmit() && interaction.customId === 'complaint_modal') {
        const text = interaction.fields.getTextInputValue('text');
        const log = client.channels.cache.get(config.channels.complaint_channel_id);
        if (log) {
            log.send({ content: `🚨 **Şikayet:**\nKullanıcı: ${interaction.user.tag}\nMesaj: ${text}` });
        }
        await interaction.reply({ content: 'İletildi.', ephemeral: true });
    }
};
