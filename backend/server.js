require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cron = require('node-cron');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(bodyParser.json());
app.use(cors());


// ===== 1️⃣ Connect to MongoDB =====
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected ✅'))
    .catch(err => console.log('MongoDB connection error ❌', err));

// ===== 2️⃣ Reminder Schema =====
const { Schema, model } = mongoose;

const reminderSchema = new Schema({
    email: { type: String, required: true },
    message: { type: String, required: true },
    sendAt: { type: Date, required: true },
    sent: { type: Boolean, default: false }
});

const Reminder = model('Reminder', reminderSchema);

// ===== 3️⃣ Nodemailer Setup =====
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,       // Your Gmail
        pass: process.env.EMAIL_PASS        // App password
    }
});

// ===== 4️⃣ API Routes =====

// Add a new reminder
app.post('/add-reminder', async (req, res) => {
    try {
        const { email, message, sendAt } = req.body;

        // Convert sendAt to Date object
        const reminder = new Reminder({
            email,
            message,
            sendAt: new Date(sendAt),  // timezone-safe
        });

        await reminder.save();
        console.log(`📝 Added reminder for ${email} at ${reminder.sendAt.toISOString()}`);

        res.status(201).json({ success: true, reminder });
    } catch (err) {
        console.log('❌ Error adding reminder:', err.message);
        res.status(500).json({ success: false, error: err.message });
    }
});

// Delete a reminder by id (works for sent=false and sent=true)
app.delete('/reminders/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await Reminder.findByIdAndDelete(id);
        if (!result) {
            return res.status(404).json({ success: false, error: 'Reminder not found' });
        }

        return res.json({ success: true });
    } catch (err) {
        return res.status(500).json({ success: false, error: err.message });
    }
});

// Get all reminders
app.get('/reminders', async (req, res) => {
    try {
        const reminders = await Reminder.find().sort({ sendAt: 1 });
        res.json(reminders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// ===== 5️⃣ Cron Job: Send Emails =====
// Runs every minute
cron.schedule('* * * * *', async () => {
    const now = new Date();
    console.log('⏱ Checking reminders at', now.toISOString());

    try {
        // Find all reminders that are not sent and are due
        const reminders = await Reminder.find({ sent: false, sendAt: { $lte: now } });
        console.log('Found', reminders.length, 'reminders to send');

        for (const rem of reminders) {
            try {
                await transporter.sendMail({
                    from: process.env.EMAIL_USER,
                    to: rem.email,
                    subject: 'Reminder 🔔',
                    text: rem.message,
                });

                rem.sent = true;
                await rem.save();
                console.log(`✅ Sent reminder to ${rem.email} at ${new Date().toISOString()}`);
            } catch (err) {
                console.log(`❌ Failed to send to ${rem.email}: ${err.message}`);
            }
        }
    } catch (err) {
        console.log('❌ Error in cron job:', err.message);
    }
});

// ===== 6️⃣ Start Server =====
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT} 🚀`));
