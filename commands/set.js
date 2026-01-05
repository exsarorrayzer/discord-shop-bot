const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const fs = require('fs');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('set')
        .setDescription('Sistem ayarları')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addStringOption(o => o.setName('config').setRequired(true).addChoices(
            { name: 'Log', value: 'log_channel_id' },
            { name: 'Şikayet', value: 'complaint_channel_id' },
            { name: 'Sipariş', value: 'order_category_id' }
        ))
        .addStringOption(o => o.setName('value').setRequired(true).setDescription('ID')),

    async execute(interaction) {
        const conf = JSON.parse(fs.readFileSync('./config.json', 'utf8'));
        if (interaction.user.id !== conf.bot.owner_id) return interaction.reply({ content: 'Yetkiniz yok.', ephemeral: true });

        const key = interaction.options.getString('config');
        const val = interaction.options.getString('value');

        conf.channels[key] = val;
        fs.writeFileSync('./config.json', JSON.stringify(conf, null, 2));

        await interaction.reply({ content: `✅ ${key} güncellendi: ${val}`, ephemeral: true });
    }
};
