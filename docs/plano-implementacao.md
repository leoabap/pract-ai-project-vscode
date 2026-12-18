# Plano de Implementação – TWAgenda (MVP)

## Estado Atual do Projeto
O projeto já possui uma estrutura básica com:
- ✅ Configuração inicial do Fastify
- ✅ Setup do TypeScript e build scripts
- ✅ Configuração básica do Prisma (sem models definidos)
- ✅ Endpoint de ping funcional
- ✅ Estrutura de pastas organizada
- ✅ Docker compose configurado

## Etapas de Implementação (Baby Steps)

### Fase 1: Fundação do Sistema
**Objetivo:** Estabelecer a base sólida do sistema com configurações essenciais

#### Etapa 1.1: Configuração do Ambiente (CONCLUÍDO ✅)
- ✅ Setup inicial do projeto Node.js + TypeScript
- ✅ Configuração do Fastify
- ✅ Setup do Prisma
- ✅ Estrutura de pastas

#### Etapa 1.2: Configuração do Banco de Dados
- [ ] Definir schema do banco no `schema.prisma` com as entidades básicas:
  - Model `Provider` (prestador de serviço)
  - Model `Service` (serviços oferecidos)
  - Model `Schedule` (horários de atendimento)
  - Model `Appointment` (agendamentos)
- [ ] Criar primeira migração
- [ ] Configurar conexão com PostgreSQL
- [ ] Testar conexão com o banco

#### Etapa 1.3: Configuração Base da API
- [ ] Configurar validação com Zod
- [ ] Setup de variáveis de ambiente (.env)
- [ ] Configurar CORS
- [ ] Configurar tratamento de erros global
- [ ] Configurar logs básicos

---

### Fase 2: CRUD de Prestadores
**Objetivo:** Implementar o gerenciamento completo dos prestadores de serviço

#### Etapa 2.1: Modelo e Validação do Provider
- [ ] Criar DTOs de entrada e saída para Provider
- [ ] Criar schemas de validação com Zod
- [ ] Implementar repository pattern para Provider

#### Etapa 2.2: Endpoints do Provider
- [ ] `POST /api/providers` - Cadastrar prestador
- [ ] `GET /api/providers/:id` - Buscar prestador por ID
- [ ] `PUT /api/providers/:id` - Atualizar dados do prestador
- [ ] `DELETE /api/providers/:id` - Remover prestador
- [ ] Validar campos obrigatórios e regras de negócio
- [ ] Testes básicos dos endpoints

---

### Fase 3: CRUD de Serviços
**Objetivo:** Permitir que prestadores gerenciem seus serviços

#### Etapa 3.1: Modelo e Validação do Service
- [ ] Criar DTOs de entrada e saída para Service
- [ ] Criar schemas de validação com Zod
- [ ] Implementar repository pattern para Service

#### Etapa 3.2: Endpoints do Service
- [ ] `POST /api/services` - Cadastrar serviço
- [ ] `GET /api/providers/:providerId/services` - Listar serviços do prestador
- [ ] `GET /api/services/:id` - Buscar serviço por ID
- [ ] `PUT /api/services/:id` - Atualizar serviço
- [ ] `DELETE /api/services/:id` - Remover serviço
- [ ] `GET /api/services` - Listar todos os serviços de todos os prestadores
- [ ] Validar relacionamentos e regras de negócio
- [ ] Testes dos endpoints

---

### Fase 4: Sistema de Horários (Schedule)
**Objetivo:** Definir disponibilidade dos prestadores

#### Etapa 4.1: Modelo e Validação do Schedule
- [ ] Criar DTOs para Schedule (horários por dia da semana)
- [ ] Validações de horário (início < fim, sem sobreposições)
- [ ] Repository pattern para Schedule

#### Etapa 4.2: Endpoints do Schedule
- [ ] `POST /api/providers/:providerId/schedules` - Definir horários
- [ ] `GET /api/providers/:providerId/schedules` - Listar horários
- [ ] `PUT /api/schedules/:id` - Atualizar horário
- [ ] `DELETE /api/schedules/:id` - Remover horário
- [ ] Validar conflitos de horários
- [ ] Testes dos endpoints

---

### Fase 5: Sistema de Agendamentos (Core)
**Objetivo:** Implementar a funcionalidade principal do sistema

#### Etapa 5.1: Modelo e Validação do Appointment
- [ ] Criar DTOs para Appointment
- [ ] Validações complexas (horário disponível, serviço ativo, etc.)
- [ ] Repository pattern para Appointment
- [ ] Enum para status do agendamento

