const { ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits } = require('discord.js');
const db = require('../database');
const { createEmbed, getConfig } = require('../utils');

module.exports = async (interaction, client) => {
    const config = getConfig();

    if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);
        if (command) await command.execute(interaction);
    }

    if (interaction.isButton()) {
        if (interaction.customId === 'join_giveaway') {
            const giveaway = db.prepare('SELECT * FROM giveaways ORDER BY id DESC LIMIT 1').get();
            if (!giveaway) return;

            let participants = JSON.parse(giveaway.participants);
            if (participants.includes(interaction.user.id)) return interaction.reply({ content: 'Zaten katıldın.', ephemeral: true });

            participants.push(interaction.user.id);
            db.prepare('UPDATE giveaways SET participants = ? WHERE id = ?').run(JSON.stringify(participants), giveaway.id);
            
            return interaction.reply({ content: 'Çekilişe başarıyla katıldın! 🎉', ephemeral: true });
        }

        if (interaction.customId.startsWith('buy_')) {
            const idx = interaction.customId.split('_')[1];
            const product = db.prepare('SELECT * FROM products WHERE idx = ?').get(idx);
            const userData = db.prepare('SELECT invites FROM users WHERE user_id = ?').get(interaction.user.id);
            
            const inviteCount = userData ? userData.invites : 0;
            const refDiscount = Math.min(inviteCount * config.settings.invite_discount_per_person, config.settings.max_invite_discount);
            const totalDiscount = product.discount + refDiscount;
            
            const finalPrice = product.price - (product.price * (totalDiscount / 100));

            let cart = db.prepare('SELECT * FROM carts WHERE user_id = ?').get(interaction.user.id);
            let channel;

            if (!cart) {
                channel = await interaction.guild.channels.create({
                    name: `sepet-${interaction.user.username}`,
                    parent: config.channels.order_category_id,
                    permissionOverwrites: [
                        { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                        { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel], deny: [PermissionFlagsBits.SendMessages] }
                    ]
                });
                db.prepare('INSERT INTO carts VALUES (?, ?, ?)').run(interaction.user.id, channel.id, JSON.stringify([idx]));
            } else {
                channel = interaction.guild.channels.cache.get(cart.channel_id);
                const items = JSON.parse(cart.items);
                items.push(idx);
                db.prepare('UPDATE carts SET items = ? WHERE user_id = ?').run(JSON.stringify(items), interaction.user.id);
            }

            const embed = createEmbed('Ürün Eklendi', `Ürün: ${product.name}\nNormal Fiyat: ${product.price}${config.bot.currency}\nİndirimli: **${finalPrice.toFixed(2)}${config.bot.currency}** (%${totalDiscount})`);
            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('confirm_cart').setLabel('Onayla').setStyle(ButtonStyle.Success),
                new ButtonBuilder().setCustomId('cancel_cart').setLabel('İptal').setStyle(ButtonStyle.Danger)
            );

            await channel.send({ embeds: [embed], components: [row] });
            await interaction.reply({ content: 'Sepete eklendi.', ephemeral: true });
        }
    }
};
