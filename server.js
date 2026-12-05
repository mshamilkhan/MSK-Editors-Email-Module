import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Optional health / test route
app.get("/", (req, res) => {
  res.status(200).json({ ok: true, service: "msk-editors-email-module" });
});

// Route to handle form submissions
app.post("/api/book-now", async (req, res) => {
  try {
    const { name, contact, email, service, description } = req.body;

    // Validate fields
    if (!name || !contact || !email || !service || !description) {
      return res.status(400).json({
        success: false,
        error: "All fields are required",
      });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"MSK Editors Got Booking from" <${process.env.EMAIL_USER}>`,
      to: [process.env.TO_EMAIL, "mskeditors@gmail.com"].filter(Boolean),
      replyTo: `"${name}" <${email}>`,
      subject: `New Booking Request from ${name}`,
      html: `
        <h2>New Booking Submission</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Contact:</strong> ${contact}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Service:</strong> ${service}</p>
        <p><strong>Description:</strong></p>
        <p>${description}</p>
      `,
    };

    await transporter.sendMail(mailOptions);

    console.log(`✅ Email sent successfully | ${name}`);

    return res.status(200).json({
      success: true,
      message: "Booking email sent successfully!",
    });
  } catch (error) {
    console.error("❌ Email sending failed:", error);

    return res.status(500).json({
      success: false,
      error: "Failed to send email",
    });
  }
});

// Start server only when running locally (not on Vercel)
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on the port ${PORT}`);
  });
}

export default app;
