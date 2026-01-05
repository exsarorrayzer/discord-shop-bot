const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const fs = require('fs');
const { createEmbed } = require('../utils');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('set')
        .setDescription('Sistem ayarlarını günceller')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addStringOption(o => o.setName('config').setDescription('Değiştirilecek ayar').setRequired(true).addChoices(
            { name: 'Log Kanalı', value: 'log_channel_id' },
            { name: 'Şikayet Kanalı', value: 'complaint_channel_id' },
            { name: 'Sipariş Kategorisi', value: 'order_category_id' }
        ))
        .addStringOption(o => o.setName('value').setDescription('Yeni ID değerini girin').setRequired(true)),

    async execute(interaction) {
        const conf = JSON.parse(fs.readFileSync('./config.json', 'utf8'));
        if (interaction.user.id !== conf.bot.owner_id) return interaction.reply({ content: 'Sadece bot sahibi ayarları değiştirebilir.', ephemeral: true });

        const key = interaction.options.getString('config');
        const val = interaction.options.getString('value');

        conf.channels[key] = val;
        fs.writeFileSync('./config.json', JSON.stringify(conf, null, 2));

        const embed = createEmbed('Sistem Güncellendi', `\`${key}\` ayarı başarıyla \`${val}\` olarak değiştirildi.`, 'success');
        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};
