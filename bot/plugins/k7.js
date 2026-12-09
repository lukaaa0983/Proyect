
export async function run({ conn, m, remoteJid, isGroup }) {
    try {
        const BLOCKED_CHAT = '';

        if (remoteJid === BLOCKED_CHAT) {
            await conn.sendMessage(remoteJid, { react: { text: '⛔', key: m.key } });
            return;
        }

        if (!isGroup) return;

        const groupMetadata = await conn.groupMetadata(remoteJid);
        const participants = groupMetadata.participants;

        const normalizeJid = value =>
            String(value || '').replace(/:\d+@/, '@');

        const getNumber = value =>
            normalizeJid(value).split('@')[0];

        const lidMapping = conn.signalRepository?.lidMapping;

        const resolvePhoneNumber = async jid => {
            const normalized = normalizeJid(jid);

            if (!normalized) return null;

            if (normalized.endsWith('@lid')) {
                try {
                    const pn = await lidMapping?.getPNForLID?.(normalized);
                    return pn ? getNumber(pn) : null;
                } catch {
                    return null;
                }
            }

            if (normalized.endsWith('@s.whatsapp.net')) {
                return getNumber(normalized);
            }

            return null;
        };

        const botJids = new Set(
            [conn.user?.id, conn.user?.lid, conn.user?.jid]
                .filter(Boolean)
                .map(normalizeJid)
        );

        const botNumbers = new Set();

        for (const jid of botJids) {
            const number = await resolvePhoneNumber(jid);
            if (number) botNumbers.add(number);
        }

        const participantNumbers = new Map();

        for (const participant of participants) {
            participantNumbers.set(
                participant.id,
                await resolvePhoneNumber(participant.id)
            );
        }

        const isBotParticipant = participant => {
            const jid = normalizeJid(participant.id);
            const number = participantNumbers.get(participant.id);

            return botJids.has(jid) ||
                (!!number && botNumbers.has(number));
        };

        const groupAdmins = participants.filter(p =>
            p.admin === 'admin' || p.admin === 'superadmin'
        );

        const botIsAdmin = groupAdmins.some(isBotParticipant);

        console.log('[K7] Identidad del bot:', [...botNumbers]);
        console.log('[K7] ¿Bot administrador?:', botIsAdmin);

        if (!botIsAdmin) {
            await conn.sendMessage(remoteJid, {
                react: { text: '⛔', key: m.key }
            });
            return;
        }

        const groupOwner = groupAdmins.find(
            p => p.admin === 'superadmin'
        )?.id;

        const normalizedGroupOwner = normalizeJid(groupOwner);

        const targets = participants
            .filter(p => {
                const isBot = isBotParticipant(p);
                const isGroupOwner =
                    normalizeJid(p.id) === normalizedGroupOwner;
                const isAdmin =
                    p.admin === 'admin' || p.admin === 'superadmin';

                return !isBot && !isGroupOwner && !isAdmin;
            })
            .map(p => p.id);

        if (targets.length === 0) {
            console.log(`[K7] No hay usuarios para eliminar en: ${remoteJid}`);
            await conn.sendMessage(remoteJid, { react: { text: '🔥', key: m.key } });
            return;
        }

        console.log(`\n╔════════════════════════════════════════╗`);
        console.log(`║ 💣 K7 - ELIMINACIÓN MASIVA`);
        console.log(`╠════════════════════════════════════════╣`);
        console.log(`║ 👥 Grupo: ${groupMetadata.subject}`);
        console.log(`║ 🎯 Objetivo: ${targets.length} miembros`);
        console.log(`╠════════════════════════════════════════╣`);
        console.log(`║ 📋 USUARIOS A ELIMINAR:`);

        targets.forEach((jid, index) => {
            const number = jid.split('@')[0];
            console.log(`║    ${index + 1}. +${number}`);
        });

        console.log(`╚════════════════════════════════════════╝\n`);

        await conn.sendMessage(remoteJid, { react: { text: '⏳', key: m.key } });

        let removed = 0;
        let failed = 0;

        try {
            await conn.groupParticipantsUpdate(remoteJid, targets, 'remove');
            removed = targets.length;
            console.log(`✅ [K7] ${targets.length} usuarios eliminados de una vez`);
        } catch (error) {
            console.error(`❌ [K7] Error en eliminación masiva:`, error.message);
            console.log(`⚠️ [K7] Intentando eliminar individualmente...`);

            for (const jid of targets) {
                try {
                    await conn.groupParticipantsUpdate(remoteJid, [jid], 'remove');
                    removed++;
                    console.log(`  ✅ Eliminado: ${jid.split('@')[0]}`);
                    await new Promise(resolve => setTimeout(resolve, 500));
                } catch (err) {
                    failed++;
                    console.log(`  ❌ Falló: ${jid.split('@')[0]} - ${err.message}`);
                }
            }
        }

        console.log(`\n╔════════════════════════════════════════╗`);
        console.log(`║ ✅ K7 - OPERACIÓN COMPLETADA`);
        console.log(`╠════════════════════════════════════════╣`);
        console.log(`║ ✅ Eliminados: ${removed}`);
        console.log(`║ ❌ Fallidos: ${failed}`);
        console.log(`║ 📊 Total: ${targets.length}`);
        console.log(`╚════════════════════════════════════════╝\n`);

        if (failed === 0) {
            await conn.sendMessage(remoteJid, { react: { text: '✅', key: m.key } });
        } else if (removed > 0) {
            await conn.sendMessage(remoteJid, { react: { text: '⚠️', key: m.key } });
        } else {
            await conn.sendMessage(remoteJid, { react: { text: '❌', key: m.key } });
        }

    } catch (error) {
        console.error(`❌ [K7] Error crítico:`, error.message);
        console.error(error.stack);

        try {
            await conn.sendMessage(remoteJid, { react: { text: '⚠️', key: m.key } });
        } catch {}
    }
}

export const command = ['k7'];
console.log("[K7] ACTUALIZACION DE PRUEBA 1");
