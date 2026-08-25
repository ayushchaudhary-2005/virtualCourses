import nodemailer from "nodemailer"
import dotenv from "dotenv"
dotenv.config()

const emailPassword = process.env.USER_PASSWORD?.replace(/\s+/g, "");

// Create a transporter using SMTP
const transporter = nodemailer.createTransport({
  service:"Gmail",
  port: 465,
  secure: true, // use STARTTLS (upgrade connection to TLS after connecting)
  auth: {
    user: process.env.USER_EMAIL,
    pass: emailPassword,
  },
});
  

const sendMail = async (to,otp) => {
    await transporter.sendMail({
    from: process.env.USER_EMAIL, // sender address
    to: to, // list of recipients
    subject: "Reset password", // subject line
    html: `<p>Your OTP for Password Reset is <b>${otp}</b>. 
           It expires in 5 minutes.</p>` // HTML body
  });

}
export default sendMail;