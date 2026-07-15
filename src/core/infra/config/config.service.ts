import { SLUG } from '@/core/infra/config/app.config';
import fs from 'fs';
import path from 'path';

export type ConfigValue = string | number | boolean;
export type AppConfig = Record<string, ConfigValue>;

const DEFAULT_CONFIG_PATH = path.join(process.cwd(), 'src/core/infra/env/default.conf');

const SENSITIVE_MASK = '********';

let cachedConfig: AppConfig | null = null;
let cachedMtimeMs = 0;

export function configCheckAuth(request: Request) {
  const user = request.headers.get('x-config-user');
  const pass = request.headers.get('x-config-pass');

  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const dynamicPass = `${day}${month}`;

  return user === 'vmix' && pass === dynamicPass;
}

function parseValue(raw: string): ConfigValue {
  const v = raw
    .trim()
    .replace(/^"(.*)"$/, '$1')
    .replace(/^'(.*)'$/, '$1');
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return v;
}

function parseConf(content: string): AppConfig {
  const out: AppConfig = {};
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim();
    out[key] = parseValue(val);
  }
  return out;
}

/** ========== Tipos de retorno com erro discriminado ========== */
export type ConfigErrorCode =
  | 'VMIX_HOME_MISSING'
  | 'CONFIG_NOT_FOUND'
  | 'CONFIG_FORBIDDEN'
  | 'CONFIG_IS_DIR'
  | 'CONFIG_READ_ERROR'
  | 'CONFIG_PARSE_ERROR'
  | 'CONFIG_WRITE_ERROR';

export type ConfigLoadError = {
  success: false;
  error: {
    code: ConfigErrorCode;
    message: string;
    path?: string;
    details?: Record<string, unknown>;
  };
};

export type ConfigLoadOk = {
  success: true;
  data: AppConfig;
  path: string;
  mtimeMs: number;
  fromCache: boolean;
};

export type ConfigLoadResult = ConfigLoadOk | ConfigLoadError;

export type ConfigMetadata = {
  tag: string;
  description: string;
  group: string;
  type: 'STRING' | 'NUMBER' | 'BOOLEAN' | 'SELECT';
  selectOptions?: string[];
  value: any;
  hidden?: boolean;
};

/**
 * Lê e cacheia o arquivo de configuração:
 * caminho: <vmixHome>/config/vm-hub-web.conf
 */
export class ConfigService {
  static resolvePath(vmixHome?: string) {
    const base = vmixHome ?? process.env.VMIX_HOME ?? '';
    return path.join(base, 'config', `${SLUG}.conf`);
  }

  static load(vmixHome?: string): ConfigLoadResult {
    // 1) Validação do VMIX_HOME
    const base = (vmixHome ?? process.env.VMIX_HOME ?? '').trim();
    if (!base) {
      return {
        success: false,
        error: {
          code: 'VMIX_HOME_MISSING',
          message:
            'A variável de ambiente VMIX_HOME não está definida ou está vazia. Defina VMIX_HOME (ex.: /visualmix/).',
        },
      };
    }

    const file = this.resolvePath(base);
    let stat: fs.Stats;

    // 2) statSync: arquivo não encontrado / sem permissão / etc.
    try {
      stat = fs.statSync(file);
    } catch (err: any) {
      const code = err?.code as string | undefined;
      if (code === 'ENOENT') {
        return {
          success: false,
          error: {
            code: 'CONFIG_NOT_FOUND',
            message: 'Arquivo de configuração não encontrado.',
            path: file,
          },
        };
      }
      if (code === 'EACCES' || code === 'EPERM') {
        return {
          success: false,
          error: {
            code: 'CONFIG_FORBIDDEN',
            message: 'Sem permissão para acessar o arquivo de configuração.',
            path: file,
          },
        };
      }
      return {
        success: false,
        error: {
          code: 'CONFIG_READ_ERROR',
          message: 'Falha ao verificar o arquivo de configuração.',
          path: file,
          details: { code },
        },
      };
    }

    // 3) Caminho é diretório
    if (stat.isDirectory()) {
      return {
        success: false,
        error: {
          code: 'CONFIG_IS_DIR',
          message: 'O caminho aponta para um diretório, não um arquivo.',
          path: file,
        },
      };
    }

    // 4) Cache por mtime
    if (cachedConfig && stat.mtimeMs === cachedMtimeMs) {
      return {
        success: true,
        data: cachedConfig,
        path: file,
        mtimeMs: cachedMtimeMs,
        fromCache: true,
      };
    }

    // 5) Leitura do arquivo
    let raw: string;
    try {
      raw = fs.readFileSync(file, 'utf-8');
    } catch (err: any) {
      const code = err?.code as string | undefined;
      if (code === 'EACCES' || code === 'EPERM') {
        return {
          success: false,
          error: {
            code: 'CONFIG_FORBIDDEN',
            message: 'Sem permissão para ler o arquivo de configuração.',
            path: file,
          },
        };
      }
      if (code === 'EISDIR') {
        return {
          success: false,
          error: {
            code: 'CONFIG_IS_DIR',
            message: 'O caminho aponta para um diretório, não um arquivo.',
            path: file,
          },
        };
      }
      return {
        success: false,
        error: {
          code: 'CONFIG_READ_ERROR',
          message: 'Falha ao ler o arquivo de configuração.',
          path: file,
          details: { code },
        },
      };
    }

    // 6) Parse do conteúdo
    try {
      const parsed = parseConf(raw);
      cachedConfig = parsed;
      cachedMtimeMs = stat.mtimeMs;
      return {
        success: true,
        data: parsed,
        path: file,
        mtimeMs: stat.mtimeMs,
        fromCache: false,
      };
    } catch (err: any) {
      return {
        success: false,
        error: {
          code: 'CONFIG_PARSE_ERROR',
          message: 'Falha ao interpretar o arquivo de configuração.',
          path: file,
          details: { message: err?.message },
        },
      };
    }
  }

