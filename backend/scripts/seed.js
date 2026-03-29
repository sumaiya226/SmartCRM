// scripts/seed.js
require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Lead = require('../src/models/Lead');
const Activity = require('../src/models/Activity');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/smartcrm';

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await Activity.deleteMany();
  await Lead.deleteMany();
  await User.deleteMany();

  // Create users
  const users = await User.insertMany([
    {
      name: 'Alice Admin',
      email: 'admin@crm.com',
      password: 'password123',
      role: 'admin',
    },
    {
      name: 'Manny Manager',
      email: 'manager@crm.com',
      password: 'password123',
      role: 'manager',
    },
    {
      name: 'Sally Sales',
      email: 'sales@crm.com',
      password: 'password123',
      role: 'sales',
    },
  ]);


  // Generate 50+ leads with random data
  const statuses = ['new', 'contacted', 'qualified', 'converted', 'lost'];
  const sources = ['website', 'referral', 'cold-call', 'social', 'other'];
  const companies = ['Acme Corp', 'Globex', 'Initech', 'Umbrella', 'Soylent', 'Wonka', 'Stark', 'Wayne', 'Oscorp', 'Cyberdyne'];
  const leadsData = [];
  for (let i = 1; i <= 50; i++) {
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const source = sources[Math.floor(Math.random() * sources.length)];
    const company = companies[Math.floor(Math.random() * companies.length)];
    const assignedTo = users[Math.floor(Math.random() * users.length)]._id;
    const createdBy = users[Math.floor(Math.random() * users.length)]._id;
    leadsData.push({
      name: `Lead ${i} Name`,
      email: `lead${i}@example.com`,
      phone: `555-000${i.toString().padStart(3, '0')}`,
      company,
      status,
      score: Math.floor(Math.random() * 100),
      source,
      notes: `Auto-generated lead #${i}.`,
      assignedTo,
      createdBy,
    });
  }
  // Add the original two leads for variety
  leadsData.push(
    {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '1234567890',
      company: 'Doe Inc.',
      status: 'new',
      score: 10,
      source: 'website',
      notes: 'Interested in CRM features.',
      assignedTo: users[2]._id,
      createdBy: users[0]._id,
    },
    {
      name: 'Jane Smith',
      email: 'jane@example.com',
      phone: '9876543210',
      company: 'Smith LLC',
      status: 'contacted',
      score: 20,
      source: 'referral',
      notes: 'Requested a demo.',
      assignedTo: users[1]._id,
      createdBy: users[0]._id,
    }
  );
  const leads = await Lead.insertMany(leadsData);

  // Create activities for each lead
  const activityTypes = ['call', 'note', 'email', 'meeting', 'status_change'];
  const activities = [];
  leads.forEach((lead, idx) => {
    // 2-3 activities per lead
    const n = 2 + Math.floor(Math.random() * 2);
    for (let j = 0; j < n; j++) {
      const type = activityTypes[Math.floor(Math.random() * activityTypes.length)];
      const performedBy = users[Math.floor(Math.random() * users.length)]._id;
      activities.push({
        leadId: lead._id,
        type,
        content: `Auto-generated ${type} for ${lead.name} (activity ${j + 1})`,
        performedBy,
      });
    }
  });
  await Activity.insertMany(activities);

  console.log('Dummy data inserted!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
