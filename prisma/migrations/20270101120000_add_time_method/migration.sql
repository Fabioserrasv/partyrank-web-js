-- AlterTable
ALTER TABLE `songset` ADD COLUMN `time_method` ENUM('ALL_PARTICIPANTS', 'ONE_PARTICIPANT', 'NO_ONE') NOT NULL DEFAULT 'ALL_PARTICIPANTS',
    ADD COLUMN `time_user_id` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `songset` ADD CONSTRAINT `songset_time_user_id_fkey` FOREIGN KEY (`time_user_id`) REFERENCES `user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
