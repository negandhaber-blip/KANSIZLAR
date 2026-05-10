const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Category = require('./models/Category');
require('dotenv').config();

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kansizlar');
    console.log('Connected to MongoDB');

    // Clear existing data
    await Category.deleteMany({});
    console.log('Cleared existing categories');

    // Create default categories
    const categories = [
      { name: 'Gündem', slug: 'gundem', description: 'Güncel olaylar ve gündemdekiler', color: '#ef4444' },
      { name: 'Spor', slug: 'spor', description: 'Spor haberleri ve gelişmeler', color: '#22c55e' },
      { name: 'Teknoloji', slug: 'teknoloji', description: 'Teknoloji ve bilim haberleri', color: '#3b82f6' },
      { name: 'Magazin', slug: 'magazin', description: 'Magazin ve sanat dünyası', color: '#f59e0b' },
      { name: 'Ekonomi', slug: 'ekonomi', description: 'Ekonomi ve finans haberleri', color: '#10b981' },
      { name: 'Sağlık', slug: 'saglik', description: 'Sağlık ve yaşam haberleri', color: '#06b6d4' },
      { name: 'Dünya', slug: 'dunya', description: 'Dünyadan haberler', color: '#8b5cf6' },
      { name: 'Kültür', slug: 'kultur', description: 'Kültür ve sanat', color: '#ec4899' }
    ];

    await Category.insertMany(categories);
    console.log('Created default categories');

    // Check if admin exists
    const adminExists = await User.findOne({ email: 'admin@kansizlar.com' });
    
    if (!adminExists) {
      // Create default admin
      const hashedPassword = await bcrypt.hash('admin123', 12);
      
      await User.create({
        username: 'admin',
        email: 'admin@kansizlar.com',
        password: hashedPassword,
        role: 'admin',
        avatar: null
      });
      
      console.log('Created default admin user:');
      console.log('  Email: admin@kansizlar.com');
      console.log('  Password: admin123');
    } else {
      console.log('Admin user already exists');
    }

    console.log('\nSeed data created successfully!');
    console.log('\nYou can now start the application:');
    console.log('  Backend:  cd backend && npm run dev');
    console.log('  Frontend: cd frontend && npm run dev');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
