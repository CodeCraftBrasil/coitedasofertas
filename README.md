# Coiote das Promoções

Site para divulgar ofertas do Mercado Livre. Você cola o link, o sistema busca nome, foto e preço sozinho, e um botão de renovar atualiza as ofertas.

## Como usar

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

Painel secreto: `/caverna`  
A senha fica só como hash em `.env.local` (`ADMIN_PASSWORD_HASH`). Para gerar outro hash: `node scripts/hash-password.mjs`

## Automação

1. Cole o link do produto no painel. A API pública do Mercado Livre preenche título, imagem e preço.
2. Clique em **Renovar preços** para atualizar tudo de uma vez.
3. No ar (Vercel), o cron em `vercel.json` chama `/api/deals/refresh` a cada 30 minutos.

## Comunidade

- WhatsApp: https://chat.whatsapp.com/HcbHmJeeGsYGQL7vIhya57
- Telegram: https://t.me/+DGWcWuJ4iDM0ZTc5
