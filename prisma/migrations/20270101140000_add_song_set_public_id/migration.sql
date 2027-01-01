-- AlterTable: começa opcional para não falhar nos sets que já existem
ALTER TABLE `songset` ADD COLUMN `public_id` CHAR(36) NULL;

-- UUID v4 aleatório para cada set existente; o UUID() do MariaDB é baseado no horário e mais previsível
UPDATE `songset` SET `public_id` = LOWER(CONCAT(
    HEX(RANDOM_BYTES(4)), '-',
    HEX(RANDOM_BYTES(2)), '-4',
    SUBSTR(HEX(RANDOM_BYTES(2)), 2), '-',
    ELT(1 + FLOOR(RAND() * 4), '8', '9', 'a', 'b'),
    SUBSTR(HEX(RANDOM_BYTES(2)), 2), '-',
    HEX(RANDOM_BYTES(6))
));

-- AlterTable
ALTER TABLE `songset` MODIFY `public_id` CHAR(36) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `songset_public_id_key` ON `songset`(`public_id`);
