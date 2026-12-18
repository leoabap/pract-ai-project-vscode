# Plano de Ação – Fase 3.2: Endpoints do Service

## Objetivo
Permitir que prestadores gerenciem seus serviços através de endpoints RESTful, conforme requisitos do MVP.

## 1. Análise do Estado Atual
- Modelos Prisma para Service e Provider já existem.
- Não há endpoints implementados para Service.
- Estrutura modular de controllers, rotas, schemas e repositórios já estabelecida para Provider.
- Regras de negócio e validações específicas para Service ainda não implementadas.

## 2. Tarefas e Etapas

### 2.1. Modelagem e Validação
- [ ] Revisar o modelo `Service` no Prisma e garantir que todos os campos necessários estejam presentes.
- [ ] Definir e implementar schemas de validação (Zod) para criação e atualização de serviços.
- [ ] Garantir relacionamento correto entre Service e Provider.

### 2.2. Implementação dos Endpoints
- [ ] Criar controller e rotas para Service:
    - [ ] `POST /api/services` – Cadastrar serviço
    - [ ] `GET /api/providers/:providerId/services` – Listar serviços do prestador
    - [ ] `GET /api/services/:id` – Buscar serviço por ID
    - [ ] `PUT /api/services/:id` – Atualizar serviço
    - [ ] `DELETE /api/services/:id` – Remover serviço
    - [ ] `GET /api/services` – Listar todos os serviços de todos os prestadores
- [ ] Implementar camada de repositório para Service, seguindo padrão já utilizado para Provider.

### 2.3. Regras de Negócio e Validações
- [ ] Validar existência do Provider ao criar/atualizar um Service.
- [ ] Impedir duplicidade de nome de serviço para o mesmo prestador.
- [ ] Garantir que apenas o prestador responsável possa editar/remover seus serviços.
- [ ] Validar campos obrigatórios e tipos (nome, descrição, duração, valor, status ativo).

### 2.4. Testes
- [ ] Criar arquivos .http compativeis com o Rest Client do VSCode para testar manualmente os endpoints.
- [ ] Testar fluxos de erro (provider inexistente, service inexistente, validações).
- [ ] Testar regras de negócio (ex: duplicidade, permissão, etc).

### 2.5. Documentação
- [ ] Atualizar documentação OpenAPI com os novos endpoints e exemplos de payloads.

## 3. Critérios de Aceitação
- Todos os endpoints funcionais conforme requisitos.
- Validações e regras de negócio implementadas.
- Testes automatizados cobrindo casos positivos e negativos.
- Documentação atualizada.

---

**Referências:**
- [docs/levantamento-requisitos.md](../levantamento-requisitos.md)
- [docs/decisoes-tecnicas.md](../decisoes-tecnicas.md)
