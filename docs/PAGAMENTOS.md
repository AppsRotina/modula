# Pagamentos do Lar (Mercado Pago)

## O que se vende

| Produto | Preço | Como paga |
|---|---|---|
| Assinatura do app | R$ 29,90 por mês, depois de **7 dias grátis** | Cartão, pelo Mercado Pago |
| Pacote **Receitas Saudáveis** | R$ 39,90, uma vez só | Cartão (página do Mercado Pago) ou **Pix direto no app** (QR Code e copia e cola) |

## Como funciona

1. O app chama uma função do servidor (`create-subscription` ou `buy-pack`).
2. A função cria o pagamento no Mercado Pago com o token de produção.
3. O Mercado Pago avisa o resultado na função `webhooks-mercado-pago`, que libera o acesso.
   - O pacote usa a referência `pack:<casa>:<produto>`.
   - No Pix, o app também confere sozinho a cada 5 segundos.
4. **Reembolso tira o acesso.** É de propósito: quem recebe o dinheiro de volta perde o pacote.

## Configuração no Mercado Pago (já feita)

- Credenciais de **produção** ativadas. O token fica só no Supabase, em `MERCADO_PAGO_ACCESS_TOKEN`.
- Webhook de produção apontando para a função `webhooks-mercado-pago`.

## Se der erro

- **"Unauthorized use of live credentials"**: o token salvo é de teste. Troque pelo de produção.
- **Pix não gera**: publique de novo a função `buy-pack` (veja [PUBLICAR.md](PUBLICAR.md)).
- **Pagou e não liberou**: confira no Mercado Pago se o pagamento está *aprovado*. Se estiver, publique de novo a função `webhooks-mercado-pago` e reenvie a notificação pelo painel do Mercado Pago.
