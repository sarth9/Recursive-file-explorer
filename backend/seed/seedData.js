/**
 * Database Seeder
 * Populates MongoDB with sample file/folder structure
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Node = require('../models/Node');

dotenv.config();

// Sample data structure
const seedData = [
  // Root level folders
  {
    name: 'Documents',
    type: 'folder',
    parentId: null
  },
  {
    name: 'Images',
    type: 'folder',
    parentId: null
  },
  {
    name: 'Projects',
    type: 'folder',
    parentId: null
  },
  {
    name: 'README.md',
    type: 'file',
    parentId: null
  }
];

// Connect to database and seed
const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Node.deleteMany({});
    console.log('Cleared existing data');

    // Insert root level items
    const createdNodes = await Node.insertMany(seedData);
    console.log('Created root nodes');

    // Create nested structure
    const documentsFolder = createdNodes.find(n => n.name === 'Documents');
    const imagesFolder = createdNodes.find(n => n.name === 'Images');
    const projectsFolder = createdNodes.find(n => n.name === 'Projects');

    // Documents sub-items
    const documentsChildren = await Node.insertMany([
      {
        name: 'Work',
        type: 'folder',
        parentId: documentsFolder._id
      },
      {
        name: 'Personal',
        type: 'folder',
        parentId: documentsFolder._id
      },
      {
        name: 'Resume.pdf',
        type: 'file',
        parentId: documentsFolder._id
      },
      {
        name: 'Notes.txt',
        type: 'file',
        parentId: documentsFolder._id
      }
    ]);

    // Work folder sub-items
    const workFolder = documentsChildren.find(n => n.name === 'Work');
    await Node.insertMany([
      {
        name: 'Project Alpha',
        type: 'folder',
        parentId: workFolder._id
      },
      {
        name: 'Project Beta',
        type: 'folder',
        parentId: workFolder._id
      },
      {
        name: 'report.docx',
        type: 'file',
        parentId: workFolder._id
      },
      {
        name: 'presentation.pptx',
        type: 'file',
        parentId: workFolder._id
      }
    ]);

    // Personal folder sub-items
    const personalFolder = documentsChildren.find(n => n.name === 'Personal');
    await Node.insertMany([
      {
        name: 'Travel',
        type: 'folder',
        parentId: personalFolder._id
      },
      {
        name: 'Finances',
        type: 'folder',
        parentId: personalFolder._id
      },
      {
        name: 'journal.txt',
        type: 'file',
        parentId: personalFolder._id
      }
    ]);

    // Images folder sub-items
    const imagesChildren = await Node.insertMany([
      {
        name: 'Vacation',
        type: 'folder',
        parentId: imagesFolder._id
      },
      {
        name: 'Family',
        type: 'folder',
        parentId: imagesFolder._id
      },
      {
        name: 'profile.jpg',
        type: 'file',
        parentId: imagesFolder._id
      },
      {
        name: 'background.png',
        type: 'file',
        parentId: imagesFolder._id
      }
    ]);

    // Vacation folder sub-items
    const vacationFolder = imagesChildren.find(n => n.name === 'Vacation');
    await Node.insertMany([
      {
        name: 'beach.jpg',
        type: 'file',
        parentId: vacationFolder._id
      },
      {
        name: 'mountains.jpg',
        type: 'file',
        parentId: vacationFolder._id
      },
      {
        name: 'city.png',
        type: 'file',
        parentId: vacationFolder._id
      }
    ]);

    // Projects folder sub-items
    const projectsChildren = await Node.insertMany([
      {
        name: 'Frontend',
        type: 'folder',
        parentId: projectsFolder._id
      },
      {
        name: 'Backend',
        type: 'folder',
        parentId: projectsFolder._id
      },
      {
        name: 'Database',
        type: 'folder',
        parentId: projectsFolder._id
      },
      {
        name: 'package.json',
        type: 'file',
        parentId: projectsFolder._id
      }
    ]);

    // Frontend project sub-items
    const frontendFolder = projectsChildren.find(n => n.name === 'Frontend');
    await Node.insertMany([
      {
        name: 'src',
        type: 'folder',
        parentId: frontendFolder._id
      },
      {
        name: 'public',
        type: 'folder',
        parentId: frontendFolder._id
      },
      {
        name: 'index.html',
        type: 'file',
        parentId: frontendFolder._id
      },
      {
        name: 'App.js',
        type: 'file',
        parentId: frontendFolder._id
      }
    ]);

    console.log('Database seeded successfully!');
    
    // Display statistics
    const stats = await Node.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);
    
    console.log('\nDatabase Statistics:');
    stats.forEach(stat => {
      console.log(`${stat._id}: ${stat.count}`);
    });

    // Disconnect from database
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeder
seedDatabase();