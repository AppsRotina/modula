# Lar — Resumo do projeto

App para organizar a casa: limpeza, receitas, cardápio, compras e gastos. Funciona como PWA (instalável no celular) e é vendido por assinatura.

---

## 1. Escopo funcional

| Área | O que faz |
|---|---|
| **Início** | Resumo do dia: tarefas de hoje, refeições e lista de compras. O número principal vem primeiro. |
| **Limpeza** | Biblioteca de tarefas, montagem do cronograma, abas Hoje e Calendário, marcar como feita e modo férias (pausa as tarefas). |
| **Receitas** | Cadastro com ingredientes ligados à tabela TACO (nutrição). Inclui o pacote pago **Receitas Saudáveis**. |
| **Cardápio** | Planejar refeições por dia, semana ou mês a partir das receitas. |
| **Compras** | Lista compartilhada e carrinho com preço pago. Também aceita:<ul><li>**voz**: "o que vou comprar" e "o que já comprei", com correção de nomes;</li><li>**importar nota fiscal**.</li></ul> |
| **Gastos** | Histórico de compras, preço por produto (normalizado por kg, L ou unidade), ajuste de alimento e embalagem, e apagar compra. |
| **Avisos (push)** | Pela manhã, as tarefas do dia. À noite, as refeições de amanhã. Também avisa quando "Fulano colocou itens na lista" e quando o teste grátis está acabando. |
| **Perfil / Casa** | Membros, convites, várias casas, avisos e modo férias. |
| **Assinatura** | 7 dias grátis, depois R$ 29,90/mês. O pacote de receitas custa R$ 39,90 (cartão ou Pix). O pagamento é pelo Mercado Pago. |

### 1.1 Funcionalidades detalhadas (criar, editar, apagar)

**Tarefas de limpeza divididas por pessoa** (`cleaning_tasks.assignee`)

| Ação | Como funciona |
|---|---|
| **Escolher o responsável** | Ao criar ou editar uma tarefa, escolhe-se um membro da casa (ou "qualquer um"). |
| **Ver quem faz** | O cartão da tarefa mostra as iniciais do responsável. |
| **Trocar ou tirar** | É só editar a tarefa. Se a pessoa sair da casa, a tarefa fica sem responsável. |
| **Cronograma pronto** | As tarefas criadas pelo "Montar cronograma" começam sem responsável e são divididas depois. |

**Receitas** (`lar/receitas/dados.ts`: `salvar`, `remover`, `favoritar`)

| Ação | Como funciona |
|---|---|
| **Criar** | Nome, porções, tempo, modo de preparo e ingredientes. Cada ingrediente tem quantidade e unidade e é **ligado a um alimento da TACO**, o que permite calcular a nutrição. |
| **Editar** | Abre a receita, altera qualquer campo e os ingredientes, e salva. |
| **Apagar** | Remove a receita e os ingredientes dela, depois de confirmar. |
| **Favoritar** | Marca e desmarca a receita, que aparece primeiro na lista. |
| **Usar** | Leva a receita ao cardápio e gera os itens da lista de compras. |
| Pacote pago | As receitas do pacote são **só leitura**: só aparecem para quem comprou e não podem ser editadas nem apagadas. |

**Lista de compras** (`lar/compras/dados.ts`: `salvar`, `apagar`, `finalizar`)

| Ação | Como funciona |
|---|---|
| **Adicionar produto** | Por busca, digitação ou voz. A busca sugere alimentos da **TACO** e itens de casa (limpeza, higiene). |
| **Campos do produto** | <ul><li>nome;</li><li>quantidade e unidade;</li><li>**categoria** (hortifrúti, carnes, laticínios, limpeza etc., usada para agrupar a lista);</li><li>**valor pago**;</li><li>embalagem (ex.: 500 g, 1 L);</li><li>**ligação com a TACO**.</li></ul> |
| **Editar** | Muda a quantidade, o valor, a categoria ou o alimento ligado. |
| **Apagar** | Remove o item da lista. |
| **Carrinho** | Ao marcar o item como pego, ele vai para o carrinho com o valor. O total aparece na hora. |
| **Finalizar compra** | Informa a loja e salva o histórico com os totais. O que faltou passa para a próxima lista. |
| **Sem internet** | As mudanças ficam numa fila no aparelho e são enviadas quando a conexão volta. |
| **Tempo real** | Todos da casa veem a lista atualizada na hora. |

