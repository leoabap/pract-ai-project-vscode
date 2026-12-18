# Plano de Ação – Fase 8: Relatórios e Dashboards

## Objetivo
Fornecer insights sobre faturamento e agendamentos para os prestadores de serviço, conforme requisitos do MVP.

---

## Etapa 8.1: Endpoint de Faturamento

### Descrição
Implementar o endpoint `GET /api/providers/revenue?month=YYYY-MM` para que o prestador visualize o faturamento previsto, agrupado por período (dia, semana, mês), considerando apenas agendamentos confirmados ou concluídos.

### Ações
1. **Modelagem e Consulta**
   - [ ] Analisar o modelo de dados de Appointment e Service para identificar os campos necessários (valor, status, data).
   - [ ] Definir lógica para considerar apenas agendamentos com status "scheduled" ou "completed".
   - [ ] Implementar consulta agregada no repositório (agrupamento por dia, semana, mês).
2. **Controller e Rota**
   - [ ] Criar handler/controller para o endpoint de faturamento.
   - [ ] Adicionar rota protegida para `/api/providers/revenue`.
   - [ ] Validar parâmetro `month` e aplicar filtro de período.
3. **Validação e Testes**
   - [ ] Garantir que apenas o prestador autenticado acesse seu próprio faturamento.
   - [ ] Testar diferentes cenários de status e períodos.

---

## Etapa 8.2: Endpoint de Resumo (Dashboard)

### Descrição
Implementar o endpoint `GET /api/providers/dashboard` para fornecer um resumo geral do mês atual, incluindo:
- Total de agendamentos
- Taxa de comparecimento
- Lista dos próximos agendamentos

### Ações
1. **Modelagem e Consulta**
   - [ ] Definir consultas para:
     - Total de agendamentos do mês
     - Taxa de comparecimento (com base nos status dos agendamentos)
     - Buscar próximos agendamentos (ordenados por data/hora)
2. **Controller e Rota**
   - [ ] Criar handler/controller para o endpoint de dashboard.
   - [ ] Adicionar rota protegida para `/api/providers/dashboard`.
3. **Validação e Testes**
   - [ ] Garantir que apenas o prestador autenticado acesse seu próprio dashboard.
   - [ ] Testar cenários com diferentes volumes e status de agendamentos.

---

## Observações Gerais
- [ ] Seguir padrões já adotados no projeto (Fastify, Prisma, JWT, Zod).
- [ ] Garantir performance nas consultas (resposta < 2s).
- [ ] Validar regras de negócio conforme levantamento de requisitos.
- [ ] Documentar endpoints (Swagger/OpenAPI).
- [ ] Cobrir com testes automatizados.

---

## Critérios de Aceitação
- O prestador deve conseguir consultar o faturamento previsto do mês atual via endpoint.
- O dashboard deve apresentar total de agendamentos, taxa de comparecimento e próximos agendamentos.
- Apenas o prestador autenticado pode acessar seus próprios dados.
- Endpoints devem respeitar requisitos de performance e segurança.
