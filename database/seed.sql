-- PawCare Initial Reference & Sample Seed Data
-- Idempotent: uses INSERT IGNORE so existing records are preserved.

USE pawcare_db;

INSERT IGNORE INTO services (slug, name, description, duration_minutes, price, active) VALUES
  (
    'veterinary-consultations',
    'Veterinary Consultations',
    'Attentive, unhurried clinical checkups and diagnostic evaluations tailored to your pet’s breed, age, and lifestyle.',
    45,
    65.00,
    1
  ),
  (
    'appointments',
    'Appointments',
    'Streamlined scheduling with preferred veterinarians, clear time slots, and timely visit preparation notes.',
    30,
    40.00,
    1
  ),
  (
    'medical-records',
    'Medical Records',
    'Organized digital health histories keeping prescriptions, lab summaries, and visit notes accessible in one place.',
    20,
    0.00,
    1
  ),
  (
    'vaccination-tracking',
    'Vaccination Tracking',
    'Structured immunization timelines and booster reminders so essential preventive care is never missed.',
    25,
    35.00,
    1
  );

-- Sample Veterinarian Profiles (for public clinic directory; accounts have locked placeholder hash)
INSERT IGNORE INTO users (
  full_name,
  email,
  password_hash,
  phone,
  role,
  credentials,
  specialty,
  experience,
  availability,
  bio
) VALUES
  (
    'Dr. Elena Vance',
    'elena.vance@pawcare-clinic.example',
    '$2a$10$7EqJtq98hPqEX7fNZaFWoOa7E6L8u3R9X1k2n4m5p6q7r8s9t0u1W',
    '+1 (555) 234-8901',
    'VET',
    'DVM, Companion Medicine',
    'Preventive & Internal Medicine',
    '11 years clinical experience',
    'Mon – Fri · 9:00 AM – 5:00 PM',
    'Focuses on long-term wellness planning, senior pet comfort, and gentle diagnostic consultations.'
  ),
  (
    'Dr. Marcus Sterling',
    'marcus.sterling@pawcare-clinic.example',
    '$2a$10$7EqJtq98hPqEX7fNZaFWoOa7E6L8u3R9X1k2n4m5p6q7r8s9t0u1W',
    '+1 (555) 234-8902',
    'VET',
    'DVM, MS',
    'Dermatology & Preventive Care',
    '8 years clinical experience',
    'Tue – Sat · 10:00 AM – 6:00 PM',
    'Specializes in allergy management, skin health, and structured immunization plans for dogs and cats.'
  ),
  (
    'Dr. Priya Nair',
    'priya.nair@pawcare-clinic.example',
    '$2a$10$7EqJtq98hPqEX7fNZaFWoOa7E6L8u3R9X1k2n4m5p6q7r8s9t0u1W',
    '+1 (555) 234-8903',
    'VET',
    'BVSc, Small Animal Care',
    'Feline Health & Puppy Wellness',
    '9 years clinical experience',
    'Mon, Wed – Sat · 8:30 AM – 4:30 PM',
    'Dedicated to calm, low-stress examinations, early-life vaccinations, and owner care education.'
  );
