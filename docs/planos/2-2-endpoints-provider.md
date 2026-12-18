# Plano de Ação – Fase 2.2: Endpoints do Provider

## Objetivo
Implementar o gerenciamento completo dos prestadores de serviço (Provider) via API REST, conforme requisitos do MVP.

## Contexto
- Basear-se no levantamento de requisitos e decisões técnicas do projeto.
- Utilizar Node.js, TypeScript, Fastify, Prisma e Zod para validação.
- Garantir que os endpoints estejam de acordo com o escopo e critérios de aceitação.

## Ações e Etapas

### 1. Análise do Estado Atual
- ✅ Verificar se já existe modelagem Prisma para Provider.
- ✅ Checar existência de rotas, controllers e schemas para Provider.
- ✅ Identificar pontos a serem criados ou ajustados.

### 2. Implementação dos Endpoints CRUD
- ✅ **POST /api/providers**
    - Criar endpoint para cadastro de prestador.
    - Validar campos obrigatórios: nome, e-mail, telefone, etc.
    - Gerar slug automaticamente.
    - Retornar dados do prestador criado.
- ✅ **GET /api/providers/:id**
    - Buscar prestador por ID.
    - Retornar 404 se não encontrado.
- ✅ **PUT /api/providers/:id**
    - Atualizar dados do prestador.
    - Validar campos editáveis.
    - Retornar dados atualizados.
- ✅ **DELETE /api/providers/:id**
    - Remover prestador.
    - Retornar confirmação ou 404 se não encontrado.

### 3. Validação de Dados e Regras de Negócio
- ✅ Utilizar Zod para validar payloads de entrada.
- ✅ Garantir unicidade de e-mail e slug.
- ✅ Validar formato de e-mail e telefone.
- ✅ Garantir preenchimento dos campos obrigatórios.

### 4. Testes Básicos dos Endpoints
- ✅ Criar testes para cada endpoint (sucesso e falha) utilizando arquivos .http compativais com o Rest Client do VSCode.

### 5. Documentação
- ✅ Documentar endpoints e exemplos de payloads.
- ✅ Atualizar documentação OpenAPI se aplicável.

## Observações
- Seguir padrões REST e boas práticas de API.
- Garantir respostas consistentes e tratamento de erros adequado.
- Validar integração com o banco via Prisma.

---

**Referências:**
- `/docs/levantamento-requisitos.md`
- `/docs/decisoes-tecnicas.md`
