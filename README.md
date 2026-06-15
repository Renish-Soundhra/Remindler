# Reminder App 📧🔔

A full-stack reminder application that allows users to schedule email reminders for future dates and times. The application stores reminders in MongoDB and automatically sends reminder emails using Nodemailer when the scheduled time arrives.

## Features

* Create reminders with:

  * Email address
  * Reminder message
  * Scheduled date and time
* Store reminders in MongoDB
* View all scheduled reminders
* Automatic email delivery using Gmail
* Background scheduler using node-cron
* Environment variable support for security
* RESTful API endpoints

---

## Tech Stack

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* Nodemailer
* Node-Cron
* dotenv
* CORS

---

## Project Structure

```bash
REMINDLER/
│
├── backend/
│   ├── server.js
│   ├── .env
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── index.html
│   ├── bg.jpg
│   ├── package.json
│   └── package-lock.json
│
└── README.md
```

---

## Installation

### 1. Clone Repository

```bash
git clone https://github.com/yourusername/reminder-app.git
cd reminder-app
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Create Environment Variables

Create a `.env` file in the root directory.

```env
MONGO_URI=your_mongodb_connection_string

EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password

PORT=5000
```

---

## Gmail Setup

Since Gmail blocks normal password authentication, generate an App Password:

1. Enable Two-Factor Authentication.
2. Open Google Account Security Settings.
3. Generate an App Password.
4. Use the generated password as `EMAIL_PASS`.

---

## Running the Application

```bash
npm start
```

or

```bash
node server.js
```

Server starts on:

```bash
http://localhost:5000
```

---

## API Endpoints

### Add Reminder

**POST**

```http
/api/add-reminder
```

Request Body:

```json
{
  "email": "user@example.com",
  "message": "Attend meeting at 5 PM",
  "sendAt": "2026-07-15T17:00:00Z"
}
```

Response:

```json
{
  "success": true
}
```

---

### Get All Reminders

**GET**

```http
/api/reminders
```

Response:

```json
[
  {
    "_id": "...",
    "email": "user@example.com",
    "message": "Attend meeting",
    "sendAt": "2026-07-15T17:00:00Z",
    "sent": false
  }
]
```

---

## How It Works

1. User submits a reminder.
2. Reminder is stored in MongoDB.
3. Node-Cron runs every minute.
4. The scheduler checks for reminders whose:

   * `sent = false`
   * `sendAt <= current time`
5. Nodemailer sends the email.
6. Reminder status changes to `sent = true`.
7. Duplicate emails are prevented.

---

## Sample Workflow

```text
User Creates Reminder
        ↓
MongoDB Stores Reminder
        ↓
Cron Job Runs Every Minute
        ↓
Reminder Time Reached
        ↓
Email Sent via Nodemailer
        ↓
Reminder Marked as Sent
```

---

## Skills Demonstrated

* Backend Development
* REST API Design
* MongoDB Database Operations
* Email Automation
* Task Scheduling
* Environment Variable Management
* Asynchronous Programming
* Error Handling

---

## Future Enhancements

* User Authentication (JWT)
* Edit/Delete Reminders
* Recurring Reminders
* SMS Notifications
* WhatsApp Notifications
* Dashboard UI
* Reminder Categories
* Push Notifications

---

## Author

Renish Soundhra S

Built to automate personal reminder management using Node.js, Express, MongoDB, and Nodemailer.
