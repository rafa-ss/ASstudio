-- Adiciona título opcional às imagens administráveis da galeria.
ALTER TABLE `gallery_images` ADD COLUMN `title` VARCHAR(120) NULL AFTER `url`;