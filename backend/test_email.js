require('dotenv').config();
const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 465,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

transporter.sendMail({
    from: 'GVC Test <no-reply@gvc.com>',
    to: process.env.SMTP_USER,
    subject: 'Test Mail',
    text: 'Test email from local'
}).then(info => console.log('Sent:', info.messageId)).catch(console.error);
