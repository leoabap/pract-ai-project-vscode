# Plano de Ação – Etapa 1.2: Configuração do Banco de Dados

## Objetivo
Configurar o banco de dados PostgreSQL para o projeto TWAgenda, definindo o schema inicial com as entidades básicas, realizando a primeira migração, conectando a aplicação ao banco e testando a conexão.

---

## 1. Definir schema do banco no `schema.prisma`
- [ ] Implementar as entidades básicas conforme o levantamento de requisitos:
  - **Provider** (prestador de serviço)
  - **Service** (serviços oferecidos)
  - **Schedule** (horários de atendimento)
  - **Appointment** (agendamentos)
- [ ] Garantir que os campos, tipos e relacionamentos estejam de acordo com o diagrama ER e requisitos funcionais.

## 2. Criar primeira migração
- [ ] Executar o comando de migração do Prisma para criar as tabelas no banco de dados.
- [ ] Validar se as tabelas e relacionamentos foram criados corretamente.

## 3. Configurar conexão com PostgreSQL
- [ ] Definir as variáveis de ambiente necessárias (ex: `DATABASE_URL`).
- [ ] Ajustar o arquivo de configuração do Prisma e/ou aplicação para utilizar a URL de conexão correta.

## 4. Testar conexão com o banco
- [ ] Rodar a aplicação e garantir que a conexão com o banco está funcionando.
- [ ] Realizar um teste simples de leitura/escrita usando o Prisma Client.

---

## Referências
- [docs/levantamento-requisitos.md](../levantamento-requisitos.md)
- [docs/decisoes-tecnicas.md](../decisoes-tecnicas.md)

---

**Checklist resumido:**
- [ ] Schema Prisma com Provider, Service, Schedule, Appointment
- [ ] Primeira migração criada e aplicada
- [ ] Conexão PostgreSQL configurada
- [ ] Conexão testada com sucesso
