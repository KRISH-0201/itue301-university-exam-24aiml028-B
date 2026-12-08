require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding');

    await Doctor.deleteMany({});
    const doctors = await Doctor.insertMany([
      {
        name: 'Dr. Ananya Sharma',
        specialization: 'Cardiology',
        consultationFee: 800,
        isAvailable: true,
      },
      {
        name: 'Dr. Rohan Patel',
        specialization: 'Dermatology',
        consultationFee: 500,
        isAvailable: true,
      },
      {
        name: 'Dr. Meera Nair',
        specialization: 'Orthopedics',
        consultationFee: 700,
        isAvailable: false,
      },
      {
        name: 'Dr. Vikram Mehta',
        specialization: 'General Medicine',
        consultationFee: 400,
        isAvailable: true,
      },
    ]);
    console.log(`Seeded ${doctors.length} doctors`);

    const doctorEmail = 'doctor@medislot.com';
    const existingDoc = await User.findOne({ email: doctorEmail });
    if (!existingDoc) {
      const hashedPassword = await bcrypt.hash('doctor123', 10);
      await User.create({
        name: 'Dr. Ananya Sharma',
        email: doctorEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      });
      console.log('Seeded doctor user: doctor@medislot.com / doctor123');
    }

    await mongoose.disconnect();
    console.log('Seeding complete');
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();
