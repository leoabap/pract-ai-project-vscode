# Plano de Ação – Fase 2: CRUD de Prestadores

## Objetivo
Implementar o gerenciamento completo dos prestadores de serviço (Provider), conforme requisitos do MVP descritos no levantamento de requisitos.

---

## Etapa 2.1: Modelo e Validação do Provider

### 1. Análise do Estado Atual
- O projeto já possui estrutura de pastas para controllers, schemas, models e repositórios.
- O modelo `Provider` está definido no Prisma (`prisma/schema.prisma`).
- Não há DTOs (Data Transfer Objects) específicos para entrada/saída de Provider.
- Não há schemas de validação Zod para Provider.
- Não há repository pattern implementado para Provider.

### 2. Ações Detalhadas

#### 2.1.1 – Criar DTOs de Entrada e Saída para Provider
- Definir tipos/DTOs para criação, atualização e resposta de Provider.
- Local sugerido: `src/api/schemas/provider.ts` ou pasta equivalente.

#### 2.1.2 – Criar Schemas de Validação com Zod
- Implementar schemas Zod para:
  - Criação de Provider
  - Atualização de Provider
  - Resposta de Provider (opcional, para tipagem)
- Garantir validação de campos obrigatórios, formatos de e-mail, telefone, etc.
- Local sugerido: `src/api/schemas/provider.ts`.

#### 2.1.3 – Implementar Repository Pattern para Provider
- Criar um repository para abstrair operações de banco de dados do Provider.
- Métodos esperados: `create`, `update`, `findById`, `findAll`, `delete`.
- Local sugerido: `src/lib/provider-repository.ts` ou similar.
- Utilizar Prisma Client para as operações.

### 3. Critérios de Aceitação
- DTOs e schemas de validação cobrem todos os campos do modelo Provider.
- Repository pattern implementado e testado.
- Código alinhado com padrões do projeto e requisitos do MVP.

### 4. Referências
- [docs/levantamento-requisitos.md](../levantamento-requisitos.md)
- [docs/decisoes-tecnicas.md](../decisoes-tecnicas.md)

---

**Próximos passos:** Após esta etapa, seguir para implementação dos endpoints e controllers para Provider.
