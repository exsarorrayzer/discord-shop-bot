const fs = require('fs');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const config = require('../config.json'); // Config dosyasını oku

// Bu fonksiyonu interactionCreate içine ekle veya require et
module.exports = async (interaction, client) => {
    
    // --- ADMIN BUTONLARI ---
    if (interaction.customId.startsWith('admin_')) {
        const [_, action, targetId] = interaction.customId.split('_');
        const targetUser = await client.users.fetch(targetId);
        
        // Sepeti veritabanından çek (Ürünleri listelemek için)
        const cart = db.prepare('SELECT * FROM active_carts WHERE user_id = ?').get(targetId);
        const productList = cart ? JSON.parse(cart.items).join(', ') : 'Bilinmiyor';

        // 1. DELIVERED (Teslim Edildi)
        if (action === 'deliver') {
            const deliverEmbed = new EmbedBuilder()
                .setTitle(`ADMIN - ${interaction.user.username} Ticketinizi \`teslim edildi\` Olarak İşaretledi`)
                .setDescription(`📦 **Ürünler:** ${productList}\n\nÜrünlerinizi yetkili **${interaction.user.username}** teslim edildi olarak işaretledi.\n\nEğer teslimat almadıysanız lütfen aşağıdaki **İletişim** butonuna tıklayın.`)
                .setColor('#00FF00') // Yeşil
                .addFields({ name: '📞 Sahip İletişim', value: config.owner_username })
                .setFooter({ text: 'Gönderilen gereksiz, sahte istekler karaliste sebebidir.' });

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('user_contact_complaint').setLabel('İletişim / Şikayet').setStyle(ButtonStyle.Danger)
            );

            try {
                await targetUser.send({ embeds: [deliverEmbed], components: [row] });
                // Veritabanından ve kanaldan temizle
                if(cart) {
                    const ch = interaction.guild.channels.cache.get(cart.channel_id);
                    if(ch) ch.delete();
                    db.prepare('DELETE FROM active_carts WHERE user_id = ?').run(targetId);
                }
                await interaction.reply({ content: `✅ ${targetUser.tag} kullanıcısına teslimat mesajı iletildi.`, ephemeral: true });
            } catch (e) {
                await interaction.reply({ content: `⚠️ Kullanıcının DM'i kapalı, mesaj gönderilemedi.`, ephemeral: true });
            }
        }

        // 2. DENIED (Reddedildi)
        if (action === 'deny') {
            const denyEmbed = new EmbedBuilder()
                .setTitle(`ADMIN - ${interaction.user.username} Ticketinizi \`reddedildi\` Olarak İşaretledi`)
                .setDescription(`🛑 **Ürünler:** ${productList}\n\nÜrün talebiniz yetkili **${interaction.user.username}** tarafından Reddedildi.\n\nEğer bu yanıttan memnun değilseniz aşağıdaki **İletişim** butonunu kullanın.`)
                .setColor('#FF0000') // Kırmızı
                .addFields({ name: '📞 Sahip İletişim', value: config.owner_username })
                .setFooter({ text: 'Gönderilen gereksiz, sahte istekler karaliste sebebidir.' });

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('user_contact_complaint').setLabel('İletişim / Şikayet').setStyle(ButtonStyle.Danger)
            );

            try {
                await targetUser.send({ embeds: [denyEmbed], components: [row] });
                // Kanalı ve db kaydını temizle
                 if(cart) {
                    const ch = interaction.guild.channels.cache.get(cart.channel_id);
                    if(ch) ch.delete();
                    db.prepare('DELETE FROM active_carts WHERE user_id = ?').run(targetId);
                }
                await interaction.reply({ content: `⛔ ${targetUser.tag} kullanıcısına ret mesajı iletildi.`, ephemeral: true });
            } catch (e) {
                await interaction.reply({ content: `⚠️ Kullanıcının DM'i kapalı.`, ephemeral: true });
            }
        }
    }

    // --- KULLANICI ŞİKAYET BUTONU (DM İÇİNDEN) ---
    if (interaction.customId === 'user_contact_complaint') {
        const modal = new ModalBuilder()
            .setCustomId('modal_complaint_submit')
            .setTitle('Şikayet / Destek Bildirimi');

        const reasonInput = new TextInputBuilder()
            .setCustomId('complaint_reason')
            .setLabel('Sorununuzu Açıklayın')
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true);

        const row = new ActionRowBuilder().addComponents(reasonInput);
        modal.addComponents(row);

        await interaction.showModal(modal);
    }

    // --- MODAL SUBMIT (ŞİKAYET GÖNDERİMİ) ---
    if (interaction.isModalSubmit() && interaction.customId === 'modal_complaint_submit') {
        const reason = interaction.fields.getTextInputValue('complaint_reason');
        
        // Log kanalını config'den çek
        const logChannel = await client.channels.fetch(config.complaint_channel_id).catch(() => null);

        if (logChannel) {
            const logEmbed = new EmbedBuilder()
                .setTitle('🚨 Yeni Şikayet / İletişim Talebi')
                .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() })
                .addFields(
                    { name: 'Kullanıcı ID', value: interaction.user.id },
                    { name: 'Açıklama', value: reason }
                )
                .setColor('#FF5500')
                .setTimestamp();
            
            await logChannel.send({ embeds: [logEmbed] });
        }

        await interaction.reply({ content: '✅ Bildiriminiz yöneticilere iletildi. Geri dönüş yapılacaktır.', ephemeral: true });
    }
};
