# Plano de Ação – Fase 3: CRUD de Serviços

**Objetivo:** Permitir que prestadores gerenciem seus serviços

## Contexto
O objetivo desta fase é implementar o gerenciamento de serviços oferecidos pelos prestadores, conforme definido no levantamento de requisitos do projeto TWAgenda. O CRUD de Serviços é fundamental para que os prestadores possam cadastrar, editar, listar e remover os serviços que oferecem.

## Etapa 3.1: Modelo e Validação do Service

### 1. Análise do Estado Atual
- O projeto já possui estrutura de pastas para schemas, repositórios e controllers.
- Não há DTOs, schemas Zod ou repository específicos para Service implementados.
- O modelo Service está definido no Prisma (`prisma/schema.prisma`).

### 2. Ações Necessárias

#### 2.1 Criar DTOs de Entrada e Saída para Service
- Definir os tipos de dados esperados para criação, atualização e resposta de Service.
- Incluir campos: `name`, `description`, `duration_minutes`, `price`, `is_active`.
- Garantir que os DTOs estejam alinhados com o modelo Prisma e requisitos do domínio.

#### 2.2 Criar Schemas de Validação com Zod
- Implementar schemas Zod para validação dos dados de entrada (criação e atualização).
- Validar tipos, obrigatoriedade e restrições de cada campo.
- Garantir mensagens de erro claras para feedback ao usuário.

#### 2.3 Implementar Repository Pattern para Service
- Criar um repository dedicado para Service em `src/lib/service-repository.ts`.
- Implementar métodos: `create`, `update`, `findById`, `findAll`, `delete`.
- Utilizar o Prisma Client para acesso ao banco de dados.
- Garantir separação de responsabilidades e fácil manutenção.

## 3. Critérios de Aceitação
- DTOs e schemas de validação cobrem todos os campos obrigatórios do Service.
- Repository pattern implementado e testado para operações básicas.
- Código alinhado com padrões do projeto e requisitos do MVP.

## 4. Referências
- [docs/levantamento-requisitos.md](../levantamento-requisitos.md)
- [docs/decisoes-tecnicas.md](../decisoes-tecnicas.md)

---

**Próximos passos:** Após a conclusão desta etapa, seguir para a implementação dos endpoints e controllers do CRUD de Service.