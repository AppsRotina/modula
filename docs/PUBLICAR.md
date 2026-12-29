# Como publicar o Lar

## Mudança só no app (telas)

Na pasta `Lar`:

```powershell
npm run build
npm test
npx vercel deploy --prod --yes
git push origin main
```

O `git push` também publica sozinho na Vercel. Depois, **feche e abra o app** no celular para ver a versão nova.

## Mudança no banco (SQL)

1. O arquivo novo fica em `supabase/migrations/` (nome com data na frente).
2. No Supabase: **SQL Editor → New query**, cole o conteúdo e clique em **Run**. Deve aparecer *Success*.
3. **Só depois** publique o app. Se o app novo ler uma coluna que ainda não existe, a tela para de carregar.

Regras: nunca editar nem apagar migrations antigas; mudanças só acrescentam (colunas e tabelas novas).

## Mudança numa função do servidor (pagamentos)

Na pasta `Lar`:

```powershell
npx supabase functions deploy <nome> --project-ref ecibpnkspqduadddrvws
```

Funções: `create-subscription`, `cancel-subscription`, `sync-subscription`, `buy-pack`, `webhooks-mercado-pago`.

## Segredos

Ficam só no painel do Supabase (**Edge Functions → Secrets**), nunca no código nem no chat:

- `MERCADO_PAGO_ACCESS_TOKEN`: token de **produção** do Mercado Pago
- `APP_URL`: endereço do app

Variáveis do app (Vercel e `.env.local`, que o git ignora): endereço e chave pública do Supabase.

## Se o app no celular não mudou

Feche o app de verdade, tirando ele da lista de apps abertos, e abra de novo. Se continuar igual, remova o ícone e instale de novo pelo navegador.
