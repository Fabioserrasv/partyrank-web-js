-- AlterTable: novo tipo "SONG", usado quando a música não é abertura, encerramento nem insert song.
-- Entra no fim da lista para não mexer nas músicas que já existem
ALTER TABLE `song` MODIFY `type` ENUM('OPENING', 'ENDING', 'INSERT_SONG', 'SONG') NOT NULL DEFAULT 'SONG';
