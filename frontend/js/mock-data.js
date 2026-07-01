const MOCK_REMINDERS = [
  {
    _id: "mock-1",
    email: "you@example.com",
    message: "Team standup — share sprint updates",
    sendAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    sent: false,
  },
  {
    _id: "mock-2",
    email: "you@example.com",
    message: "Submit project proposal draft",
    sendAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    sent: false,
  },
  {
    _id: "mock-3",
    email: "you@example.com",
    message: "Call dentist to confirm appointment",
    sendAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    sent: false,
  },
  {
    _id: "mock-4",
    email: "you@example.com",
    message: "Pay electricity bill",
    sendAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    sent: true,
  },
  {
    _id: "mock-5",
    email: "you@example.com",
    message: "Review UI/UX portfolio feedback",
    sendAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    sent: false,
  },
];

function generateId() {
  return "local-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
}

function cloneMockData() {
  return MOCK_REMINDERS.map((r) => ({ ...r }));
}
