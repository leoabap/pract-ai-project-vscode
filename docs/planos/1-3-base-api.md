# Plano de Ação – Etapa 1.3: Configuração Base da API

Esta etapa visa garantir que a API esteja pronta para receber e processar requisições de forma segura, validada e observável, conforme os requisitos do projeto TWAgenda (MVP).

## 1. Visão Geral
A configuração base da API é fundamental para garantir robustez, segurança e facilidade de manutenção. As ações abaixo seguem as decisões técnicas e requisitos levantados para o projeto.

## 2. Ações Detalhadas

### 2.1 Configurar Validação com Zod
- Instalar a biblioteca `zod`.
- Criar schemas de validação para os principais endpoints (exemplo: cadastro de prestador, serviço, agendamento).
- Integrar a validação Zod aos handlers do Fastify, retornando erros de validação amigáveis.

### 2.2 Setup de Variáveis de Ambiente (.env)
- Instalar e configurar a biblioteca `dotenv`.
- Criar o arquivo `.env` na raiz do projeto com variáveis essenciais (porta, URL do banco, JWT secret, SMTP, etc).
- Garantir que as variáveis sejam carregadas no início da aplicação.
- Documentar as variáveis obrigatórias em um arquivo `.env.example`.

### 2.3 Configurar CORS
- Instalar e configurar o plugin `@fastify/cors`.
- Definir as origens permitidas (permitir todas no MVP ou restringir conforme necessário).
- Garantir que o CORS esteja ativo para todos os endpoints.

### 2.4 Configurar Tratamento de Erros Global
- Implementar um handler global de erros no Fastify para capturar e padronizar respostas de erro.
- Garantir que erros de validação, autenticação e internos sejam tratados de forma consistente.
- Logar erros relevantes para facilitar o diagnóstico.

### 2.5 Configurar Logs Básicos
- Utilizar o logger nativo do Fastify ou integrar uma solução simples de logging.
- Garantir que requisições, respostas e erros sejam logados de forma sucinta.
- Configurar níveis de log (info, warn, error) conforme necessidade.

## 3. Critérios de Aceitação
- Todos os endpoints devem validar dados de entrada com Zod.
- Variáveis de ambiente devem ser carregadas corretamente e documentadas.
- CORS deve estar ativo e funcional.
- Erros devem ser tratados e padronizados globalmente.
- Logs básicos devem estar presentes para requisições e erros.

## 4. Referências
- [Levantamento de Requisitos](../levantamento-requisitos.md)
- [Decisões Técnicas](../decisoes-tecnicas.md)