#### Etapa 5.2: Lógica de Disponibilidade
- [ ] Função para calcular horários disponíveis
- [ ] Validar se horário está dentro do schedule do prestador
- [ ] Considerar duração do serviço

#### Etapa 5.3: Endpoints de Agendamento
- [ ] `POST /api/services/:serviceId/appointments` - Criar agendamento (público - sem auth)
- [ ] `GET /api/providers/:providerId/appointments` - Listar agendamentos do prestador
- [ ] `GET /api/appointments/:id` - Buscar agendamento específico
- [ ] `PATCH /api/appointments/:id/status` - Atualizar status (completed, canceled, no_show)

---

### Fase 6: Sistema de Autenticação
**Objetivo:** Proteger endpoints dos prestadores

#### Etapa 6.1: JWT Setup
- [ ] Configurar @fastify/jwt
- [ ] Criar middleware de autenticação
- [ ] Definir estratégia de login (email + senha)

#### Etapa 6.2: Autenticação do Provider
- [ ] Adicionar campo `password` no modelo Provider
- [ ] `POST /api/auth/login` - Login do prestador
- [ ] `POST /api/auth/refresh` - Renovar token
- [ ] Proteger endpoints sensíveis com autenticação

---

### Fase 7: Sistema de Notificações
**Objetivo:** Enviar emails automáticos

#### Etapa 7.1: Setup do Nodemailer
- [ ] Configurar Nodemailer com SMTP
- [ ] Criar templates básicos de email
- [ ] Função para envio de email

#### Etapa 7.2: Notificações de Agendamento
- [ ] Email de confirmação para cliente (ao criar agendamento)
- [ ] Email de notificação para prestador (ao criar agendamento)

---

### Fase 8: Relatórios e Dashboards
**Objetivo:** Fornecer insights sobre faturamento e agendamentos

#### Etapa 8.1: Endpoint de Faturamento
- [ ] `GET /api/providers/revenue?month=YYYY-MM` - Faturamento previsto
- [ ] Calcular receita com base em agendamentos confirmados/completados
- [ ] Agrupar por período (dia, semana, mês)

#### Etapa 8.2: Endpoint de Resumo
- [ ] `GET /api/providers/dashboard` - Resumo geral
- [ ] Total de agendamentos do mês
- [ ] Taxa de comparecimento
- [ ] Próximos agendamentos

---

### Fase 9: Melhorias e Validações Finais
**Objetivo:** Polir o sistema para produção

#### Etapa 9.1: Validações Avançadas
- [ ] Rate limiting nos endpoints públicos
- [ ] Validações de negócio mais robustas
- [ ] Logs estruturados
- [ ] Health check endpoint

#### Etapa 9.2: Documentação e Deploy
- [ ] Documentação OpenAPI/Swagger completa
- [ ] Preparar deploy no Fly.io
- [ ] Configurar CI/CD com GitHub Actions
- [ ] Testes de integração

---

## Critérios de Definição de Pronto (DoD)

Para cada etapa ser considerada concluída, deve atender:

1. **Funcionalidade:** Feature implementada conforme requisitos
2. **Testes:** Endpoints testados manualmente (via HTTP files)
3. **Validação:** Dados de entrada validados com Zod
4. **Tratamento de Erros:** Respostas de erro apropriadas
5. **Documentação:** Endpoint documentado no OpenAPI
6. **Code Review:** Código revisado e sem débitos técnicos

## Estimativas de Tempo

- **Fase 1:** 1-2 dias
- **Fase 2:** 2-3 dias  
- **Fase 3:** 2-3 dias
- **Fase 4:** 2-3 dias
- **Fase 5:** 4-5 dias (mais complexa)
- **Fase 6:** 2-3 dias
- **Fase 7:** 2-3 dias
- **Fase 8:** 2-3 dias
- **Fase 9:** 2-3 dias

**Total estimado:** 19-28 dias úteis (aproximadamente 4-6 semanas)

## Próximos Passos Imediatos

1. **Iniciar Etapa 1.2:** Definir schema do Prisma com os models necessários
2. **Configurar PostgreSQL:** Usar o Docker Compose existente para subir o banco
3. **Executar primeira migração:** `prisma migrate dev`
4. **Testar conexão:** Verificar se consegue conectar com o banco

---

*Este documento será atualizado conforme o progresso da implementação, marcando as etapas concluídas e ajustando estimativas se necessário.*