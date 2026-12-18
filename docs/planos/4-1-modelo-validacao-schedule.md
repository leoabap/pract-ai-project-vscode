# Plano de Ação – Fase 4.1: Modelo e Validação do Schedule

## Objetivo
Definir e validar a disponibilidade de horários dos prestadores de serviço, conforme requisitos do MVP.

## Contexto
- O Schedule representa os horários de atendimento dos prestadores, por dia da semana.
- Deve garantir que horários não se sobreponham e que o horário de início seja anterior ao de fim.
- Segue o padrão de arquitetura já adotado: DTOs, validação (zod), repository pattern.

## Ações Detalhadas

### 1. Análise do Estado Atual
- Verificar se já existe modelagem do Schedule no Prisma e geração dos tipos.
- Checar se há DTOs, schemas de validação e repositório para Schedule.

### 2. Criação dos DTOs para Schedule
- Criar DTOs para:
  - Criação de horário (CreateScheduleDTO)
  - Atualização de horário (UpdateScheduleDTO)
  - Resposta de horário (ScheduleResponseDTO)
- Campos esperados: `day_of_week`, `start_time`, `end_time`, `provider_id` (relacionamento), timestamps.

### 3. Validação dos Horários
- Implementar validação com zod:
  - `start_time` deve ser anterior a `end_time`.
  - Não permitir sobreposição de horários para o mesmo dia/prestador.
  - Validar formato dos campos (`day_of_week`, horários, etc).

### 4. Repository Pattern para Schedule
- Implementar repositório para Schedule:
  - Métodos: criar, atualizar, buscar por prestador, buscar por dia, deletar.
  - Métodos auxiliares para checar sobreposição de horários.

### 5. Testes e Cobertura
- Criar testes unitários para validação dos DTOs e regras de negócio.
- Testar cenários de sobreposição e horários inválidos.

### 6. Documentação
- Atualizar documentação dos endpoints e exemplos de payloads válidos/invalidos.

## Critérios de Aceitação
- Não é possível cadastrar horários sobrepostos para o mesmo prestador/dia.
- Não é possível cadastrar horário com início igual ou posterior ao fim.
- DTOs e validações cobrem todos os campos obrigatórios.
- Repository pattern implementado seguindo padrão do projeto.

---

Este plano garante a implementação robusta do sistema de horários, alinhado aos requisitos do MVP e à arquitetura do projeto.