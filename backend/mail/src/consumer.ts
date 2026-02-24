import amqp from "amqplib";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
dotenv.config();

export const startSendOtpConsumer = async () => {
  try {
    const connection = await amqp.connect({
      protocol: "amqp",
      hostname: process.env.Rabbitmq_Host,
      port: 5672,
      username: process.env.Rabbitmq_Username,
      password: process.env.Rabbitmq_Password,
    });

    const channel = await connection.createChannel();
    const queueName = "send-otp";
    await channel.assertQueue(queueName, { durable: true });

    console.log("✅ Mail Service consumer started, listening for otp emails");

    channel.consume(queueName, async (msg) => {
      if (msg) {
        try {
          const messageContent = msg.content.toString();
          console.log("📨 Received message:", messageContent);

          const { to, subject, body } = JSON.parse(messageContent);

          // Validate required fields
          if (!to || !subject || !body) {
            console.error("❌ Missing required fields:", { to, subject, body });
            channel.nack(msg, false, false); // Don't requeue invalid messages
            return;
          }

          console.log(`📧 Attempting to send email to: ${to}`);

          const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: 465,
            secure: true,
            auth: {
              user: process.env.USER,
              pass: process.env.PASSWORD,
            },
          });

          // Verify transporter configuration
          await transporter.verify();
          console.log("✅ SMTP connection verified");

          await transporter.sendMail({
            from: `"BlinkChat" <${process.env.USER}>`,
            to: to,
            subject: subject,
            text: body,
            html: `<p>${body}</p>`, // Optional: add HTML version
          });

          console.log(`✅ OTP email sent successfully to ${to}`);
          channel.ack(msg);
        } catch (error) {
          console.error("❌ Failed to send OTP email:", error);
          console.error("Error details:", {
            message: error instanceof Error ? error.message : "Unknown error",
            stack: error instanceof Error ? error.stack : undefined,
          });

          // Requeue the message for retry (max 3 times recommended)
          channel.nack(msg, false, true);
        }
      }
    });

    // Handle connection errors
    connection.on("error", (err) => {
      console.error("RabbitMQ connection error:", err);
    });

    connection.on("close", () => {
      console.log("RabbitMQ connection closed");
      setTimeout(() => startSendOtpConsumer(), 5000); // Reconnect after 5 seconds
    });
  } catch (error) {
    console.error("❌ Failed to connect to RabbitMQ:", error);
    setTimeout(() => startSendOtpConsumer(), 5000); // Retry connection
  }
};