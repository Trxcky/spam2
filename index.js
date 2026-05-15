// SES VE DEBUG HATALARINI ENGELLEMEK İÇİN EN ÜSTE EKLE
process.env.DISCORDJS_SELF_NO_VOICE = 'true'; 

const { Client, GatewayIntentBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const { Client: SelfClient } = require('discord.js-selfbot-v13');
require('dotenv').config();

const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds, 
        GatewayIntentBits.GuildMessages, 
        GatewayIntentBits.MessageContent
    ] 
});

const aktifSpamlar = new Map();

async function spamBaslat(token, channelId, mesaj) {
    const self = new SelfClient({ checkUpdate: false });

    self.on('ready', async () => {
        console.log(`🚀 ${self.user.tag} mesaj gönderimine başladı.`);
        
        const interval = setInterval(async () => {
            try {
                const channel = await self.channels.fetch(channelId);
                if (channel) {
                    await channel.send(mesaj);
                }
            } catch (err) {
                console.log(`❌ Hata: ${err.message}`);
                if (err.message.includes("Unknown") || err.message.includes("Permissions")) {
                    clearInterval(interval);
                    self.destroy();
                }
            }
        }, 2500); // 2.5 saniye - En güvenli hız

        aktifSpamlar.set(token, interval);
    });

    self.login(token).catch(() => console.log("🚫 Geçersiz Token!"));
}

client.once('ready', () => {
    console.log(`${client.user.tag} Aktif! trucky sarsılmaz xd`);
});

client.on('messageCreate', async (m) => {
    if (m.author.bot || !m.content.startsWith('.spam')) return;

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('kur').setLabel('Spam Kur').setStyle(ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('dur').setLabel('Hepsini Durdur').setStyle(ButtonStyle.Secondary)
    );

    await m.reply({ content: "**Mesaj Gönderim Paneli**", components: [row] });
});

client.on('interactionCreate', async (i) => {
    if (i.isButton()) {
        if (i.customId === 'kur') {
            const modal = new ModalBuilder().setCustomId('m_spam').setTitle('Spam Bilgileri');
            modal.addComponents(
                new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('t').setLabel("Hesap Tokeni").setStyle(TextInputStyle.Short)),
                new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('k').setLabel("Kanal ID").setStyle(TextInputStyle.Short)),
                new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('ms').setLabel("Mesaj").setStyle(TextInputStyle.Paragraph))
            );
            await i.showModal(modal);
        }
        if (i.customId === 'dur') {
            aktifSpamlar.forEach((v) => clearInterval(v));
            aktifSpamlar.clear();
            await i.reply({ content: "🛑 Durduruldu.", ephemeral: true });
        }
    }

    if (i.isModalSubmit() && i.customId === 'm_spam') {
        const t = i.fields.getTextInputValue('t');
        const k = i.fields.getTextInputValue('k');
        const ms = i.fields.getTextInputValue('ms');
        await i.reply({ content: "🚀 İşlem başlatıldı!", ephemeral: true });
        spamBaslat(t, k, ms);
    }
});

client.login(process.env.TOKEN);