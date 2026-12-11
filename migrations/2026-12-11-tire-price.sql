ALTER TABLE tires ADD COLUMN price REAL;
UPDATE tires SET price=62.5 WHERE brand='MatraX' AND pattern='DOMEC' AND sizeText='265/55R20';
