/*
  Warnings:

  - Added the required column `password` to the `providers` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable - Add column with a temporary default
ALTER TABLE "providers" ADD COLUMN "password" TEXT NOT NULL DEFAULT '$2b$10$YQZjKZ5Z5Z5Z5Z5Z5Z5Z5u7Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5';

-- Remove default after adding column (keeps security requirement)
ALTER TABLE "providers" ALTER COLUMN "password" DROP DEFAULT;
