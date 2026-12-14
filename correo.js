// Aviso por mail cuando alguien envía el formulario.
// Usa Resend (API por HTTPS) porque Render gratis bloquea los puertos SMTP.
require("dotenv").config();
const { Resend } = require("resend");

function limpiar(texto) {
  return String(texto).replace(/[\r\n]+/g, " ").trim(); // evita inyección en encabezados
}

function escaparHtml(texto) {
  return String(texto)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

async function avisarConsulta(datos) {
  const clave = process.env.RESEND_API_KEY;
  const destino = process.env.MAIL_DESTINO;
  if (!clave || !destino) {
    throw new Error("Mail sin configurar (faltan RESEND_API_KEY o MAIL_DESTINO)");
  }

  const resend = new Resend(clave);
  const nombre = limpiar(datos.nombre);

  const { error } = await resend.emails.send({
    from: "Portfolio web <onboarding@resend.dev>",
    to: destino,
    // al responder este mail, la respuesta va directo a quien escribió
    replyTo: limpiar(datos.mail),
    subject: "Nueva consulta de " + nombre,
    text:
      "Nombre: " + nombre + "\n" +
      "Mail: " + datos.mail + "\n" +
      "Celular: " + datos.celular + "\n\n" +
      datos.consulta,
    html:
      "<h2>Nueva consulta desde tu portfolio</h2>" +
      "<p><strong>Nombre:</strong> " + escaparHtml(nombre) + "<br>" +
      "<strong>Mail:</strong> " + escaparHtml(datos.mail) + "<br>" +
      "<strong>Celular:</strong> " + escaparHtml(datos.celular) + "</p>" +
      "<p>" + escaparHtml(datos.consulta).replace(/\n/g, "<br>") + "</p>"
  });

  // Resend no lanza excepción: devuelve el error, así que lo lanzamos nosotros
  // para que servidor.js lo muestre en los logs
  if (error) throw new Error(error.message || "Resend rechazó el envío");
}

module.exports = { avisarConsulta };
