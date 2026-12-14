# Consultório Dr. Lucas Andrade Ferraz

Site de um consultório odontológico com agendamento online e painel da recepção.

**No ar:** https://dr-lucas-ferraz.vercel.app

> Consultório fictício, criado como demonstração. Nome, CRO, endereço e horários são exemplos.

## O que tem

- Agendamento em 4 passos, com horários livres de verdade
- Página "Meu horário", onde o paciente confere ou cancela a consulta
- Painel `/recepcao` com agenda do dia, confirmações e folgas
- Login do painel com sessão assinada e limite de tentativas
- Página de privacidade (LGPD)

## Tecnologias

Next.js 16 (App Router), React, TypeScript e Tailwind CSS v4. Hospedado na Vercel.

## Como rodar

```bash
npm ci
npm run dev
```

### Variáveis de ambiente

Copie `.env.example` para `.env.local`. Em produção, o painel só abre com `ADMIN_USER`, `ADMIN_PASSWORD` e `SESSION_SECRET` configurados; sem elas, o login fica bloqueado. Com `KV_REST_API_URL` e `KV_REST_API_TOKEN` (Upstash Redis), os dados ficam salvos; sem eles, ficam em arquivos locais.

Antes de publicar: `npx tsc --noEmit`, `npm run lint` e `npm run build`.

---

Feito por [Thiago Jardim](https://www.thiagojardim.dev).