**Ligação com a TACO:**
- o produto comprado (ex.: "Queijo minas 500 g") é ligado a um alimento da TACO e à embalagem (`lar_product_links`);
- com isso, o app calcula o **preço por kg, L ou unidade** em Gastos e a nutrição nas receitas;
- produtos antigos sem ligação podem ser ajustados em **Gastos → Preço dos produtos → Ajustar**.

### 1.2 Plano grátis x plano completo

Nos 7 dias de teste, tudo fica liberado. Depois, sem assinatura, a casa continua no **plano grátis**. As partes pagas mostram um cadeado com o botão "Assinar".

| Área | Grátis | Completo (R$ 29,90/mês) |
|---|---|---|
| Limpeza | Tarefas uma por uma, Hoje, Calendário do mês | Cronograma automático, Acompanhamento, Calendário da semana |
| Receitas | Até 5 | Sem limite |
| Cardápio | Livre | Livre |
| Compras | Lista à mão: adicionar, marcar e apagar | Valores e resumo, Gastos, voz, nota fiscal |
| Pessoas | Só 1 (não convida) | Até 3 |
| Avisos no celular | — | Sim |

A regra fica em `lib/Premium.tsx` (`usePago`, `SoNoPago`, `GRATIS`). Os convites também são travados no banco (`lar_casa_paga`).

**Fora do escopo por enquanto:** foto de cupom lida por IA e versões nas lojas (Play Store e App Store).

---

## 2. Fluxo de usuários

```
Cadastro/Login ─► Cria ou entra numa Casa (convite) ─► Teste grátis de 7 dias
        │
        ▼
   Início (resumo)
   ├─ Limpeza:  Biblioteca ─► Montar cronograma ─► Hoje: marcar feita
   ├─ Receitas: Criar/ver ─► (pacote pago: comprar ─► liberar)
   ├─ Cardápio: Escolher receitas por dia ─► gera itens p/ lista
   ├─ Compras:  Lista (digitar/voz) ─► Carrinho c/ preço ─► Finalizar
   │            └─ ou Importar nota / "o que já comprei" (voz)
   ├─ Gastos:   Ver compras ─► preço por produto ─► ajustar/apagar
   └─ Perfil:   Membros, convites, avisos, assinatura
        │
        ▼
 Fim do teste ─► Assinar (Mercado Pago) ─► webhook libera o acesso
```

**Papéis:**
- **Dono da casa:** gerencia membros e a assinatura.
- **Membro:** usa as áreas que a casa compartilha.

---

## 3. Modelagem de dados (Supabase / Postgres)

Todos os dados ficam presos à **casa** (`organization_id`) e são protegidos por RLS através de `is_member_of()`.

**Base (núcleo SaaS)**

| Tabela | Papel |
|---|---|
| `profiles`, `user_settings` | Usuário e preferências |
| `organizations` | Casa |
| `organization_members`, `member_permissions` | Quem participa e o que pode fazer |
| `roles`, `permissions`, `role_permissions` | Papéis e permissões |
| `invitations` | Convites para a casa |
| `audit_logs` | Registro de ações |
| `products`, `plans`, `plan_modules`, `product_modules`, `organization_modules`, `product_config` | Planos e módulos liberados |
| `subscriptions` | Assinatura (status, teste, Mercado Pago) |

**Lar**

