/*
  Warnings:

  - A unique constraint covering the columns `[qr_token]` on the table `anggota` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `anggota` ADD COLUMN `qr_token` VARCHAR(64) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `anggota_qr_token_key` ON `anggota`(`qr_token`);
