# Plano de Ação – Fase 5: Sistema de Agendamentos (Core)

**Objetivo:** Implementar a funcionalidade principal do sistema de agendamentos conforme requisitos do MVP.

---

## Contexto
- Consulte o levantamento de requisitos para garantir aderência funcional e técnica.
- Verifique o estado atual do código para evitar retrabalho e garantir integração com módulos existentes (Provider, Service, Schedule).

---

## Etapa 5.1: Modelo e Validação do Appointment
- [ ] **Criar DTOs para Appointment**
  - Definir tipos/DTOs para criação, atualização e resposta de Appointment.
  - Incluir campos: id, date, time, status, clientName, clientEmail, clientPhone, notes, created_at, updated_at, serviceId, providerId, scheduleId.
- [ ] **Validações complexas**
  - Garantir que o horário está disponível.
  - Verificar se o serviço está ativo.
  - Validar dados do cliente (nome, e-mail, telefone).
- [ ] **Repository pattern para Appointment**
  - Implementar repositório para persistência e consulta de agendamentos.
  - Métodos: criar, buscar por id, listar por prestador, atualizar status, verificar disponibilidade.
- [ ] **Enum para status do agendamento**
  - Implementar enum: scheduled, completed, canceled, no_show.

---

## Etapa 5.2: Lógica de Disponibilidade
- [ ] **Função para calcular horários disponíveis**
  - Considerar agenda do prestador (Schedule) e duração do serviço.
- [ ] **Validar se horário está dentro do schedule do prestador**
  - Garantir que o horário solicitado está dentro do período de atendimento definido.
- [ ] **Considerar duração do serviço**
  - Validar que o horário escolhido comporta a duração total do serviço sem sobreposição.

---

## Etapa 5.3: Endpoints de Agendamento
- [ ] **POST /api/services/:serviceId/appointments**
  - Criar agendamento (público, sem autenticação).
  - Validar dados e disponibilidade antes de criar.
- [ ] **GET /api/providers/:providerId/appointments**
  - Listar agendamentos do prestador (com filtros por data/status, se necessário).
- [ ] **GET /api/appointments/:id**
  - Buscar detalhes de um agendamento específico.
- [ ] **PATCH /api/appointments/:id/status**
  - Atualizar status do agendamento (completed, canceled, no_show).

---

## Observações
- Garantir aderência aos requisitos funcionais e critérios de aceitação do MVP.
- Implementar testes unitários e de integração para as principais regras de negócio.
- Validar integração com envio de e-mails (confirmação e lembrete).
- Documentar endpoints e regras de negócio relevantes.
