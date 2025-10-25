import nodemailer from "nodemailer";
import { NextResponse } from "next/server";

type OrderPayload = {
  customer: { name: string; email: string; phone: string; address?: string };
  items: { id: string; title: string; price: number; qty: number }[];
  total: number;
};

export async function POST(req: Request) {
  try {
    const payload = (await req.json()) as OrderPayload;

    if (!payload || !payload.customer || !payload.items || payload.items.length === 0) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const host = process.env.SMTP_HOST;
    const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const receiver = process.env.RECEIVER_EMAIL;

    if (!host || !port || !user || !pass || !receiver) {
      return NextResponse.json({ error: "Email server not configured (env missing)" }, { status: 500 });
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    const itemsHtml = payload.items.map(it => `<li>${it.title} — ${it.qty} × $${it.price}</li>`).join("");

    const mailHtml = `
      <h2>Нове замовлення — Tyko Acoustics</h2>
      <h3>Клієнт</h3>
      <p>Ім'я: ${payload.customer.name}<br/>
      Пошта: ${payload.customer.email}<br/>
      Телефон: ${payload.customer.phone}<br/>
      Адреса: ${payload.customer.address || '---'}</p>
      <h3>Товари</h3>
      <ul>${itemsHtml}</ul>
      <h3>Сума: $${payload.total}</h3>
    `;

    await transporter.sendMail({
      from: `"Tyko Acoustics" <${user}>`,
      to: receiver,
      subject: `Нове замовлення від ${payload.customer.name}`,
      html: mailHtml,
      text: `Нове замовлення від ${payload.customer.name}. Сума: $${payload.total}`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("send-order error:", err);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}
