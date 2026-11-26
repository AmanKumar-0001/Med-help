import fs from 'fs';
import path from 'path';
import bcrypt from '../backend/node_modules/bcrypt/bcrypt.js';
import { fileURLToPath } from 'url';
import dotenv from '../backend/node_modules/dotenv/lib/main.js';
import doctorModel from '../backend/models/doctorModel.js';
import { connectDB } from '../backend/config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '..', 'backend', '.env') });

export const seedDoctors = async () => {
  try {
    const jsonPath = path.join(__dirname, '..', 'backend', 'data', 'doctors.json');
    if (!fs.existsSync(jsonPath)) {
      console.error(`Doctors seed data missing at ${jsonPath}`);
      return;
    }

    const doctorsData = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
    const salt = await bcrypt.genSalt(10);
    const defaultHashedPassword = await bcrypt.hash('doctor123', salt);

    let seededCount = 0;
    let updatedCount = 0;

    for (const doc of doctorsData) {
      const existing = await doctorModel.findOne({ email: doc.email });
      if (!existing) {
        await doctorModel.create({
          ...doc,
          password: defaultHashedPassword,
          available: true,
          slots_booked: {},
        });
        seededCount++;
      } else {
        // Update existing doctor with address and sourceUrl if needed
        existing.address = doc.address;
        existing.sourceUrl = doc.sourceUrl;
        await existing.save();
        updatedCount++;
      }
    }

    console.log(`[Seed] Seeded ${seededCount} new doctors, updated ${updatedCount} existing doctors. Total in catalog: ${doctorsData.length}`);
  } catch (error) {
    console.error('[Seed] Error seeding doctors:', error.message);
  }
};

// If invoked directly from CLI
if (process.argv[1] && process.argv[1].endsWith('seedDoctors.js')) {
  (async () => {
    await connectDB();
    await seedDoctors();
    process.exit(0);
  })();
}
