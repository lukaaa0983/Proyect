function normalizeJid(value) {
    return String(value || '').replace(/:\d+@/, '@');
}

function getNumber(value) {
    const jid = normalizeJid(value);
    if (!jid.endsWith('@s.whatsapp.net')) return null;

    const number = jid.split('@')[0];
    return /^\d{7,15}$/.test(number) ? number : null;
}

function getOwners(config) {
    const owners = config?.owners || config?.owner || [];
    return (Array.isArray(owners) ? owners : [owners]).filter(Boolean);
}

function getOwnerJid(config) {
    const owner = getOwners(config)[0];
    if (!owner) throw new Error('No hay un propietario configurado en el bot');

    return String(owner).includes('@')
        ? String(owner)
        : `${owner}@s.whatsapp.net`;
}

function validGroupId(id) {
    return typeof id === 'string' && /^[^@\s]+@g\.us$/.test(id);
}

async function buildAgenda({
    conn,
    groupId,
    excludeGroupId = null,
    includeForeign = false
}) {
    if (!conn) throw new Error('Bot desconectado');
    if (!validGroupId(groupId)) throw new Error('Seleccioná un grupo válido');

    const source = await conn.groupMetadata(groupId);

    if (!Array.isArray(source?.participants)) {
        throw new Error('No se pudieron obtener los participantes del grupo');
    }

    const lidMapping = conn.signalRepository?.lidMapping;

    async function resolvePhoneNumber(value) {
        const jid = normalizeJid(value);
        if (!jid) return null;

        if (jid.endsWith('@lid')) {
            try {
                const pn = await lidMapping?.getPNForLID?.(jid);
                return getNumber(pn);
            } catch {
                return null;
            }
        }

        return getNumber(jid);
    }

    async function getMemberNumber(member) {
        return await resolvePhoneNumber(member.phoneNumber) ||
            await resolvePhoneNumber(member.id);
    }

    const ownerJids = new Set(
        [
            source.owner,
            source.subjectOwner,
            ...source.participants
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

    const roleExcluded = new Set();
    const adminExcluded = new Set();

    for (const member of source.participants) {
        const jid = normalizeJid(member.id);
        const number = await getMemberNumber(member);

        const isBot =
            botJids.has(jid) ||
            (!!number && botNumbers.has(number));

        const isAdminOrOwner =
            member.admin === 'admin' ||
            member.admin === 'superadmin' ||
            ownerJids.has(jid) ||
            (!!number && ownerNumbers.has(number));

        if (isBot || isAdminOrOwner) {
            roleExcluded.add(member);
        }

        // El bot se excluye, pero no se cuenta como administrador.
        if (isAdminOrOwner && !isBot) {
            adminExcluded.add(member);
        }
    }

    let excludedNumbers = new Set();
    let excludedGroupName = null;

    if (excludeGroupId) {
        if (!validGroupId(excludeGroupId)) {
            throw new Error('El grupo excluido no es válido');
        }

        if (excludeGroupId === groupId) {
            throw new Error('El grupo de origen y el excluido no pueden ser el mismo');
        }

        // Si no se puede consultar el grupo excluido, se cancela la operación.
        const excludedGroup = await conn.groupMetadata(excludeGroupId);

        if (!Array.isArray(excludedGroup?.participants)) {
            throw new Error('No se pudieron consultar los participantes del grupo excluido');
        }

        excludedGroupName = excludedGroup.subject || 'Grupo excluido';

        for (const participant of excludedGroup.participants) {
            const number = await getMemberNumber(participant);
            if (number) excludedNumbers.add(number);
        }
    }

    const normalMembers = source.participants.filter(
        member => !roleExcluded.has(member)
    );

    let contacts = [];
    let skippedInvalid = 0;
    let skippedForeign = 0;
    let skippedExcluded = 0;

    for (const member of normalMembers) {
        const number = await getMemberNumber(member);

        if (!number) {
            skippedInvalid++;
            continue;
        }

        if (
            !includeForeign &&
            (!number.startsWith('598') || ![11, 12].includes(number.length))
        ) {
            skippedForeign++;
            continue;
        }

        if (excludedNumbers.has(number)) {
            skippedExcluded++;
            continue;
        }

        const name = String(
            member.notify ||
            member.verifiedName ||
            `Contacto ${contacts.length + 1}`
        )
            .replace(/[\r\n]/g, ' ')
            .trim()
            .slice(0, 100) || `Contacto ${contacts.length + 1}`;

        contacts.push({ name, number });
    }

    let vcfContent = '';

    for (const contact of contacts) {
        const safeName = contact.name.replace(/[\\,;]/g, '\\$&');

        vcfContent +=
            'BEGIN:VCARD\r\n' +
            'VERSION:3.0\r\n' +
            `FN:${safeName}\r\n` +
            `TEL;TYPE=CELL:+${contact.number}\r\n` +
            'END:VCARD\r\n';
    }

    return {
        groupName: source.subject || 'Grupo',
        groupId,
        excludeGroupName: excludedGroupName,
        total: source.participants.length,
        normalCount: normalMembers.length,
        adminCount: adminExcluded.size,
        excludedCount: skippedExcluded,
        invalidCount: skippedInvalid,
        foreignCount: skippedForeign,
        validCount: contacts.length,
        vcfContent
    };
}

export async function preview({
    conn,
    groupId,
    excludeGroupId = null,
    includeForeign = false
}) {
    const result = await buildAgenda({
        conn,
        groupId,
        excludeGroupId,
        includeForeign
    });

    const { vcfContent, ...summary } = result;
    return { ok: true, ...summary };
}

export async function execute({
    conn,
    config,
    groupId,
    excludeGroupId = null,
    includeForeign = false
}) {
    const result = await buildAgenda({
        conn,
        groupId,
        excludeGroupId,
        includeForeign
    });

    if (!result.validCount) {
        throw new Error('No hay contactos válidos para agendar con los filtros seleccionados');
    }

    const fileName =
        `${result.groupName.replace(/[^a-zA-Z0-9_-]/g, '_')}_contactos.vcf`;

    await conn.sendMessage(getOwnerJid(config), {
        document: Buffer.from(result.vcfContent, 'utf-8'),
        fileName,
        mimetype: 'text/vcard',
        caption:
            `Contactos del grupo\n\n` +
            `Grupo: ${result.groupName}\n` +
            `Participantes: ${result.total}\n` +
            `Contactos incluidos: ${result.validCount}\n` +
            `Administradores, creador y bot excluidos: ${result.adminCount}\n` +
            `Del grupo excluido: ${result.excludedCount}\n` +
            `Extranjeros omitidos: ${includeForeign ? 0 : result.foreignCount}\n` +
            `Números inválidos: ${result.invalidCount}\n` +
            (result.excludeGroupName ? `Grupo excluido: ${result.excludeGroupName}\n` : '') +
            `\n${fileName}`
    });

    const { vcfContent, ...summary } = result;
    return { ok: true, fileName, ...summary };
}

export async function run({ conn, m, remoteJid, isGroup, config }) {
    try {
        if (!isGroup) {
            await conn.sendMessage(remoteJid, {
                text: 'Este comando solo funciona en grupos.'
            }, { quoted: m });
            return;
        }

        await conn.sendMessage(remoteJid, {
            react: { text: '⏰', key: m.key }
        });

        const result = await execute({
            conn,
            config,
            groupId: remoteJid,
            includeForeign: false
        });

        await conn.sendMessage(remoteJid, {
            react: { text: '👍', key: m.key }
        });

        console.log(`[GG] ${result.validCount} contactos enviados al propietario.`);
    } catch (error) {
        console.error('[GG]', error.message);

        await conn.sendMessage(remoteJid, {
            react: { text: '⚠️', key: m.key }
        });

        if (getOwners(config).length) {
            await conn.sendMessage(getOwnerJid(config), {
                text: `Error al agendar contactos: ${error.message}`
            });
        }
    }
}

export const command = ['gg', 'getcontacts', 'contactos'];
