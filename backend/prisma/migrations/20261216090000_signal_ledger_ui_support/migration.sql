-- AlterTable
ALTER TABLE `User` ADD COLUMN `bio` VARCHAR(500) NULL,
    ADD COLUMN `handle` VARCHAR(30) NULL;

-- AlterTable
ALTER TABLE `blogs` ADD COLUMN `coverImage` VARCHAR(500) NULL,
    ADD COLUMN `viewCount` INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE UNIQUE INDEX `User_handle_key` ON `User`(`handle`);