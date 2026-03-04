-- Add availability column to shark_specimens
-- Defaults to true (available) for all existing and new specimens

ALTER TABLE shark_specimens
  ADD COLUMN available BOOLEAN NOT NULL DEFAULT true;
