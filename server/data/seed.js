import "dotenv/config";
import { ObjectId } from "mongodb";

import {
  connectDB,
  disconnectDB,
} from "../config/database.js";

import {
  getPublicationCollection,
} from "../models/publication.model.js";

const records = [
  [
    "Attention Is All You Need",
    "Ashish Vaswani et al.",
    "Computer science",
    2017,
    "The Transformer architecture uses attention mechanisms instead of recurrent and convolutional networks."
  ],
  [
    "Deep learning for healthcare: review, opportunities and challenges",
    "Riccardo Miotto et al.",
    "Medicine",
    2018,
    "An overview of deep learning applications in healthcare and medical data analysis."
  ],
  [
    "Highly accurate protein structure prediction with AlphaFold",
    "John Jumper et al.",
    "Biology",
    2021,
    "A deep learning approach to predicting three-dimensional protein structures."
  ],
  [
    "A survey of large language models",
    "Wayne Xin Zhao et al.",
    "Computer science",
    2023,
    "A survey of language model architectures, training methods and applications."
  ],
  [
    "The science of climate change: pathways to a resilient future",
    "Elena Martínez et al.",
    "Environmental science",
    2024,
    "A demonstration study of climate adaptation and environmental resilience."
  ],
  [
    "Quantum computing in the NISQ era and beyond",
    "John Preskill",
    "Physics",
    2018,
    "An introduction to opportunities and limitations of noisy intermediate-scale quantum computers."
  ],
  [
    "Machine Learning for Predictive Analytics",
    "Demo Research Team",
    "Computer science",
    2025,
    "An evaluation of machine learning methods for predictive analytics."
  ],
  [
    "Artificial Intelligence in Medical Diagnostics",
    "Demo Research Team",
    "Medicine",
    2025,
    "An investigation of AI-assisted medical diagnostic systems."
  ],
  [
    "Renewable Energy Systems and Optimization",
    "Demo Research Team",
    "Engineering",
    2024,
    "An analysis of optimization methods for renewable energy systems."
  ],
  [
    "Mathematical Models of Complex Networks",
    "Demo Research Team",
    "Mathematics",
    2023,
    "A study of mathematical approaches to complex network structures."
  ],
  [
    "Digital Transformation in Modern Economics",
    "Demo Research Team",
    "Economics",
    2025,
    "An examination of digital transformation and economic development."
  ],
  [
    "Neural Networks for Image Classification",
    "Demo Research Team",
    "Computer science",
    2024,
    "A comparison of neural network methods for image classification."
  ],
  [
    "Genetic Diversity and Evolution",
    "Demo Research Team",
    "Biology",
    2022,
    "An exploration of genetic diversity and evolutionary processes."
  ],
  [
    "Sustainable Urban Development",
    "Demo Research Team",
    "Environmental science",
    2025,
    "A study of environmental sustainability in urban planning."
  ],
  [
    "Modern Approaches to Quantum Mechanics",
    "Demo Research Team",
    "Physics",
    2023,
    "An overview of mathematical and computational approaches to quantum systems."
  ],
  [
    "Robotics and Autonomous Systems",
    "Demo Research Team",
    "Engineering",
    2025,
    "An analysis of navigation and control methods for autonomous robots."
  ],
  [
    "Statistical Learning and Data Analysis",
    "Demo Research Team",
    "Mathematics",
    2024,
    "A study of statistical methods for analyzing structured datasets."
  ],
  [
    "Big Data in Financial Markets",
    "Demo Research Team",
    "Economics",
    2024,
    "An evaluation of data analysis techniques in financial markets."
  ],
  [
    "Deep Learning in Natural Language Processing",
    "Demo Research Team",
    "Computer science",
    2026,
    "An investigation of deep learning techniques for language processing."
  ],
  [
    "Personalized Medicine and Genomics",
    "Demo Research Team",
    "Medicine",
    2024,
    "An overview of genomic information in personalized healthcare."
  ],
  [
    "Biodiversity and Ecosystem Stability",
    "Demo Research Team",
    "Biology",
    2025,
    "A study of biodiversity and the stability of ecological systems."
  ],
  [
    "Climate Modeling Using Artificial Intelligence",
    "Demo Research Team",
    "Environmental science",
    2026,
    "An exploration of machine learning methods for climate modeling."
  ],
  [
    "Advanced Materials in Aerospace Engineering",
    "Demo Research Team",
    "Engineering",
    2026,
    "An analysis of advanced materials for aerospace applications."
  ],
  [
    "Optimization Algorithms for Complex Systems",
    "Demo Research Team",
    "Mathematics",
    2025,
    "A comparison of optimization algorithms for complex systems."
  ],
];

const seedDatabase = async () => {
  try {
    await connectDB();

    const collection = getPublicationCollection();
    const now = Date.now();

    const publications = records.map(
      (record, index) => {
        const [
          title,
          author,
          category,
          year,
          abstract,
        ] = record;

        const date = new Date(now - index * 1000);

        const id = new ObjectId(
          (index + 1)
            .toString(16)
            .padStart(24, "0")
        );

        return {
          _id: id,
          title,
          author,
          category,
          year,
          abstract,
          createdAt: date,
          updatedAt: date,
        };
      }
    );

    const operations = publications.map(
      ({ _id, ...publication }) => ({
        updateOne: {
          filter: { _id },

          update: {
            $setOnInsert: publication,
          },

          upsert: true,
        },
      })
    );

    const result = await collection.bulkWrite(
      operations
    );

    await collection.createIndex({
      createdAt: -1,
      _id: -1,
    });

    await collection.createIndex({
      category: 1,
      year: 1,
    });

    await collection.createIndex({
      year: 1,
    });

    const total = await collection.countDocuments();

    console.log(
      `Inserted: ${result.upsertedCount}`
    );

    console.log(`Total publications: ${total}`);
    console.log("Database seeding completed");
  } catch (error) {
  console.error("Seeding failed:", {
    name: error.name,
    message: error.message,
    code: error.code,
  });

  process.exitCode = 1;
} finally {
  await disconnectDB();
}};

await seedDatabase();