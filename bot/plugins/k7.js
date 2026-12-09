const BLOCKED_CHAT = '';

const normalizeJid = value =>
    String(value || '').replace(/:\d+@/, '@');

const getNumber = value =>
    normalizeJid(value).split('@')[0];

function k7Error(message, code) {
    const error = new Error(message);
    error.code = code;
    return error;
}

async function buildK7Plan(conn, remoteJid, {
    includeAdmins = false,
    includeOwner = false
} = {}) {
    if (!conn) {
        throw k7Error('Bot no conectado', 'BOT_OFFLINE');
    }

    if (!remoteJid || !remoteJid.endsWith('@g.us')) {
        throw k7Error('Grupo no válido', 'INVALID_GROUP');
    }

    if (remoteJid === BLOCKED_CHAT) {
        throw k7Error('Este grupo está bloqueado', 'BLOCKED_CHAT');
    }

    const groupMetadata = await conn.groupMetadata(remoteJid);
    const participants = groupMetadata.participants || [];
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


    if (!botIsAdmin) {
        throw k7Error('El bot no es administrador de este grupo', 'BOT_NOT_ADMIN');
    }

    const ownerJids = new Set(
        [
            groupMetadata.owner,
            groupMetadata.subjectOwner,
            ...participants
                .filter(p => p.admin === 'superadmin')
                .map(p => p.id)
        ]
            .filter(Boolean)
            .map(normalizeJid)
    );

    const ownerNumbers = new Set();

    for (const jid of ownerJids) {
        const number = await resolvePhoneNumber(jid);
        if (number) ownerNumbers.add(number);
    }

    const ownerParticipantIds = new Set();

    for (const participant of participants) {
        const jid = normalizeJid(participant.id);
        const number = participantNumbers.get(participant.id);

        if (
            ownerJids.has(jid) ||
            (!!number && ownerNumbers.has(number)) ||
            participant.admin === 'superadmin'
        ) {
            ownerParticipantIds.add(participant.id);
        }
    }

    const targets = participants.filter(participant => {
        if (isBotParticipant(participant)) return false;

        if (ownerParticipantIds.has(participant.id)) {
            return includeOwner;
        }

        if (participant.admin === 'admin') {
            return includeAdmins;
        }

        return true;
    });

    return {
        groupMetadata,
        targets,
        ownerParticipantIds,
        normalCount: targets.filter(p =>
            !p.admin && !ownerParticipantIds.has(p.id)
        ).length,
        adminCount: targets.filter(p =>
            p.admin === 'admin' && !ownerParticipantIds.has(p.id)
        ).length,
        ownerCount: targets.filter(p =>
            ownerParticipantIds.has(p.id)
        ).length
    };
}

export async function preview({ conn, remoteJid, includeAdmins = false, includeOwner = false }) {
    const plan = await buildK7Plan(conn, remoteJid, {
        includeAdmins: includeAdmins === true,
        includeOwner: includeOwner === true
    });

    return {
        ok: true,
        groupId: remoteJid,
        groupName: plan.groupMetadata.subject || 'Grupo',
        total: plan.targets.length,
        normalCount: plan.normalCount,
        adminCount: plan.adminCount,
        ownerCount: plan.ownerCount
    };
}

export async function execute({ conn, remoteJid, includeAdmins = false, includeOwner = false }) {
    const plan = await buildK7Plan(conn, remoteJid, {
        includeAdmins: includeAdmins === true,
        includeOwner: includeOwner === true
    });

    const targets = plan.targets.map(p => p.id);
    const total = targets.length;

    if (total === 0) {
        console.log(`[K7] No hay usuarios para eliminar en: ${remoteJid}`);

        return {
            ok: true,
            groupName: plan.groupMetadata.subject || 'Grupo',
            total: 0,
            removed: 0,
            failed: 0,
            normalCount: 0,
            adminCount: 0,
            ownerCount: 0
        };
    }

    console.log('\n╔════════════════════════════════════════╗');
    console.log('║ K7 - ELIMINACIÓN');
    console.log('╠════════════════════════════════════════╣');
    console.log(`║ Grupo: ${plan.groupMetadata.subject}`);
    console.log(`║ Objetivo: ${total} miembros`);
    console.log(`║ Normales: ${plan.normalCount}`);
    console.log(`║ Administradores: ${plan.adminCount}`);
    console.log(`║ Creador: ${plan.ownerCount}`);
    console.log('╚════════════════════════════════════════╝\n');

    targets.forEach((jid, index) => {
    });

    let removed = 0;
    let failed = 0;

    try {
        await conn.groupParticipantsUpdate(remoteJid, targets, 'remove');
    } catch (error) {
        console.error('[K7] Error en eliminación masiva:', error.message);

        for (const jid of targets) {
            try {
                await conn.groupParticipantsUpdate(remoteJid, [jid], 'remove');
                await new Promise(resolve => setTimeout(resolve, 500));
            } catch (err) {
                console.error(`[K7] Falló una solicitud de eliminación: ${err.message}`);
            }
        }
    }

    let creatorNotRemoved = 0;
    let verificationError = false;

    try {
        const updatedMetadata = await conn.groupMetadata(remoteJid);
        const remainingIds = new Set(
            (updatedMetadata.participants || []).map(p => normalizeJid(p.id))
        );

        const remaining = targets.filter(jid =>
            remainingIds.has(normalizeJid(jid))
        );

        removed = total - remaining.length;
        failed = remaining.length;

        creatorNotRemoved = remaining.filter(jid =>
            plan.ownerParticipantIds.has(jid)
        ).length;

    } catch (error) {
        verificationError = true;
        failed = total;
        removed = 0;
        console.error('[K7] No se pudo verificar el resultado:', error.message);
    }

    console.log(
        `\n[K7] Resultado verificado: ${removed} eliminados, ${failed} fallidos, ${total} seleccionados`
    );

    return {
        ok: failed === 0,
        groupName: plan.groupMetadata.subject || 'Grupo',
        total,
        removed,
        failed,
        creatorNotRemoved,
        verificationError,
        normalCount: plan.normalCount,
        adminCount: plan.adminCount,
        ownerCount: plan.ownerCount
    };
}

export async function run({ conn, m, remoteJid, isGroup }) {
    try {
        if (remoteJid === BLOCKED_CHAT) {
            await conn.sendMessage(remoteJid, {
                react: { text: '⛔', key: m.key }
            });
            return;
        }

        if (!isGroup) return;

        const result = await execute({ conn, remoteJid });

        const emoji = result.total === 0
            ? '🔥'
            : result.failed === 0
                ? '✅'
                : result.removed > 0
                    ? '⚠️'
                    : '❌';

        await conn.sendMessage(remoteJid, {
            react: { text: emoji, key: m.key }
        });

    } catch (error) {
        console.error('❌ [K7] Error:', error.message);

        try {
            const emoji = error.code === 'BOT_NOT_ADMIN' ||
                error.code === 'BLOCKED_CHAT' ? '⛔' : '⚠️';

            await conn.sendMessage(remoteJid, {
                react: { text: emoji, key: m.key }
            });
        } catch {}
    }
}

export const command = ['k7'];
