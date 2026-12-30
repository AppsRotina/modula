# E-mails do Lar Planejado (SMTP próprio)

Os e-mails de login (confirmar cadastro, trocar senha, convite) saem pelo Supabase.
O envio grátis do Supabase manda **poucos e-mails por hora** e costuma cair no spam: para vender, use um serviço próprio.

## Passo a passo (você)

### 1. Domínio (se ainda não tiver)
Compre um domínio, por exemplo `seular.com.br` no **registro.br** (cerca de R$ 40/ano).

### 2. Resend (envio dos e-mails, grátis até 3.000/mês)
1. Crie a conta em **resend.com**.
2. **Domains → Add Domain** → digite o domínio.
3. O Resend mostra 3 ou 4 registros (TXT/MX). Copie cada um para o painel do domínio (no registro.br: **DNS → Editar zona**).
4. Espere ficar **Verified** (de minutos a algumas horas).
5. **API Keys → Create API Key** (permissão *Sending access*). Copie a chave **direto para o Supabase** no passo 3. Não mande no chat.

### 3. Supabase
**Authentication → Emails → SMTP Settings → Enable custom SMTP**:

| Campo | Valor |
|---|---|
| Sender email | `nao-responda@SEU-DOMINIO` |
| Sender name | `Lar Planejado` |
| Host | `smtp.resend.com` |
| Port | `465` |
| Username | `resend` |
| Password | a API Key do Resend |

Depois: **Authentication → Rate Limits → Rate limit for sending emails**: aumente para `30` por hora.

### 4. Modelos em português
**Authentication → Emails → Templates**: para cada modelo abaixo, troque o **Subject** e cole o **corpo** (aba *Source*).

---

## Confirmar cadastro (Confirm signup)

**Subject:** `Confirme seu cadastro no Lar Planejado`

```html
<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#0f172a">
  <h2 style="color:#240045">Bem-vinda ao Lar Planejado! 🏡</h2>
  <p>Falta só um passo: confirme seu e-mail para começar a organizar a casa.</p>
  <p style="margin:28px 0"><a href="{{ .ConfirmationURL }}" style="background:#c70b76;color:#fff;padding:14px 28px;border-radius:999px;text-decoration:none;font-weight:bold">Confirmar meu e-mail</a></p>
  <p style="color:#475569;font-size:13px">Se você não criou uma conta no Lar Planejado, ignore este e-mail.</p>
</div>
```

## Trocar senha (Reset password)

**Subject:** `Trocar a senha do Lar Planejado`

```html
<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#0f172a">
  <h2 style="color:#240045">Vamos criar uma senha nova</h2>
  <p>Recebemos um pedido para trocar a senha da sua conta no Lar Planejado.</p>
  <p style="margin:28px 0"><a href="{{ .ConfirmationURL }}" style="background:#c70b76;color:#fff;padding:14px 28px;border-radius:999px;text-decoration:none;font-weight:bold">Criar senha nova</a></p>
  <p style="color:#475569;font-size:13px">Se não foi você, ignore este e-mail: sua senha continua a mesma.</p>
</div>
```

## Trocar e-mail (Change email address)

**Subject:** `Confirme seu novo e-mail no Lar Planejado`

```html
<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#0f172a">
  <h2 style="color:#240045">Confirme seu novo e-mail</h2>
  <p>Toque no botão para usar <b>{{ .NewEmail }}</b> na sua conta do Lar Planejado.</p>
  <p style="margin:28px 0"><a href="{{ .ConfirmationURL }}" style="background:#c70b76;color:#fff;padding:14px 28px;border-radius:999px;text-decoration:none;font-weight:bold">Confirmar novo e-mail</a></p>
  <p style="color:#475569;font-size:13px">Se não foi você, ignore este e-mail.</p>
</div>
```

## Link mágico (Magic link)

**Subject:** `Seu link para entrar no Lar Planejado`

```html
<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#0f172a">
  <h2 style="color:#240045">Entrar no Lar Planejado</h2>
  <p style="margin:28px 0"><a href="{{ .ConfirmationURL }}" style="background:#c70b76;color:#fff;padding:14px 28px;border-radius:999px;text-decoration:none;font-weight:bold">Entrar</a></p>
  <p style="color:#475569;font-size:13px">O link vale por pouco tempo. Se não foi você, ignore este e-mail.</p>
</div>
```

## Teste final
Crie uma conta nova com outro e-mail e veja se a confirmação chega **na caixa de entrada** (não no spam), com o remetente **Lar Planejado**.
