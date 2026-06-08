import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

function ensureDbExists() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(
      DB_PATH,
      JSON.stringify({ customers: [], notes: [], introductions: [] }, null, 2),
      'utf8'
    );
  }
}

export function readDb() {
  ensureDbExists();
  try {
    const content = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    console.error('Error reading local JSON db, resetting database file.', error);
    const fallback = { customers: [], notes: [], introductions: [] };
    fs.writeFileSync(DB_PATH, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

export function writeDb(data) {
  ensureDbExists();
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('Error writing to local JSON db:', error);
  }
}

// Customers operations
export function getCustomers() {
  return readDb().customers;
}

export function getCustomerById(id) {
  return getCustomers().find((c) => c.id === id);
}

export function updateCustomerStatus(id, status) {
  const db = readDb();
  const customerIndex = db.customers.findIndex((c) => c.id === id);
  if (customerIndex === -1) return undefined;
  
  db.customers[customerIndex].status = status;
  writeDb(db);
  return db.customers[customerIndex];
}

// Notes operations
export function getNotes(customerId) {
  return readDb().notes.filter((n) => n.customerId === customerId);
}

export function addNote(customerId, content, author) {
  const db = readDb();
  const newNote = {
    id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
    customerId,
    content,
    timestamp: new Date().toISOString(),
    author,
  };
  
  db.notes.push(newNote);
  writeDb(db);
  return newNote;
}

export function updateNote(id, content) {
  const db = readDb();
  const noteIndex = db.notes.findIndex((n) => n.id === id);
  if (noteIndex === -1) return undefined;
  
  db.notes[noteIndex].content = content;
  db.notes[noteIndex].timestamp = new Date().toISOString();
  writeDb(db);
  return db.notes[noteIndex];
}

export function deleteNote(id) {
  const db = readDb();
  const initialLength = db.notes.length;
  db.notes = db.notes.filter((n) => n.id !== id);
  
  if (db.notes.length === initialLength) return false;
  
  writeDb(db);
  return true;
}

// Introductions operations
export function getIntroductions(customerId) {
  const db = readDb();
  if (customerId) {
    return db.introductions.filter((i) => i.customerId === customerId || i.matchCustomerId === customerId);
  }
  return db.introductions;
}

export function addIntroduction(customerId, matchCustomerId, compatibilityScore, aiExplanation, aiIntroduction) {
  const db = readDb();
  
  // Clean up existing pending introductions for this match to avoid duplicates
  db.introductions = db.introductions.filter(
    (i) => !(i.customerId === customerId && i.matchCustomerId === matchCustomerId)
  );

  const newIntro = {
    id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
    customerId,
    matchCustomerId,
    compatibilityScore,
    aiExplanation,
    aiIntroduction,
    sentAt: new Date().toISOString(),
    status: 'Sent',
  };
  
  db.introductions.push(newIntro);
  
  const customerIndex = db.customers.findIndex((c) => c.id === customerId);
  if (customerIndex !== -1) {
    const currentStatus = db.customers[customerIndex].status;
    if (['New Lead', 'Onboarding', 'Profile Verified', 'Match Review'].includes(currentStatus)) {
      db.customers[customerIndex].status = 'Match Sent';
    }
  }

  writeDb(db);
  return newIntro;
}

export function seedCustomers(customers) {
  const db = readDb();
  db.customers = customers;
  db.notes = [
    {
      id: 'note-1',
      customerId: customers[0].id,
      content: 'Client prefers tech entrepreneur partners in Bangalore or Mumbai.',
      timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
      author: 'Matchmaker Admin'
    },
    {
      id: 'note-2',
      customerId: customers[0].id,
      content: 'Family meeting scheduled for next Sunday. Need to prepare recommendations package.',
      timestamp: new Date().toISOString(),
      author: 'Matchmaker Admin'
    },
    {
      id: 'note-3',
      customerId: customers[1].id,
      content: 'Open to relocation after marriage. Values career growth and work-life balance.',
      timestamp: new Date(Date.now() - 3600000 * 48).toISOString(),
      author: 'Matchmaker Admin'
    }
  ];
  db.introductions = [];
  writeDb(db);
}
