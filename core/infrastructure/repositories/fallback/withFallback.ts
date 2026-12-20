/**
 * Fallback de leitura: CMS primeiro, seeds estáticos quando o CMS falha.
 *
 * Por que isso existe: o site é gerado estaticamente. Se o CMS estiver fora
 * no momento do `npm run generate`, sem fallback o build inteiro quebra e
 * não sai release nenhuma. Com fallback, sai um site com o conteúdo do
 * seed — desatualizado, mas no ar.
 *
 * O preço disso é real e precisa ficar visível: um build que caiu no seed
 * publica conteúdo antigo *parecendo* conteúdo novo. Por isso cada queda
 * grita no log do build, com a operação e o motivo. Se aparecer
 * `[cms] FALLBACK` na saída do generate, o que foi publicado não veio do
 * CMS — vale conferir antes de promover o deploy.
 *
 * Só erro aciona o fallback. Resposta válida passa como está, mesmo vazia:
 * - lista vazia é uma resposta legítima do CMS (nenhum projeto cadastrado),
 *   não uma falha;
 * - `null` em `findBySlug` é "não existe", e tem que continuar virando 404.
 *   Servir o seed aí inventaria uma página que o CMS não tem.
 */

/** Conta as quedas do processo atual, para o resumo no fim do build. */
let quedas = 0

/** Quantas vezes o fallback foi acionado desde que o processo subiu. */
export function totalDeQuedas(): number {
  return quedas
}

/** Zera o contador. Existe para os testes não vazarem estado entre casos. */
export function zerarQuedas(): void {
  quedas = 0
}

function motivo(erro: unknown): string {
  if (erro instanceof Error) return erro.message
  return String(erro)
}

/**
 * Roda `principal`; se ela lançar, avisa e devolve `reserva`.
 *
 * `operacao` é o rótulo que aparece no log — use algo que identifique a
 * chamada, como `listProjects(pt-BR)`.
 */
export async function comFallback<T>(
  operacao: string,
  principal: () => Promise<T>,
  reserva: () => Promise<T>,
): Promise<T> {
  try {
    return await principal()
  } catch (erro) {
    quedas += 1
    console.warn(`[cms] FALLBACK para os seeds estáticos em ${operacao}: ${motivo(erro)}`)
    return reserva()
  }
}
