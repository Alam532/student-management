require('dotenv').config();
const mongoose = require('mongoose');
const Student = require('./models/Student');
const User = require('./models/User');
const connectDatabase = require('./config/db');

const demoStudents = [
  {
    name: 'Ava Thompson',
    rollNumber: 'DEMO-2026-001',
    email: 'ava.thompson.demo@example.com',
    phone: '+1 202 555 0101',
    gender: 'female',
    dateOfBirth: '2003-04-12',
    course: 'Computer Science',
    semester: 3,
    address: '101 Campus Way, Springfield',
    status: 'active'
  },
  {
    name: 'Noah Williams',
    rollNumber: 'DEMO-2026-002',
    email: 'noah.williams.demo@example.com',
    phone: '+1 202 555 0102',
    gender: 'male',
    dateOfBirth: '2002-11-08',
    course: 'Business Administration',
    semester: 4,
    address: '202 College Avenue, Springfield',
    status: 'active'
  },
  {
    name: 'Sofia Chen',
    rollNumber: 'DEMO-2026-003',
    email: 'sofia.chen.demo@example.com',
    phone: '+1 202 555 0103',
    gender: 'female',
    dateOfBirth: '2004-01-19',
    course: 'Graphic Design',
    semester: 2,
    address: '303 University Road, Springfield',
    status: 'inactive'
  },
  {
    name: 'Liam Patel',
    rollNumber: 'DEMO-2026-004',
    email: 'liam.patel.demo@example.com',
    phone: '+1 202 555 0104',
    gender: 'male',
    dateOfBirth: '2001-08-25',
    course: 'Computer Science',
    semester: 7,
    address: '404 Library Lane, Springfield',
    status: 'active'
  },
  {
    name: 'Maya Rivera',
    rollNumber: 'DEMO-2026-005',
    email: 'maya.rivera.demo@example.com',
    phone: '+1 202 555 0105',
    gender: 'female',
    dateOfBirth: '2003-06-03',
    course: 'Psychology',
    semester: 5,
    address: '505 Student Street, Springfield',
    status: 'active'
  },
  {
    name: 'Ethan Brooks',
    rollNumber: 'DEMO-2026-006',
    email: 'ethan.brooks.demo@example.com',
    phone: '+1 202 555 0106',
    gender: 'male',
    dateOfBirth: '2002-03-17',
    course: 'Business Administration',
    semester: 6,
    address: '606 Oak Drive, Springfield',
    status: 'active'
  },
  {
    name: 'Priya Shah',
    rollNumber: 'DEMO-2026-007',
    email: 'priya.shah.demo@example.com',
    phone: '+1 202 555 0107',
    gender: 'female',
    dateOfBirth: '2004-09-11',
    course: 'Data Science',
    semester: 2,
    address: '707 Maple Court, Springfield',
    status: 'active'
  },
  {
    name: 'Lucas Martin',
    rollNumber: 'DEMO-2026-008',
    email: 'lucas.martin.demo@example.com',
    phone: '+1 202 555 0108',
    gender: 'male',
    dateOfBirth: '2001-12-05',
    course: 'Graphic Design',
    semester: 8,
    address: '808 Pine Street, Springfield',
    status: 'active'
  },
  {
    name: 'Aisha Khan',
    rollNumber: 'DEMO-2026-009',
    email: 'aisha.khan.demo@example.com',
    phone: '+1 202 555 0109',
    gender: 'prefer-not-to-say',
    dateOfBirth: '2003-07-22',
    course: 'Data Science',
    semester: 4,
    address: '909 Elm Boulevard, Springfield',
    status: 'active'
  },
  {
    name: 'Olivia Brown',
    rollNumber: 'DEMO-2026-010',
    email: 'olivia.brown.demo@example.com',
    phone: '+1 202 555 0110',
    gender: 'female',
    dateOfBirth: '2002-05-30',
    course: 'Psychology',
    semester: 6,
    address: '1010 Cedar Place, Springfield',
    status: 'active'
  }
];

async function seedStudents() {
  await connectDatabase();
  const admin = await User.findOne({ role: 'admin' }).select('_id');
  if (!admin) {
    throw new Error('An admin account is required; run npm run seed first');
  }

  let created = 0;
  let existing = 0;
  for (const studentData of demoStudents) {
    const matches = await Student.find({
      $or: [{ rollNumber: studentData.rollNumber }, { email: studentData.email }]
    }).select('_id rollNumber email');

    if (matches.length > 0) {
      const exactExistingRecord = matches.some(
        (record) =>
          record.rollNumber === studentData.rollNumber &&
          record.email === studentData.email
      );
      if (!exactExistingRecord || matches.length > 1) {
        throw new Error(`Demo student identifiers conflict for ${studentData.rollNumber}`);
      }
      existing += 1;
      continue;
    }

    await Student.create({ ...studentData, createdBy: admin._id });
    created += 1;
  }

  console.info(`Demo student records created: ${created}; already present: ${existing}`);
}

seedStudents()
  .catch((error) => {
    console.error('Unable to seed demo students', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
