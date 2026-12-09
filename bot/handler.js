import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Handler - Sistema de gestión de plugins
 */
export class Handler {
    constructor() {
        this.plugins = new Map();
        this.autoPlugins = [];
        this.config = null;
    }

    /**
     * Inicializa el handler con la configuración
     */
    init(config) {
        this.config = config;
    }

    /**
     * Verifica si un número es owner, resolviendo identificadores LID.
     */
    async isOwner(jid, conn, key) {
        if (!this.config) return false;

        const configured = this.config.owners || this.config.owner || [];
        const owners = new Set(
            (Array.isArray(configured) ? configured : [configured])
                .map(value => String(value).replace(/\\D/g, ''))
                .filter(Boolean)
        );

        if (!owners.size) return false;

        const cleanNumber = value =>
            String(value || '')
                .replace(/:\\d+@/, '@')
                .split('@')[0]
                .split(':')[0]
                .replace(/\\D/g, '');

        const remote = String(key?.remoteJid || '');
        const candidates = [
            jid,
            key?.participant,
            key?.participantAlt
        ];

        if (remote && !remote.endsWith('@g.us')) {
            candidates.push(remote, key?.remoteJidAlt);
        }

        const lidMapping = conn?.signalRepository?.lidMapping;

        for (const candidate of new Set(candidates.filter(Boolean).map(String))) {
            const normalized = candidate.replace(/:\\d+@/, '@');

            if (owners.has(cleanNumber(normalized))) return true;

            if (normalized.endsWith('@lid')) {
                try {
                    const phoneJid = await lidMapping?.getPNForLID?.(normalized);
                    if (phoneJid && owners.has(cleanNumber(phoneJid))) return true;
                } catch {}
            }
        }

        return false;
    }

    /**
     * Carga plugins desde /plugins
     */
    async loadPlugins() {
        const pluginsPath = path.join(__dirname, 'plugins');

        if (!fs.existsSync(pluginsPath)) {
            fs.mkdirSync(pluginsPath, { recursive: true });
            console.log(chalk.yellow('📁 Carpeta plugins/ creada'));
            return;
        }

        const files = fs.readdirSync(pluginsPath).filter(file => file.endsWith('.js'));

        console.log(chalk.cyan('\n  ⚙️  Cargando plugins...\n'));

        for (const file of files) {
            try {
                const filePath = path.join(pluginsPath, file);
                const fileUrl = `file://${filePath}?update=${Date.now()}`;
                const plugin = await import(fileUrl);

                if (!plugin.run) continue;

                const commands = Array.isArray(plugin.command) ? plugin.command : [plugin.command];

                // Plugin automático (sin comandos o array vacío)
                if (!plugin.command || commands.length === 0) {
                    this.autoPlugins.push({
                        run: plugin.run,
                        file: file
                    });
                    console.log(chalk.magenta(`  ⚡ ${file.padEnd(25)} [automático]`));
                    continue;
                }

                // Plugin con comandos
                commands.forEach(cmd => {
                    this.plugins.set(cmd.toLowerCase(), {
                        run: plugin.run,
                        file: file
                    });
                });

                console.log(chalk.green(`  ✓ ${file.padEnd(25)} [${commands.join(', ')}]`));
            } catch (error) {
                console.log(chalk.red(`  ✗ ${file}: ${error.message}`));
            }
        }

        console.log(chalk.cyan(`\n  📦 ${this.plugins.size} comandos cargados`));
        console.log(chalk.magenta(`  ⚡ ${this.autoPlugins.length} plugins automáticos\n`));
    }

    getCommands() {
        const commandsByPlugin = new Map();

        for (const [command, plugin] of this.plugins.entries()) {
            if (!commandsByPlugin.has(plugin.file)) {
                commandsByPlugin.set(plugin.file, command);
            }
        }

        return [...commandsByPlugin.values()];
    }

    /**
     * Procesa mensajes y ejecuta comandos
     */
    /**
     * Ejecuta únicamente los plugins automáticos, sin procesar comandos.
     */
    async handleAutoPlugins(conn, m, config) {
        if (!m?.message) return;

        for (const autoPlugin of this.autoPlugins) {
            try {
                await autoPlugin.run({ conn, m, config });
            } catch (e) {
                console.error(chalk.yellow(`⚠️ Plugin automático ${autoPlugin.file}: ${e.message}`));
            }
        }
    }

    async handleMessage(conn, m, config) {
        try {
            if (!m.message) return;

            // Ejecutar plugins automáticos
            await this.handleAutoPlugins(conn, m, config);

            // Extraer información del mensaje
            const messageType = Object.keys(m.message)[0];
            const body =
                m.message.conversation ||
                m.message[messageType]?.text ||
                m.message[messageType]?.caption ||
                '';

            const remoteJid = m.key.remoteJid;
            if (!remoteJid) return;

            const isGroup = remoteJid.endsWith('@g.us');
            const sender = m.key.fromMe
                ? (conn.user?.id || conn.user?.lid)
                : isGroup
                    ? (m.key.participant || m.key.participantAlt)
                    : (remoteJid || m.key.remoteJidAlt);

            if (!sender) return;

            const pushName = m.pushName || 'Desconocido';
            const senderNumber = sender.split('@')[0];

            // Log del mensaje
            if (body && body.trim()) {
                await this.logMessage(conn, {
                    body,
                    remoteJid,
                    isGroup,
                    pushName,
                    senderNumber
                });
            }

            // Verificar si es comando
            if (!body.startsWith(config.prefix)) return;

            // Verificar si es owner
            if (!await this.isOwner(sender, conn, m.key)) {
                // Ignorar silenciosamente
                return;
            }

            // Procesar comando
            const args = body.slice(config.prefix.length).trim().split(/ +/);
            const commandName = args.shift().toLowerCase();

            const plugin = this.plugins.get(commandName);
            if (!plugin) return;

            console.log(chalk.cyan(`  ⚡ Ejecutando: ${commandName} (${pushName})`));

            await plugin.run({
                conn,
                m,
                args,
                remoteJid,
                sender,
                isGroup,
                body,
                config,
                pushName
            });

        } catch (error) {
            console.error(chalk.red(`  ❌ Error: ${error.message}`));
        }
    }

    /**
     * Muestra log del mensaje recibido
     */
    async logMessage(conn, { body, remoteJid, isGroup, pushName, senderNumber }) {
        const timestamp = new Date().toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit'
        });

        if (isGroup) {
            let groupName = 'Grupo';
            try {
                const groupMetadata = await conn.groupMetadata(remoteJid);
                if (groupMetadata?.subject) {
                    groupName = groupMetadata.subject;
                }
            } catch (e) {
                // Silenciar error
            }

            console.log(
                chalk.gray(`[${timestamp}] `) +
                chalk.blue(groupName) + chalk.gray(' │ ') +
                chalk.yellow(pushName) + chalk.gray(` (${senderNumber})`) +
                chalk.gray(' │ ') + chalk.white(body)
            );
        } else {
            console.log(
                chalk.gray(`[${timestamp}] `) +
                chalk.green('Privado') + chalk.gray(' │ ') +
                chalk.yellow(pushName) + chalk.gray(` (${senderNumber})`) +
                chalk.gray(' │ ') + chalk.white(body)
            );
        }
    }
}