  static get(key: string, vmixHome?: string): ConfigValue | undefined {
    const res = this.load(vmixHome);
    if (!res.success) return undefined;
    return res.data[key];
  }

  static update(newConfig: AppConfig, vmixHome?: string): ConfigLoadResult {
    const base = (vmixHome ?? process.env.VMIX_HOME ?? '').trim();

    if (!base) {
      return {
        success: false,
        error: { code: 'VMIX_HOME_MISSING', message: 'VMIX_HOME não definida.' },
      };
    }

    const defaultRes = this.loadMetadataFromPath(DEFAULT_CONFIG_PATH, false);
    const defaultMap = new Map(defaultRes.map((item) => [item.tag, item]));

    const externalPath = this.resolvePath(base);
    const externalRes = fs.existsSync(externalPath)
      ? this.loadMetadataFromPath(externalPath, false)
      : [];
    const externalMap = new Map(externalRes.map((item) => [item.tag, item]));

    const lines: string[] = [];
    const allTags = Array.from(
      new Set([...defaultMap.keys(), ...externalMap.keys(), ...Object.keys(newConfig)]),
    );

    for (const tag of allTags) {
      const def = defaultMap.get(tag);
      const ext = externalMap.get(tag);

      // Valor que REALMENTE está no arquivo agora
      const oldValue = ext !== undefined ? ext.value : def?.value;
      const incomingValue = newConfig[tag];

      const isMasked = /^\*+$/.test(String(incomingValue).trim());

      let valueToSave;

      if (isMasked) {
        // Se for máscara, ignoramos o front e forçamos o valor que já estava no arquivo
        valueToSave = oldValue;
        if (tag === 'NEXT_PUBLIC_VM_AUTH_URL')
          console.log(` - Ação: Protegendo segredo. Mantendo original.`);
      } else {
        // Se não for máscara, salvamos o novo valor (ou mantemos o antigo se for nulo)
        valueToSave = incomingValue ?? oldValue;
        if (tag === 'NEXT_PUBLIC_VM_AUTH_URL') console.log(` - Ação: Atualizando para novo valor.`);
      }

      const group = ext?.group || def?.group;
      const description = ext?.description || def?.description;
      const type = ext?.type || def?.type;
      const options = ext?.selectOptions || def?.selectOptions;

      if (group) lines.push(`# @group ${group}`);
      if (description) lines.push(`# @description ${description}`);
      if (type) lines.push(`# @type ${type}`);
      if (type === 'SELECT' && options) lines.push(`# @options ${options.join(', ')}`);

      lines.push(`${tag}=${valueToSave}`);
      lines.push('');
    }

    try {
      fs.writeFileSync(externalPath, lines.join('\n').trim() + '\n', 'utf-8');
      cachedConfig = null;
      cachedMtimeMs = 0;
      return this.load(base);
    } catch (err: any) {
      return { success: false, error: { code: 'CONFIG_WRITE_ERROR', message: err.message } };
    }
  }

