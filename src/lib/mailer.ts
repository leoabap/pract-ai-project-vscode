import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import { env } from "@/config/env";

/**
 * Nodemailer transporter instance
 */
let transporter: Transporter | null = null;

/**
 * Initialize and return the nodemailer transporter
 */
export function getMailer(): Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }

  return transporter;
}

/**
 * Email template data interfaces
 */
export interface AppointmentConfirmationData {
  clientName: string;
  serviceName: string;
  providerName: string;
  date: string;
  time: string;
  price: string;
  address?: string;
  notes?: string;
}

export interface AppointmentNotificationData {
  providerName: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  serviceName: string;
  date: string;
  time: string;
  price: string;
  notes?: string;
}

/**
 * Send email function
 */
export async function sendEmail(options: {
  to: string;
  subject: string;
  html: string;
}): Promise<void> {
  const mailer = getMailer();

  try {
    await mailer.sendMail({
      from: `"${env.SMTP_FROM_NAME}" <${env.SMTP_FROM_EMAIL}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });

    console.log(`Email sent successfully to ${options.to}`);
  } catch (error) {
    console.error(`Failed to send email to ${options.to}:`, error);
    // Don't throw error to prevent appointment creation failure
    // Just log it for monitoring
  }
}

/**
 * Generate HTML template for appointment confirmation (client)
 */
export function generateAppointmentConfirmationEmail(
  data: AppointmentConfirmationData
): string {
  return `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Confirmação de Agendamento</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background-color: #4CAF50;
          color: white;
          padding: 20px;
          text-align: center;
          border-radius: 5px 5px 0 0;
        }
        .content {
          background-color: #f9f9f9;
          padding: 30px;
          border: 1px solid #ddd;
          border-radius: 0 0 5px 5px;
        }
        .info-row {
          margin: 15px 0;
          padding: 10px;
          background-color: white;
          border-left: 4px solid #4CAF50;
        }
        .info-label {
          font-weight: bold;
          color: #555;
        }
        .info-value {
          color: #333;
          margin-top: 5px;
        }
        .footer {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          text-align: center;
          color: #777;
          font-size: 14px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Agendamento Confirmado!</h1>
      </div>
      <div class="content">
        <p>Olá, <strong>${data.clientName}</strong>!</p>
        <p>Seu agendamento foi confirmado com sucesso. Confira os detalhes abaixo:</p>
        
        <div class="info-row">
          <div class="info-label">Serviço:</div>
          <div class="info-value">${data.serviceName}</div>
        </div>
        
        <div class="info-row">
          <div class="info-label">Prestador:</div>
          <div class="info-value">${data.providerName}</div>
        </div>
        
        <div class="info-row">
          <div class="info-label">Data:</div>
          <div class="info-value">${data.date}</div>
        </div>
        
        <div class="info-row">
          <div class="info-label">Horário:</div>
          <div class="info-value">${data.time}</div>
        </div>
        
        <div class="info-row">
          <div class="info-label">Valor:</div>
          <div class="info-value">R$ ${data.price}</div>
        </div>
        
        ${
          data.address
            ? `
        <div class="info-row">
          <div class="info-label">Endereço:</div>
          <div class="info-value">${data.address}</div>
        </div>
        `
            : ""
        }
        
        ${
          data.notes
            ? `
        <div class="info-row">
          <div class="info-label">Observações:</div>
          <div class="info-value">${data.notes}</div>
        </div>
        `
            : ""
        }
        
        <p style="margin-top: 30px;">
          Caso precise cancelar ou reagendar, entre em contato com o prestador.
        </p>
      </div>
      <div class="footer">
        <p>Este é um e-mail automático. Por favor, não responda.</p>
        <p><strong>TWAgenda</strong> - Sistema de Agendamento Online</p>
      </div>
    </body>
    </html>
  `;
}

/**
 * Generate HTML template for appointment notification (provider)
 */
export function generateAppointmentNotificationEmail(
  data: AppointmentNotificationData
): string {
  return `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Novo Agendamento</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background-color: #2196F3;
          color: white;
          padding: 20px;
          text-align: center;
          border-radius: 5px 5px 0 0;
        }
        .content {
          background-color: #f9f9f9;
          padding: 30px;
          border: 1px solid #ddd;
          border-radius: 0 0 5px 5px;
        }
        .info-row {
          margin: 15px 0;
          padding: 10px;
          background-color: white;
          border-left: 4px solid #2196F3;
        }
        .info-label {
          font-weight: bold;
          color: #555;
        }
        .info-value {
          color: #333;
          margin-top: 5px;
        }
        .highlight {
          background-color: #fff9c4;
          padding: 15px;
          border-radius: 5px;
          margin: 20px 0;
        }
        .footer {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          text-align: center;
          color: #777;
          font-size: 14px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Novo Agendamento Recebido!</h1>
      </div>
      <div class="content">
        <p>Olá, <strong>${data.providerName}</strong>!</p>
        <p>Você recebeu um novo agendamento. Confira os detalhes abaixo:</p>
        
        <div class="highlight">
          <strong>⏰ Data e Horário:</strong> ${data.date} às ${data.time}
        </div>
        
        <div class="info-row">
          <div class="info-label">Serviço:</div>
          <div class="info-value">${data.serviceName}</div>
        </div>
        
        <div class="info-row">
          <div class="info-label">Valor:</div>
          <div class="info-value">R$ ${data.price}</div>
        </div>
        
        <h3 style="margin-top: 30px; color: #2196F3;">Dados do Cliente</h3>
        
        <div class="info-row">
          <div class="info-label">Nome:</div>
          <div class="info-value">${data.clientName}</div>
        </div>
        
        <div class="info-row">
          <div class="info-label">E-mail:</div>
          <div class="info-value">${data.clientEmail}</div>
        </div>
        
        ${
          data.clientPhone
            ? `
        <div class="info-row">
          <div class="info-label">Telefone:</div>
          <div class="info-value">${data.clientPhone}</div>
        </div>
        `
            : ""
        }
        
        ${
          data.notes
            ? `
        <div class="info-row">
          <div class="info-label">Observações do Cliente:</div>
          <div class="info-value">${data.notes}</div>
        </div>
        `
            : ""
        }
        
        <p style="margin-top: 30px;">
          Acesse o sistema para gerenciar seus agendamentos.
        </p>
      </div>
      <div class="footer">
        <p>Este é um e-mail automático. Por favor, não responda.</p>
        <p><strong>TWAgenda</strong> - Sistema de Agendamento Online</p>
      </div>
    </body>
    </html>
  `;
}

/**
 * Send appointment confirmation email to client
 */
export async function sendAppointmentConfirmationEmail(
  to: string,
  data: AppointmentConfirmationData
): Promise<void> {
  const html = generateAppointmentConfirmationEmail(data);
  await sendEmail({
    to,
    subject: "Confirmação de Agendamento - TWAgenda",
    html,
  });
}

/**
 * Send appointment notification email to provider
 */
export async function sendAppointmentNotificationEmail(
  to: string,
  data: AppointmentNotificationData
): Promise<void> {
  const html = generateAppointmentNotificationEmail(data);
  await sendEmail({
    to,
    subject: "Novo Agendamento Recebido - TWAgenda",
    html,
  });
}
