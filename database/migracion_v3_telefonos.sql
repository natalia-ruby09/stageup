-- ---------------------------------------------------------------------
-- MIGRACIÓN v3: teléfono / WhatsApp de los músicos (las bandas usan el de su líder).
--   psql -U postgres -d stageup -f database/migracion_v3_telefonos.sql
-- Es segura sobre una base ya creada y se puede ejecutar varias veces.
-- (Una base nueva creada con stageup_bd.sql ya la incluye.)
-- ---------------------------------------------------------------------
ALTER TABLE musicos ADD COLUMN IF NOT EXISTS telefono VARCHAR(20);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ck_musicos_telefono') THEN
        ALTER TABLE musicos ADD CONSTRAINT ck_musicos_telefono
            CHECK (telefono IS NULL OR telefono ~ '^\+?[0-9 ]{7,16}$');
    END IF;
END $$;

-- Teléfonos FICTICIOS para los músicos de demostración que todavía no tengan uno
UPDATE musicos
   SET telefono = '7' || lpad((1000000 + id_musico)::text, 7, '0')
 WHERE descripcion LIKE '[DEMO]%' AND telefono IS NULL;
