# PawCare Database (MySQL)

This directory contains the relational MySQL schema, seed data scripts, and setup documentation for **PawCare – Pet Care Management System**.

---

## Database Engine

- **RDBMS**: MySQL 8.x+ (tested locally with MySQL 26.10.0)
- **Database Name**: `pawcare_db`
- **Character Set / Collation**: `utf8mb4` / `utf8mb4_unicode_ci`
- **ORM Integration**: Connected to the Spring Boot backend via MySQL Connector/J and Spring Data JPA with `spring.jpa.hibernate.ddl-auto=validate`.

---

## Implemented Tables & Relationships

1. **`users`**
   - Stores pet owners (`OWNER`), veterinarians (`VET`), and administrators (`ADMIN`).
   - Columns: `id`, `full_name`, `email` (unique), `password_hash`, `phone`, `role`, `credentials`, `specialty`, `experience`, `availability`, `bio`, `created_at`.
2. **`services`**
   - Catalog of offered pet care services (`id`, `slug` unique, `name`, `description`, `duration_minutes`, `price`, `active`).
3. **`pets`**
   - Registered pets owned by a user (`id`, `owner_id` -> `users.id`, `name`, `species`, `breed`, `age_years`, `weight_kg`, `medical_notes`, `created_at`).
4. **`appointments`**
   - Scheduled visits linking a pet, service, and veterinarian (`id`, `pet_id` -> `pets.id`, `service_id` -> `services.id`, `vet_id` -> `users.id`, `appointment_date`, `status`, `notes`, `created_at`).
5. **`health_records`**
   - Vaccination history, consultation summaries, and treatments (`id`, `pet_id` -> `pets.id`, `vet_id` -> `users.id`, `record_type`, `title`, `description`, `record_date`, `next_due_date`, `created_at`).

---

## Files in This Directory

- `schema.sql` — Idempotent DDL statements (`CREATE DATABASE IF NOT EXISTS`, `CREATE TABLE IF NOT EXISTS`, primary keys, foreign keys, indexes). Preserves existing data.
- `seed.sql` — Idempotent `INSERT IGNORE` reference data for the 4 core care services and 3 sample veterinarian profiles.

---

## Local Setup & Verification

Run `schema.sql` and `seed.sql` without dropping existing data:

```zsh
mysql -h 127.0.0.1 -P 3306 -u root < PawCare/database/schema.sql
mysql -h 127.0.0.1 -P 3306 -u root < PawCare/database/seed.sql
```

Verify tables and row counts:

```zsh
mysql -h 127.0.0.1 -P 3306 -u root -D pawcare_db -e "SHOW TABLES; SELECT id, name, price FROM services; SELECT id, full_name, role FROM users;"
```

Create a dedicated least-privilege database user (do not commit credentials):

```sql
CREATE USER IF NOT EXISTS 'pawcare_user'@'localhost' IDENTIFIED BY 'replace_with_strong_password';
GRANT ALL PRIVILEGES ON pawcare_db.* TO 'pawcare_user'@'localhost';
FLUSH PRIVILEGES;
```
