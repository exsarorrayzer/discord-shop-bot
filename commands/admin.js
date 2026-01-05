const { SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const db = require('../database');
const { createEmbed, getConfig } = require('../utils');
const fs = require('fs');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('admin')
        .setDescription('Admin controls')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(s => s.setName('dashboard').setDescription('Show admin panel'))
        .addSubcommand(s => s.setName('maintenance').setDescription('Toggle maintenance mode'))
        .addSubcommand(s => s.setName('discount').setDescription('Set discount')
            .addStringOption(o => o.setName('target').setDescription('All or Index').setRequired(true))
            .addIntegerOption(o => o.setName('percent').setDescription('Discount percentage').setRequired(true)))
        .addSubcommand(s => s.setName('giveaway').setDescription('Start a giveaway')
            .addStringOption(o => o.setName('prize').setRequired(true))
            .addIntegerOption(o => o.setName('winners').setRequired(true))
            .addStringOption(o => o.setName('duration').setDescription('1m, 1h, 1d').setRequired(true))),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();
        const config = getConfig();

        if (sub === 'maintenance') {
            if (interaction.user.id !== config.bot.owner_id) return interaction.reply('Owner only.');
            config.bot.maintenance = !config.bot.maintenance;
            fs.writeFileSync('./config.json', JSON.stringify(config, null, 2));
            return interaction.reply(`Bakım Modu: ${config.bot.maintenance ? 'Açık' : 'Kapalı'}`);
        }

        if (sub === 'discount') {
            const target = interaction.options.getString('target');
            const percent = interaction.options.getInteger('percent');

            if (target === 'all') {
                db.prepare('UPDATE products SET discount = ?').run(percent);
            } else {
                db.prepare('UPDATE products SET discount = ? WHERE idx = ?').run(percent, target);
            }
            return interaction.reply('İndirim uygulandı.');
        }

        if (sub === 'dashboard') {
            const stats = {
                products: db.prepare('SELECT COUNT(*) as c FROM products').get().c,
                carts: db.prepare('SELECT COUNT(*) as c FROM carts').get().c,
                banned: db.prepare('SELECT COUNT(*) as c FROM blacklist').get().c
            };

            const embed = createEmbed('Admin Dashboard', 
                `📦 Ürünler: ${stats.products}\n🛒 Aktif Sepetler: ${stats.carts}\n⛔ Karaliste: ${stats.banned}`);
            
            return interaction.reply({ embeds: [embed] });
        }

        if (sub === 'giveaway') {
            const prize = interaction.options.getString('prize');
            const winners = interaction.options.getInteger('winners');
            const durationStr = interaction.options.getString('duration');
            
            const ms = require('ms');
            const endAt = Date.now() + ms(durationStr);

            const gEmbed = createEmbed('HEDİYE VAKTİ 🎁', `Ödül: **${prize}**\nKazanan Sayısı: ${winners}\nBitiş: <t:${Math.floor(endAt/1000)}:R>`);
            const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('join_giveaway').setLabel('Katıl').setStyle(ButtonStyle.Primary).setEmoji('🎉'));

            const msg = await interaction.channel.send({ embeds: [gEmbed], components: [row] });
            db.prepare('INSERT INTO giveaways (prize, winners, end_at) VALUES (?, ?, ?)').run(prize, winners, endAt.toString());
            
            return interaction.reply({ content: 'Çekiliş başladı.', ephemeral: true });
        }
    }
};