| Tabela | Papel |
|---|---|
| `cleaning_tasks` | Tarefas de limpeza e a regra de repetição |
| `cleaning_occurrences` | Cada vez que a tarefa foi feita ou pulada |
| `recipes`, `recipe_ingredients` | Receitas e ingredientes |
| `lar_foods` | Tabela TACO (alimentos e nutrição) |
| `meal_plan` | Cardápio (dia, refeição, receita) |
| `shopping_lists`, `shopping_items` | Listas e itens (quantidade, preço pago, base kg/L/un) |
| `lar_product_links` | Liga o nome do produto ao alimento TACO e à embalagem |
| `lar_products`, `lar_purchases` | Produtos avulsos (pacote) e compras |
| `lar_pack_recipes`, `lar_pack_recipe_content` | Receitas do pacote pago, liberadas só para quem comprou |
| `lar_push_subscriptions` | Celulares inscritos, tipos de aviso, horários e fuso |
| `lar_push_log` | Evita aviso repetido (sem acesso pelo app) |

**Relações principais:**
- `organizations` 1─N `organization_members` N─1 `profiles`.
- `organizations` 1─N em todas as tabelas do Lar.
- `recipes` 1─N `recipe_ingredients` N─1 `lar_foods`.
- `meal_plan` N─1 `recipes`.
- `shopping_lists` 1─N `shopping_items`.

---

## 4. Requisitos não funcionais

- **Segurança:**
  - RLS em todas as tabelas;
  - chaves secretas só no Supabase (Mercado Pago, VAPID, service role);
  - webhook validado;
  - nada sensível no navegador.
- **Privacidade (LGPD):**
  - dados por casa;
  - exclusão de conta;
  - não guardar CPF de notas fiscais.
- **Desempenho:**
  - botões reagem em 0,1s;
  - páginas carregadas sob demanda (lazy);
  - o service worker não usa cache, para não prender versões antigas.
- **Usabilidade:**
  - celular primeiro, conferido em 375px;
  - o número importante vem primeiro;
  - fontes 40/28/16/13 e grade de 8 pontos;
  - bordas cinza;
  - valores nunca quebram no meio;
  - botão Voltar no topo.
- **Disponibilidade:** Vercel (app) e Supabase (banco e funções), com cron a cada 15 min para os avisos.
- **Qualidade:**
  - lógica pura separada em arquivos com testes (vitest, 87 testes);
  - checagem de tipos (tsc) antes de publicar.
- **Idioma:** PT-BR, fuso America/Sao_Paulo e moeda R$.

---

## 5. Configurações técnicas

| Item | Valor |
|---|---|
| Front-end | React 19, Vite, TypeScript, react-router, lucide-react |
| Testes | vitest (`cd apps/web && npx vitest run`) |
| Hospedagem | Vercel: https://lar.rotinaplanejada.com.br (reserva: https://modula-lemon.vercel.app) |
| Banco/Auth | Supabase, projeto `ecibpnkspqduadddrvws` |
| Funções (Deno) | `create-subscription`, `sync-subscription`, `cancel-subscription`, `buy-pack`, `webhooks-mercado-pago`, `send-notifications` |
| Agendamento | pg_cron + pg_net: job `lar-avisos` a cada 15 min |
| Push | Web Push (VAPID): `public/sw.js`, `lib/avisos.ts` |
| PWA | `manifest` linkado no `index.html`, display standalone |
| Pagamentos | Mercado Pago (assinatura e pagamento único) |
| Repositório | GitHub `AppsRotina/modula`, branch `main` |

**Segredos no Supabase (nunca no código):** `MERCADO_PAGO_ACCESS_TOKEN`, `APP_URL`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`.

**Fluxo de publicação:** tsc → vitest → build → commit → `vercel deploy --prod` → `git push`. O SQL novo é sempre rodado **antes** de publicar o código que depende dele.

**Pastas:**
- `apps/web/src`: o app (`lar/`, `standalone/`, `lib/`);
- `supabase/migrations`: o banco;
- `supabase/functions`: as funções;
- `docs/`: guias (PUBLICAR, PAGAMENTOS, EMAILS, este arquivo).

---

## 6. Pendências para lançar

1. E-mail próprio (SMTP, ver `EMAILS.md`).
2. Domínio e marca.
3. Regras de pagamento das lojas.
4. Política de privacidade e LGPD.
5. Backup.
6. Monitoramento de erros.
7. Beta testers.
8. Foto de cupom com IA.
9. Empacotar para as lojas.
