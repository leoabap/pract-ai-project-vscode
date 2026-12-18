# Decisões Técnicas – TWAgenda (MVP)

## Arquitetura
- Monolito Modular (API REST)
- Justificativa: Simplicidade, menor custo, entrega rápida, fácil evolução para MVP

## Linguagem e Framework
- Node.js com TypeScript
- Fastify
- Justificativa: Produtividade, robustez, performance, fácil integração com PostgreSQL

## Banco de Dados
- PostgreSQL
- Justificativa: Modelo relacional, integridade transacional, recursos avançados

## ORM
- Prisma
- Justificativa: Tipagem automática, migrações simples, ótima integração com Node.js/TypeScript

## Envio de E-mails
- Nodemailer
- Justificativa: Simplicidade, controle total, integração direta com SMTP

## Autenticação
- JWT (JSON Web Token)
- Justificativa: Stateless, fácil de proteger rotas, padrão de mercado para APIs

## Infraestrutura/Deploy
- Fly.io
- Justificativa: Deploy simples, escalabilidade automática, banco gerenciado, baixo custo inicial

## CI/CD
- GitHub Actions
- Justificativa: Automação de build/test/deploy, integração nativa com GitHub

## Monitoramento/Observabilidade
- Não incluso no MVP
- Justificativa: Foco em entrega rápida e simplicidade

## Bibliotecas Essenciais

### Core
- fastify: framework principal da API
- @fastify/jwt: autenticação JWT integrada ao Fastify
- @prisma/client: acesso ao banco via Prisma
- prisma: CLI para migrações e geração de tipos
- nodemailer: envio de e-mails

### Validação e Utilidades
- zod: validação de dados de entrada (ou alternativa similar)
- date-fns: manipulação de datas e horários
- dotenv: gerenciamento de variáveis de ambiente

### Outros (opcional)
- @fastify/cors: habilitar CORS se necessário
- @fastify/rate-limit: proteção contra abuso de endpoints
- @fastify/swagger: documentação automática da API

---

Essas decisões garantem produtividade, baixo custo, facilidade de manutenção e ótima base para evolução futura.
