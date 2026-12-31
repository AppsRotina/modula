# Lar

App da casa: **limpeza**, **receitas**, **cardápio** e **compras**, para a família toda.
Funciona no celular como aplicativo (PWA) e no computador.

- No ar: https://lar.rotinaplanejada.com.br (reserva: https://modula-lemon.vercel.app)
- Código: https://github.com/AppsRotina/modula
- Banco e login: Supabase (projeto `ecibpnkspqduadddrvws`)

## O que o app tem

| Área | O que faz |
|---|---|
| Limpeza | Tarefas de hoje, calendário (semana e mês), biblioteca de tarefas, montar cronograma por perguntas, acompanhamento por cômodo e período |
| Receitas | Receitas da casa com custo por porção (preços das compras + tabela TACO) e o pacote pago **Receitas Saudáveis** |
| Cardápio | Refeições da semana e do mês, cores por refeição, gerar lista de compras |
| Compras | Lista, cesta, importar nota fiscal (NFC-e), falar a lista ou o que comprou, gastos por mês e por produto |
| Conta | Casa, pessoas e convites, teste grátis de 7 dias, assinatura mensal, meus dados (LGPD) |

## Pastas

```
apps/web/            o app (React + Vite + TypeScript)
  src/lar/           as quatro áreas: limpeza, receitas, cardapio, compras
  src/standalone/    login, menu, assinatura, perfil, pessoas, visual geral
  src/lib/           tema, componentes e ligação com o Supabase
supabase/
  migrations/        histórico do banco (não apagar nem editar as antigas)
  functions/         pagamentos: assinatura, pacote de receitas, Pix e webhook
docs/
  PUBLICAR.md        como publicar uma mudança e rodar SQL
  PAGAMENTOS.md      assinatura, pacote, Pix e Mercado Pago
  EMAILS.md          e-mail próprio (Resend) e modelos em português
```

## Comandos (na pasta Lar)

```powershell
npm run build        # gera o app
npm test             # roda os testes
```

Como publicar: veja [docs/PUBLICAR.md](docs/PUBLICAR.md).
