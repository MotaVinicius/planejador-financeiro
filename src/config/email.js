
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

export async function sendEmail({ to, subject, html }) {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });

    console.log("E-mail enviado:", info.messageId);

    return info;
  } catch (error) {
    console.error("Erro ao enviar e-mail:", error);
    throw new Error("Não foi possível enviar o e-mail.");
  }
}
