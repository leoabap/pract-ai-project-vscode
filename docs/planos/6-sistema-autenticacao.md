# Plano de Ação – Fase 6: Sistema de Autenticação

## Objetivo
Proteger endpoints dos prestadores de serviço, garantindo que apenas usuários autenticados possam acessar e modificar recursos sensíveis da API.

---

## Etapa 6.1: JWT Setup

### 6.1.1 Instalar e Configurar @fastify/jwt
- Adicionar a dependência `@fastify/jwt` ao projeto.
- Configurar o plugin no Fastify, definindo a chave secreta via variável de ambiente.

### 6.1.2 Criar Middleware de Autenticação
- Implementar middleware para validar o token JWT em rotas protegidas.
- Garantir que o middleware retorne erro apropriado em caso de token inválido ou ausente.

### 6.1.3 Definir Estratégia de Login
- Definir login por email e senha para o prestador (Provider).
- Garantir que a senha seja armazenada de forma segura (hash, ex: bcrypt).

---

## Etapa 6.2: Autenticação do Provider

### 6.2.1 Atualizar Modelo Provider
- Adicionar campo `password` (hash) ao modelo `Provider` no Prisma.
- Gerar e aplicar a migration correspondente.

### 6.2.2 Implementar Endpoints de Autenticação
- `POST /api/auth/login`: Recebe email e senha, valida credenciais, retorna JWT e refresh token.
- `POST /api/auth/refresh`: Recebe refresh token, valida e retorna novo JWT.

### 6.2.3 Proteger Endpoints Sensíveis
- Identificar endpoints que exigem autenticação (ex: cadastro/edição de serviços, horários, visualização de agendamentos, faturamento).
- Aplicar middleware de autenticação nessas rotas.

---

## Observações
- Seguir requisitos de segurança: nunca armazenar senha em texto puro.
- Garantir respostas rápidas (<2s) conforme requisitos não funcionais.
- Documentar endpoints protegidos e fluxo de autenticação.

---

## Checklist de Implementação

---

## Integração com Itens Pendentes (TODO.md)

Durante a implementação da autenticação, é necessário também:

- [ ] Atualizar o schema de validação de service para não receber o providerId diretamente do cliente.
- [ ] Implementar a associação entre service e provider ao cadastrar um novo service, utilizando o provider autenticado (logado).
- [ ] Atualizar o schema de validação de schedule para não receber o providerId diretamente do cliente.
- [ ] Implementar a associação entre schedule e provider ao cadastrar um novo schedule, utilizando o provider autenticado (logado).

Esses itens garantem que a relação entre serviços/horários e prestadores seja feita de forma segura, baseada no usuário autenticado, e não em dados enviados pelo cliente.

---

## Checklist de Implementação
- [x] Instalar e configurar @fastify/jwt
- [x] Criar middleware de autenticação JWT
- [x] Atualizar modelo Provider com campo password (hash)
- [x] Implementar hash de senha no cadastro/edição de Provider
- [x] Implementar endpoint de login (`/api/auth/login`)
- [x] Implementar endpoint de refresh (`/api/auth/refresh`)
- [x] Proteger endpoints sensíveis com middleware
- [x] Atualizar schema de validação de service para não receber providerId
- [x] Associar service ao provider logado no cadastro
- [x] Atualizar schema de validação de schedule para não receber providerId
- [x] Associar schedule ao provider logado no cadastro
- [x] Documentar fluxo de autenticação e endpoints protegidos
