const nodemailer = require('nodemailer');
const Contact = require('../models/Contact');
const { emailPattern } = require('../content');

const { EMAIL_HOST, EMAIL_USER, EMAIL_PASS, CONTACT_RECEIVER_EMAIL } = process.env;
const transporter = EMAIL_HOST && EMAIL_USER && EMAIL_PASS && nodemailer.createTransport({
  host: EMAIL_HOST, port: Number(process.env.EMAIL_PORT) || 587,
  secure: process.env.EMAIL_SECURE === 'true',
  auth: { user: EMAIL_USER, pass: EMAIL_PASS },
  connectionTimeout: 5000, socketTimeout: 10000,
});

module.exports = async function contact(req, res) {
  const { name, email, phone = '', subject = '', message } = req.body;
  if (![name, email, phone, subject, message].every(v => typeof v === 'string' && v.length <= 8000)
    || !name.trim() || !message.trim() || !emailPattern.test(email) || /[\r\n]/.test(subject)) {
    return res.status(400).json({ message: 'Enter a name, a valid email and a message.' });
  }
  const saved = await Contact.create({ name, email, phone, subject, message });

  // A notification failure must not turn a saved enquiry into a duplicate submission.
  if (transporter) {
    try {
      await transporter.sendMail({
        from: EMAIL_USER, to: CONTACT_RECEIVER_EMAIL || EMAIL_USER, replyTo: email,
        subject: 'New contact form submission: ' + (subject || 'No subject'),
        text: ['Name: ' + name, 'Email: ' + email, 'Phone: ' + phone, 'Subject: ' + subject, '', message].join('\n'),
      });
    } catch {
      console.warn('Email notification failed for saved contact', saved.id);
    }
  }
  res.status(201).json({ success: true, message: 'Message received! We will get back to you soon.' });
};
