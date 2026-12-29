# CLAUDE.md: Lar

App da casa (limpeza, receitas, cardápio, compras). PWA em React. Visão geral em [README.md](README.md).

## Como falar com a dona do projeto

- Sempre em **português do Brasil**, simples, com passos curtos e numerados. Ela tem pouco tempo.
- Termine **toda** resposta com:
  > 💡 **Dica para pedir da próxima vez:**
  > - **Com suas palavras:** um jeito simples de pedir.
  > - **Como profissional:** o mesmo pedido com termos técnicos, cada termo explicado em poucas palavras.
- Diga o que foi testado e o que **não** foi, por exemplo "não testei no seu celular".
- Antes de apagar arquivos ou dados, mostre a lista e espere o OK.

## Comandos

Rode da pasta `Lar`, não da raiz do usuário (o shell às vezes volta para outra pasta):

| O quê | Comando |
|---|---|
| Typecheck | `cd apps/web && npx tsc --noEmit -p .` (nunca `npx tsc` na raiz: instala o pacote errado) |
| Testes | `cd apps/web && npx vitest run` |
| Build | `npm run build --prefix apps/web` |
| Dev | `npm --prefix apps/web run dev` (porta 5174/5180) |
| Publicar | `npx vercel deploy --prod --yes` e depois `GIT_TERMINAL_PROMPT=0 git push -q origin main` |

Fluxo de toda mudança: **tsc → vitest → build → commit → deploy → push**. Commits em português.

## Estrutura

```
apps/web/src/
  lar/<area>/        limpeza, receitas, cardapio, compras
    XxxPage.tsx      rotas da área
    dados.ts         leitura/gravação no Supabase (hooks useXxx)
    regras.ts        lógica pura, sem tela, com testes em *.test.ts
    <area>.css       estilos da área (carrega junto com a página)
  standalone/        shell (menu, login, assinatura, perfil), shell.css, visual.css
  lib/               ui.tsx (Botao, Estado, Campo...), supabase.ts, base.css (tokens)
supabase/
  migrations/        histórico do banco: só acrescentar, nunca editar/apagar antigas
  functions/         pagamentos (create/cancel/sync-subscription, buy-pack, webhooks-mercado-pago)
```

Regras de código:
- Lógica nova vai em arquivo puro (`regras.ts`, `nota.ts`, `voz.ts`) **com teste**; a tela só chama.
- Textos da interface em português, para leigos, sem jargão.
- Toda tabela tem `organization_id` + RLS com `public.is_member_of(organization_id)`.

## Visual (CSS)

- Tokens em `lib/base.css` (`--fin-acao`, `--fin-titulo`, `--fin-borda`, `--fin-superficie`...). **`--fin-primaria` não é token próprio**, só um apelido de `--fin-acao`.
- Ajustes globais em `standalone/visual.css`, com prefixo `.fin-root` para valer por cima do CSS das páginas, que carrega depois.
- Escala de fonte: **40** (número em destaque) / **28** / **16** / **13**. Espaços em múltiplos de **8**.
- Número que importa vem **primeiro**, rótulo embaixo. Valores em reais nunca quebram linha (`nowrap`).
- Bordas cinza neutras. A dona **não quer** fundo degradê nem cartões de vidro.
- Botões reagem em 0,1 s. Mobile primeiro: conferir em 375 px.
- Classes compartilhadas (`lar-chips`, `lar-hbar`, `lar-mes`) estão em `limpeza.css`: importe-o se usar fora da Limpeza.
- Cor forte de cômodo: `corForte(key)` em `limpeza/catalogo.ts`.

## Banco (Supabase `ecibpnkspqduadddrvws`)

- O MCP do Supabase **não tem permissão** (execute_sql e logs dão *permission denied*). **A dona roda o SQL** no SQL Editor: entregue o SQL pronto e o arquivo em `supabase/migrations/AAAAMMDDHHMMSS_nome.sql`.
- **Nunca publique** código que lê coluna ou tabela nova antes de ela confirmar que rodou o SQL. Confira com curl usando a chave anon: `.../rest/v1/<tabela>?select=<coluna>&limit=1` deve dar `[]` e não erro PGRST.
- Funções do servidor: ela publica com `npx supabase functions deploy <nome> --project-ref ecibpnkspqduadddrvws`.
- `supabase.functions.invoke` devolve `data: null` quando a resposta não é 2xx; leia o erro em `r.error.context.json()`.
- Canais realtime precisam de nome único (`x-${casa}-${random}`).

## Segurança e privacidade

- **Nunca** peça nem mostre tokens ou chaves (Mercado Pago, service role, API keys). Ela cola os segredos direto no painel do Supabase.
- Notas fiscais e prints podem ter CPF e nome: não repita, não guarde, não envie para lugar nenhum. Apague cópias temporárias.
- Não contorne captcha (o portal NFC-e de MG tem reCAPTCHA: a importação é por copiar e colar o texto).
- Pagar, reembolsar e logar é com ela. Reembolso **tira** o acesso ao pacote, de propósito.
- Não copie receitas de terceiros para o pacote pago.

## Ambiente

- Windows + Git Bash. Não tem python: use scripts `node` na pasta de rascunho.
- Edição em massa: script node com `replace` e um aviso `MISS` quando o trecho não for encontrado.
- `.claude/launch.json` é local: não faça commit dele (evite `git commit -a`).

## Pendências conhecidas

- Foto de nota com IA (precisaria de chave da Anthropic no Supabase): adiado.
- Notificações, LGPD/Capacitor para as lojas, SMTP próprio: futuro.
