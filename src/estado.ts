import { MODELOS, type Turno } from './dominio/calculo';

export interface Estado {
  system: string;
  turnos: Turno[];
  modeloId: string;
}

const CHAVE = 'contador-tokens:v1';

let seq = 0;
/** Sem crypto.randomUUID: ele não existe em http fora de localhost (acesso pela rede local, R12). */
export const novoId = () => `${Date.now().toString(36)}-${(seq++).toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const novoTurno = (usuario = '', assistente = ''): Turno => ({ id: novoId(), usuario, assistente });

export function estadoExemplo(): Estado {
  return {
    system: 'Você é um assistente que explica conceitos de tecnologia de forma simples, em português.',
    turnos: [
      novoTurno(
        'O que é um token em um modelo de linguagem?',
        'Um token é um pedaço de texto que o modelo processa de uma vez: pode ser uma palavra inteira, parte de uma palavra ou um sinal de pontuação. Em português, uma palavra costuma virar um ou mais tokens.',
      ),
      novoTurno(
        'E por que conversas longas custam mais?',
        'Porque o modelo não tem memória entre as mensagens: a cada nova pergunta, todo o histórico da conversa é enviado de novo. Assim, os tokens de entrada crescem a cada turno, e você paga por eles todas as vezes.',
      ),
      novoTurno(
        'Então é melhor abrir uma conversa nova para assuntos diferentes?',
        'Sim. Para um assunto novo, uma conversa nova evita reenviar um histórico que não ajuda em nada, deixa a resposta mais focada e reduz o custo.',
      ),
    ],
    modeloId: 'claude-sonnet-5-5',
  };
}

export const estadoVazio = (): Estado => ({ system: '', turnos: [novoTurno()], modeloId: 'claude-sonnet-5-5' });

function valido(e: unknown): e is Estado {
  if (!e || typeof e !== 'object') return false;
  const x = e as Record<string, unknown>;
  return (
    typeof x.system === 'string' &&
    typeof x.modeloId === 'string' &&
    MODELOS.some((m) => m.id === x.modeloId) &&
    Array.isArray(x.turnos) &&
    x.turnos.every(
      (t) => t && typeof t.id === 'string' && typeof t.usuario === 'string' && typeof t.assistente === 'string',
    )
  );
}

export function carregar(): Estado {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) {
      const e: unknown = JSON.parse(bruto);
      if (valido(e)) return { system: e.system, turnos: e.turnos, modeloId: e.modeloId };
    }
  } catch {
    // localStorage indisponível ou conteúdo corrompido: começa do exemplo.
  }
  return estadoExemplo();
}

export function salvar(e: Estado): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(e));
  } catch {
    // Sem espaço ou modo privado: segue sem persistir.
  }
}