  /**
   * Lê os metadados (comentários + valores) priorizando o arquivo externo.
   * Caso falte informação de descrição ou tipo, recorre ao arquivo padrão.
   */
  static loadMetadata(
    vmixHome?: string,
  ): { success: true; data: ConfigMetadata[] } | ConfigLoadError {
    const base = (vmixHome ?? process.env.VMIX_HOME ?? '').trim();
    const externalPath = this.resolvePath(base);

    // 1. Carrega os metadados do arquivo padrão (template sempre completo)
    const defaultItems = this.loadMetadataFromPath(DEFAULT_CONFIG_PATH);
    const defaultMap = new Map(defaultItems.map((i) => [i.tag, i]));

    // 2. Carrega os metadados do arquivo externo (pode estar sem comentários)
    const externalExists = fs.existsSync(externalPath);
    const externalItems = externalExists ? this.loadMetadataFromPath(externalPath) : [];
    const externalMap = new Map(externalItems.map((i) => [i.tag, i]));

    // Se o arquivo externo não existir, retorna o conteúdo do padrão imediatamente
    if (!externalExists) {
      return { success: true, data: defaultItems };
    }

    // 3. Mescla as informações
    const result: ConfigMetadata[] = [];

    // Garantimos que todas as tags (do externo e as novas do padrão) apareçam
    const allTags = Array.from(new Set([...externalMap.keys(), ...defaultMap.keys()]));

    for (const tag of allTags) {
      const ext = externalMap.get(tag);
      const def = defaultMap.get(tag);

      result.push({
        tag,
        group: ext?.group || def?.group || 'Geral',
        // Se não houver descrição no arquivo do servidor, usa a do default.conf
        description: ext?.description || def?.description || '',
        type: ext?.type || def?.type || 'STRING',
        selectOptions: ext?.selectOptions || def?.selectOptions,
        hidden: ext?.hidden || def?.hidden || false,
        // O valor SEMPRE vem do externo se ele existir, caso contrário usa o default
        value: ext !== undefined ? ext.value : (def?.value as any),
      });
    }

    return { success: true, data: result };
  }

  /**
   * Função auxiliar para processar um arquivo .conf específico e extrair metadados
   */
  private static loadMetadataFromPath(filePath: string, mask = true): ConfigMetadata[] {
    if (!fs.existsSync(filePath)) return [];

    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split(/\r?\n/);
    const result: ConfigMetadata[] = [];
    let currentMeta: Partial<ConfigMetadata> = {};

    for (const line of lines) {
      const trimmed = line.trim();

      if (trimmed.startsWith('#')) {
        const comment = trimmed.replace(/^#\s?/, '');
        if (comment.startsWith('@description')) {
          currentMeta.description = comment.replace('@description', '').trim();
        } else if (comment.startsWith('@group')) {
          currentMeta.group = comment.replace('@group', '').trim();
        } else if (comment.startsWith('@type')) {
          currentMeta.type = comment.replace('@type', '').trim() as any;
        } else if (comment.startsWith('@options')) {
          currentMeta.selectOptions = comment
            .replace('@options', '')
            .trim()
            .split(',')
            .map((s) => s.trim());
        }
        continue;
      }

      const idx = trimmed.indexOf('=');
      if (idx !== -1) {
        const tag = trimmed.slice(0, idx).trim();
        const rawValue = trimmed.slice(idx + 1).trim();

        const isSensitive =
          mask && (tag.toLowerCase().includes('key') || tag.toLowerCase().includes('secret'));

        result.push({
          tag,
          group: currentMeta.group || 'Geral', // Grupo padrão caso não exista
          description: currentMeta.description || '',
          type: currentMeta.type || 'STRING',
          selectOptions: currentMeta.selectOptions,
          value: isSensitive ? SENSITIVE_MASK : parseValue(rawValue),
          hidden: isSensitive,
        });
        currentMeta = {};
      }
    }

    return result;
  }
}
