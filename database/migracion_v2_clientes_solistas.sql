-- ---------------------------------------------------------------------
-- MIGRACIÓN v2: clientes, contratación de solistas, solicitudes de artistas y marca de demostración.
-- Es segura sobre una base ya creada y se puede ejecutar varias veces.
--   psql -U postgres -d stageup -f database/migracion_v2_clientes_solistas.sql
-- (Una base nueva creada con stageup_bd.sql ya la incluye; no hace falta ejecutarla.)
-- ---------------------------------------------------------------------

-- 1. El rol ORGANIZADOR pasa a llamarse CLIENTE (solo ve eventos y artistas, y reserva salas).
--    Los eventos y las contrataciones ahora los gestiona el ADMINISTRADOR.
UPDATE roles
   SET nombre = 'CLIENTE',
       descripcion = 'Ve los eventos y los artistas que se presentarán; reserva salas de ensayo'
 WHERE nombre = 'ORGANIZADOR'
   AND NOT EXISTS (SELECT 1 FROM roles WHERE nombre = 'CLIENTE');

-- 2. Una contratación puede ser de una agrupación (banda) O de un músico solista.
ALTER TABLE contrataciones ADD COLUMN IF NOT EXISTS id_musico INTEGER REFERENCES musicos(id_musico);
ALTER TABLE contrataciones ALTER COLUMN id_agrupacion DROP NOT NULL;
ALTER TABLE contrataciones ADD COLUMN IF NOT EXISTS es_demo BOOLEAN NOT NULL DEFAULT FALSE;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ck_contratacion_un_artista') THEN
        ALTER TABLE contrataciones ADD CONSTRAINT ck_contratacion_un_artista
            CHECK ((id_agrupacion IS NOT NULL)::int + (id_musico IS NOT NULL)::int = 1);
    END IF;
END $$;

DROP INDEX IF EXISTS ux_contrataciones_vigente;
CREATE UNIQUE INDEX IF NOT EXISTS ux_contrataciones_vigente
    ON contrataciones (id_evento, id_agrupacion)
    WHERE id_agrupacion IS NOT NULL AND estado IN ('PENDIENTE', 'ACEPTADA');
CREATE UNIQUE INDEX IF NOT EXISTS ux_contrataciones_solista_vigente
    ON contrataciones (id_evento, id_musico)
    WHERE id_musico IS NOT NULL AND estado IN ('PENDIENTE', 'ACEPTADA');
CREATE INDEX IF NOT EXISTS ix_contrataciones_musico ON contrataciones (id_musico);

-- 3. Marca de datos de demostración (para separarlos de los ingresos reales)
ALTER TABLE reservas_sala   ADD COLUMN IF NOT EXISTS es_demo BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE reservas_evento ADD COLUMN IF NOT EXISTS es_demo BOOLEAN NOT NULL DEFAULT FALSE;

-- 4. Solicitudes: un músico o una banda pide presentarse en un evento
CREATE TABLE IF NOT EXISTS solicitudes_evento (
    id_solicitud    SERIAL PRIMARY KEY,
    id_evento       INTEGER       NOT NULL REFERENCES eventos(id_evento),
    id_musico       INTEGER       NOT NULL REFERENCES musicos(id_musico),        -- quien la envía (solista o líder)
    id_agrupacion   INTEGER       REFERENCES agrupaciones(id_agrupacion),        -- NULL = se presenta como solista
    mensaje         VARCHAR(300),
    monto_propuesto NUMERIC(10,2) CHECK (monto_propuesto IS NULL OR monto_propuesto > 0),
    estado          VARCHAR(10)   NOT NULL DEFAULT 'PENDIENTE'
        CHECK (estado IN ('PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'CANCELADA')),
    id_contratacion INTEGER       REFERENCES contrataciones(id_contratacion),    -- se llena al aceptarla
    fecha_creacion  TIMESTAMP     NOT NULL DEFAULT NOW(),
    fecha_respuesta TIMESTAMP,
    CHECK ((estado = 'PENDIENTE' AND fecha_respuesta IS NULL)
        OR (estado <> 'PENDIENTE' AND fecha_respuesta IS NOT NULL))
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_solicitudes_pendiente_banda
    ON solicitudes_evento (id_evento, id_agrupacion)
    WHERE id_agrupacion IS NOT NULL AND estado = 'PENDIENTE';
CREATE UNIQUE INDEX IF NOT EXISTS ux_solicitudes_pendiente_solista
    ON solicitudes_evento (id_evento, id_musico)
    WHERE id_agrupacion IS NULL AND estado = 'PENDIENTE';
CREATE INDEX IF NOT EXISTS ix_solicitudes_musico ON solicitudes_evento (id_musico);
