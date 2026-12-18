# Plano de Ação – Fase 7: Sistema de Notificações

## Objetivo
Implementar o envio automático de e-mails para clientes e prestadores, conforme requisitos do MVP.

---

## Etapa 7.1: Setup do Nodemailer

### 7.1.1 Configurar Nodemailer com SMTP
- Adicionar dependência `nodemailer` ao projeto.
- Definir variáveis de ambiente para configuração SMTP (host, porta, usuário, senha).
- Criar módulo utilitário para inicializar e exportar o transporter do Nodemailer.

### 7.1.2 Criar templates básicos de e-mail
- Definir estrutura de templates para:
  - Confirmação de agendamento (cliente)
  - Notificação de novo agendamento (prestador)
- Utilizar templates simples em HTML/texto, com placeholders para dados dinâmicos (nome, serviço, data/hora, etc).

### 7.1.3 Função para envio de e-mail
- Implementar função utilitária para envio de e-mails, recebendo parâmetros como destinatário, assunto, template e dados dinâmicos.
- Garantir tratamento de erros e logging.

---

## Etapa 7.2: Notificações de Agendamento

### 7.2.1 E-mail de confirmação para cliente (ao criar agendamento)
- Integrar chamada à função de envio de e-mail no fluxo de criação de agendamento (controller/handler).
- Preencher template com dados do agendamento e cliente.
- Enviar e-mail imediatamente após confirmação do agendamento.

### 7.2.2 E-mail de notificação para prestador (ao criar agendamento)
- Integrar chamada à função de envio de e-mail para o prestador no mesmo fluxo.
- Preencher template com dados do agendamento e prestador.
- Enviar e-mail imediatamente após confirmação do agendamento.

---

## Observações
- Validar se já existe alguma estrutura de utilitário para e-mails antes de criar do zero.
- Garantir que dados sensíveis de SMTP estejam protegidos via variáveis de ambiente.
- Testar envio de e-mails em ambiente de desenvolvimento (usar serviços como Mailtrap, Ethereal ou SMTP de teste).
- Documentar exemplos de uso dos templates e função de envio.

---

## Critérios de Aceitação
- E-mails de confirmação e notificação enviados corretamente ao criar agendamento.
- Templates exibem informações corretas e personalizadas.
- Falhas no envio de e-mail não impedem a criação do agendamento, mas são logadas para análise.
