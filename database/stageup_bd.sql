-- =====================================================================
-- StageUp - Script de base de datos (PostgreSQL)
-- Cómo usarlo: en pgAdmin 4 abre Query Tool sobre la base "stageup"
-- y ejecuta este archivo completo (F5). Es seguro ejecutarlo varias
-- veces: no borra datos existentes, solo crea lo que falte.
--
-- Parte 1: usuarios, músicos, log de accesos y recuperación de contraseña.
-- Parte 2: agrupaciones, salas, espacios, eventos y contrataciones.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. ROLES
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
    id_rol      SERIAL PRIMARY KEY,
    nombre      VARCHAR(30) NOT NULL UNIQUE,
    descripcion VARCHAR(150),
    activo      BOOLEAN NOT NULL DEFAULT TRUE
);

INSERT INTO roles (nombre, descripcion) VALUES
    ('MUSICO',        'Crea su perfil musical, busca músicos y forma agrupaciones'),
    ('CLIENTE',       'Ve los eventos y los artistas que se presentarán; reserva salas de ensayo'),
    ('ADMINISTRADOR', 'Gestiona toda la plataforma')
ON CONFLICT (nombre) DO NOTHING;

CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario        SERIAL PRIMARY KEY,
    id_rol            INTEGER      NOT NULL REFERENCES roles(id_rol),
    nombre            VARCHAR(60)  NOT NULL,
    apellido          VARCHAR(60)  NOT NULL,
    correo            VARCHAR(120) NOT NULL,
    contrasena_hash   VARCHAR(100) NOT NULL,
    intentos_fallidos INTEGER      NOT NULL DEFAULT 0,
    bloqueado_hasta   TIMESTAMP,
    activo            BOOLEAN      NOT NULL DEFAULT TRUE,
    fecha_registro    TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- El correo debe ser único sin importar mayúsculas/minúsculas
CREATE UNIQUE INDEX IF NOT EXISTS ux_usuarios_correo
    ON usuarios (LOWER(correo));

-- ---------------------------------------------------------------------
-- 3. MÚSICOS (CRUD principal con eliminación lógica)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS musicos (
    id_musico             SERIAL PRIMARY KEY,
    id_usuario            INTEGER      NOT NULL UNIQUE REFERENCES usuarios(id_usuario),
    instrumento           VARCHAR(60)  NOT NULL,
    genero_musical        VARCHAR(60)  NOT NULL,
    nivel_experiencia     VARCHAR(15)  NOT NULL
        CHECK (nivel_experiencia IN ('PRINCIPIANTE', 'INTERMEDIO', 'AVANZADO', 'PROFESIONAL')),
    numero_presentaciones INTEGER      NOT NULL DEFAULT 0
        CHECK (numero_presentaciones >= 0),
    disponibilidad        VARCHAR(120),
    descripcion           VARCHAR(500),
    activo                BOOLEAN      NOT NULL DEFAULT TRUE,   -- eliminación lógica
    fecha_creacion        TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_musicos_instrumento ON musicos (instrumento);
CREATE INDEX IF NOT EXISTS ix_musicos_genero      ON musicos (genero_musical);

-- ---------------------------------------------------------------------
-- 4. LOG DE ACCESOS (usuario, ip, evento, navegador, fecha y hora)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS log_accesos (
    id_log     SERIAL PRIMARY KEY,
    id_usuario INTEGER REFERENCES usuarios(id_usuario),  -- puede ser NULL si el correo no existe
    correo     VARCHAR(120),
    ip         VARCHAR(45),
    evento     VARCHAR(20) NOT NULL
        CHECK (evento IN ('INGRESO', 'SALIDA', 'INTENTO_FALLIDO', 'BLOQUEO')),
    navegador  VARCHAR(300),
    fecha_hora TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_log_usuario ON log_accesos (id_usuario);
CREATE INDEX IF NOT EXISTS ix_log_fecha   ON log_accesos (fecha_hora DESC);

-- ---------------------------------------------------------------------
-- 5. RECUPERACIÓN DE CONTRASEÑA
-- Se guarda solo el HASH del token (nunca el token en claro).
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS recuperacion_contrasena (
    id_recuperacion SERIAL PRIMARY KEY,
    id_usuario      INTEGER      NOT NULL REFERENCES usuarios(id_usuario),
    token_hash      VARCHAR(100) NOT NULL,
    expira_en       TIMESTAMP    NOT NULL,
    usado           BOOLEAN      NOT NULL DEFAULT FALSE,
    fecha_creacion  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_recuperacion_usuario ON recuperacion_contrasena (id_usuario);

-- =====================================================================
-- PARTE 2: AGRUPACIONES, SALAS, ESPACIOS, EVENTOS Y CONTRATACIONES
-- Regla general: nada se borra de verdad. Los catálogos usan "activo"
-- (eliminación lógica) y los trámites usan "estado" (cancelada, rechazada...).
-- =====================================================================

-- Necesaria para impedir que dos reservas se crucen en el mismo horario
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- ---------------------------------------------------------------------
-- 6. AGRUPACIONES
-- El músico que la crea queda como líder (ver tabla integrantes).
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS agrupaciones (
    id_agrupacion     SERIAL PRIMARY KEY,
    id_musico_creador INTEGER      NOT NULL REFERENCES musicos(id_musico),
    nombre            VARCHAR(80)  NOT NULL,
    genero_musical    VARCHAR(60)  NOT NULL,
    descripcion       VARCHAR(500),
    activo            BOOLEAN      NOT NULL DEFAULT TRUE,
    fecha_creacion    TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- No puede haber dos agrupaciones activas con el mismo nombre
CREATE UNIQUE INDEX IF NOT EXISTS ux_agrupaciones_nombre
    ON agrupaciones (LOWER(nombre)) WHERE activo;
CREATE INDEX IF NOT EXISTS ix_agrupaciones_genero ON agrupaciones (genero_musical);

-- ---------------------------------------------------------------------
-- 7. INTEGRANTES (qué músicos forman cada agrupación)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS integrantes (
    id_integrante SERIAL PRIMARY KEY,
    id_agrupacion INTEGER   NOT NULL REFERENCES agrupaciones(id_agrupacion),
    id_musico     INTEGER   NOT NULL REFERENCES musicos(id_musico),
    es_lider      BOOLEAN   NOT NULL DEFAULT FALSE,
    activo        BOOLEAN   NOT NULL DEFAULT TRUE,     -- FALSE = ya no pertenece a la agrupación
    fecha_ingreso TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Un músico no puede estar dos veces (activo) en la misma agrupación
CREATE UNIQUE INDEX IF NOT EXISTS ux_integrantes_miembro
    ON integrantes (id_agrupacion, id_musico) WHERE activo;
-- Cada agrupación tiene un solo líder activo
CREATE UNIQUE INDEX IF NOT EXISTS ux_integrantes_lider
    ON integrantes (id_agrupacion) WHERE es_lider AND activo;
CREATE INDEX IF NOT EXISTS ix_integrantes_musico ON integrantes (id_musico);

-- ---------------------------------------------------------------------
-- 8. INVITACIONES (un músico invita a otro a unirse a una agrupación)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS invitaciones (
    id_invitacion       SERIAL PRIMARY KEY,
    id_agrupacion       INTEGER      NOT NULL REFERENCES agrupaciones(id_agrupacion),
    id_musico_remitente INTEGER      NOT NULL REFERENCES musicos(id_musico),
    id_musico_invitado  INTEGER      NOT NULL REFERENCES musicos(id_musico),
    mensaje             VARCHAR(300),
    estado              VARCHAR(10)  NOT NULL DEFAULT 'PENDIENTE'
        CHECK (estado IN ('PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'CANCELADA')),
    fecha_envio         TIMESTAMP    NOT NULL DEFAULT NOW(),
    fecha_respuesta     TIMESTAMP,
    CHECK (id_musico_remitente <> id_musico_invitado),
    -- Mientras está pendiente no tiene fecha de respuesta; al responderla, sí
    CHECK ((estado = 'PENDIENTE' AND fecha_respuesta IS NULL)
        OR (estado <> 'PENDIENTE' AND fecha_respuesta IS NOT NULL))
);

-- No se puede invitar dos veces al mismo músico a la misma agrupación mientras esté pendiente
CREATE UNIQUE INDEX IF NOT EXISTS ux_invitaciones_pendiente
    ON invitaciones (id_agrupacion, id_musico_invitado) WHERE estado = 'PENDIENTE';
CREATE INDEX IF NOT EXISTS ix_invitaciones_invitado ON invitaciones (id_musico_invitado, estado);

-- ---------------------------------------------------------------------
-- 9. EQUIPAMIENTO (catálogo de equipos)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS equipamiento (
    id_equipamiento SERIAL PRIMARY KEY,
    nombre          VARCHAR(80)  NOT NULL UNIQUE,
    descripcion     VARCHAR(200),
    activo          BOOLEAN      NOT NULL DEFAULT TRUE
);

-- ---------------------------------------------------------------------
-- 10. SALAS DE ENSAYO
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS salas (
    id_sala        SERIAL PRIMARY KEY,
    nombre         VARCHAR(80)   NOT NULL UNIQUE,
    descripcion    VARCHAR(300),
    precio_hora    NUMERIC(10,2) NOT NULL CHECK (precio_hora > 0),   -- en bolivianos (Bs)
    capacidad      INTEGER       NOT NULL CHECK (capacidad > 0),
    activo         BOOLEAN       NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMP     NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- 11. SALA_EQUIPAMIENTO (qué equipos tiene cada sala y cuántos)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sala_equipamiento (
    id_sala         INTEGER NOT NULL REFERENCES salas(id_sala),
    id_equipamiento INTEGER NOT NULL REFERENCES equipamiento(id_equipamiento),
    cantidad        INTEGER NOT NULL DEFAULT 1 CHECK (cantidad > 0),
    PRIMARY KEY (id_sala, id_equipamiento)
);

CREATE INDEX IF NOT EXISTS ix_sala_equipamiento_equipo ON sala_equipamiento (id_equipamiento);

-- ---------------------------------------------------------------------
-- 12. RESERVAS DE SALA
-- Solo se registra y calcula el monto (no hay pagos reales).
-- El precio por hora se guarda en el momento de reservar, para que un
-- cambio de precio posterior no altere reservas anteriores.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reservas_sala (
    id_reserva_sala      SERIAL PRIMARY KEY,
    id_sala              INTEGER       NOT NULL REFERENCES salas(id_sala),
    id_usuario           INTEGER       NOT NULL REFERENCES usuarios(id_usuario),
    fecha                DATE          NOT NULL,
    hora_inicio          TIME          NOT NULL,
    hora_fin             TIME          NOT NULL,
    precio_hora_aplicado NUMERIC(10,2) NOT NULL CHECK (precio_hora_aplicado >= 0),
    -- Se calcula sola: horas reservadas × precio por hora
    monto_total          NUMERIC(10,2) GENERATED ALWAYS AS (
        ROUND((EXTRACT(EPOCH FROM (hora_fin - hora_inicio))::NUMERIC / 3600) * precio_hora_aplicado, 2)
    ) STORED,
    estado               VARCHAR(10)   NOT NULL DEFAULT 'CONFIRMADA'
        CHECK (estado IN ('CONFIRMADA', 'CANCELADA')),
    fecha_creacion       TIMESTAMP     NOT NULL DEFAULT NOW(),
    CHECK (hora_fin > hora_inicio),
    -- La base de datos impide que dos reservas confirmadas de la misma sala se crucen
    CONSTRAINT ex_reservas_sala_sin_cruce EXCLUDE USING gist (
        id_sala WITH =,
        tsrange(fecha + hora_inicio, fecha + hora_fin, '[)') WITH &&
    ) WHERE (estado = 'CONFIRMADA')
);

CREATE INDEX IF NOT EXISTS ix_reservas_sala_usuario ON reservas_sala (id_usuario);
CREATE INDEX IF NOT EXISTS ix_reservas_sala_fecha   ON reservas_sala (fecha);

-- ---------------------------------------------------------------------
-- 13. ESPACIOS PARA EVENTOS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS espacios_evento (
    id_espacio      SERIAL PRIMARY KEY,
    nombre          VARCHAR(80)   NOT NULL UNIQUE,
    descripcion     VARCHAR(300),
    capacidad       INTEGER       NOT NULL CHECK (capacidad > 0),
    ubicacion       VARCHAR(150)  NOT NULL,
    precio_evento   NUMERIC(10,2) NOT NULL CHECK (precio_evento >= 0),   -- precio por evento (Bs)
    caracteristicas TEXT[]        NOT NULL DEFAULT '{}',
    activo          BOOLEAN       NOT NULL DEFAULT TRUE,
    fecha_creacion  TIMESTAMP     NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- 14. EVENTOS (los crea un organizador)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS eventos (
    id_evento      SERIAL PRIMARY KEY,
    id_organizador INTEGER      NOT NULL REFERENCES usuarios(id_usuario),
    nombre         VARCHAR(100) NOT NULL,
    descripcion    VARCHAR(500),
    fecha_evento   DATE         NOT NULL,
    hora_inicio    TIME         NOT NULL,
    hora_fin       TIME         NOT NULL,
    estado         VARCHAR(10)  NOT NULL DEFAULT 'PROGRAMADO'
        CHECK (estado IN ('PROGRAMADO', 'CANCELADO')),
    activo         BOOLEAN      NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMP    NOT NULL DEFAULT NOW(),
    CHECK (hora_fin > hora_inicio)
);

CREATE INDEX IF NOT EXISTS ix_eventos_organizador ON eventos (id_organizador);
CREATE INDEX IF NOT EXISTS ix_eventos_fecha       ON eventos (fecha_evento);

-- ---------------------------------------------------------------------
-- 15. RESERVAS DE ESPACIO PARA EVENTO
-- Asocia un evento con el espacio donde se realizará.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reservas_evento (
    id_reserva_evento SERIAL PRIMARY KEY,
    id_espacio        INTEGER       NOT NULL REFERENCES espacios_evento(id_espacio),
    id_evento         INTEGER       NOT NULL REFERENCES eventos(id_evento),
    fecha             DATE          NOT NULL,
    hora_inicio       TIME          NOT NULL,
    hora_fin          TIME          NOT NULL,
    monto_total       NUMERIC(10,2) NOT NULL CHECK (monto_total >= 0),   -- precio del espacio al reservar
    estado            VARCHAR(10)   NOT NULL DEFAULT 'CONFIRMADA'
        CHECK (estado IN ('CONFIRMADA', 'CANCELADA')),
    fecha_creacion    TIMESTAMP     NOT NULL DEFAULT NOW(),
    CHECK (hora_fin > hora_inicio),
    -- Dos eventos no pueden usar el mismo espacio al mismo tiempo
    CONSTRAINT ex_reservas_evento_sin_cruce EXCLUDE USING gist (
        id_espacio WITH =,
        tsrange(fecha + hora_inicio, fecha + hora_fin, '[)') WITH &&
    ) WHERE (estado = 'CONFIRMADA')
);

-- Un evento tiene como máximo un espacio confirmado
CREATE UNIQUE INDEX IF NOT EXISTS ux_reservas_evento_unica
    ON reservas_evento (id_evento) WHERE estado = 'CONFIRMADA';

-- ---------------------------------------------------------------------
-- 16. CONTRATACIONES (un evento contrata a una agrupación)
-- Solo se registran los montos; la comisión de StageUp es del 10 % por defecto.
-- La comisión y lo que recibe la agrupación se calculan solos:
--   monto acordado Bs 1000 -> comisión Bs 100 -> agrupación recibe Bs 900
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contrataciones (
    id_contratacion     SERIAL PRIMARY KEY,
    id_evento           INTEGER       NOT NULL REFERENCES eventos(id_evento),
    id_agrupacion       INTEGER       NOT NULL REFERENCES agrupaciones(id_agrupacion),
    monto_acordado      NUMERIC(10,2) NOT NULL CHECK (monto_acordado > 0),
    porcentaje_comision NUMERIC(5,2)  NOT NULL DEFAULT 10.00
        CHECK (porcentaje_comision BETWEEN 0 AND 100),
    monto_comision      NUMERIC(10,2) GENERATED ALWAYS AS (
        ROUND(monto_acordado * porcentaje_comision / 100, 2)
    ) STORED,
    monto_agrupacion    NUMERIC(10,2) GENERATED ALWAYS AS (
        monto_acordado - ROUND(monto_acordado * porcentaje_comision / 100, 2)
    ) STORED,
    estado              VARCHAR(10)   NOT NULL DEFAULT 'PENDIENTE'
        CHECK (estado IN ('PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'CANCELADA', 'COMPLETADA')),
    fecha_creacion      TIMESTAMP     NOT NULL DEFAULT NOW(),
    fecha_actualizacion TIMESTAMP     NOT NULL DEFAULT NOW()
);

-- No se puede contratar dos veces a la misma agrupación para el mismo evento (mientras siga vigente)
CREATE UNIQUE INDEX IF NOT EXISTS ux_contrataciones_vigente
    ON contrataciones (id_evento, id_agrupacion) WHERE estado IN ('PENDIENTE', 'ACEPTADA');
CREATE INDEX IF NOT EXISTS ix_contrataciones_agrupacion ON contrataciones (id_agrupacion);

-- ---------------------------------------------------------------------
-- 16b. CLIENTES, SOLISTAS Y SOLICITUDES (idéntico a migracion_v2_clientes_solistas.sql)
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

-- ---------------------------------------------------------------------
-- 16c. TELÉFONO / WHATSAPP DE LOS MÚSICOS (idéntico a migracion_v3_telefonos.sql)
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

-- ---------------------------------------------------------------------
-- 17. DATOS INICIALES DEL CATÁLOGO (equipos, salas y espacios de ejemplo)
-- El administrador podrá cambiarlos. Se pueden ejecutar varias veces sin duplicar.
-- ---------------------------------------------------------------------
INSERT INTO equipamiento (nombre, descripcion) VALUES
    ('Batería',                   'Batería acústica completa'),
    ('Amplificador de guitarra',  'Amplificador para guitarra eléctrica'),
    ('Amplificador de bajo',      'Amplificador para bajo eléctrico'),
    ('Micrófono',                 'Micrófono con pie'),
    ('Piano digital',             'Piano digital de 88 teclas'),
    ('Teclado',                   'Teclado sintetizador'),
    ('Consola de sonido',         'Mesa de mezcla'),
    ('Parlantes de monitoreo',    'Monitores de estudio'),
    ('Sillas y atriles',          'Sillas y atriles para partituras')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO salas (nombre, descripcion, precio_hora, capacidad) VALUES
    ('Sala Rock',     'Ideal para bandas eléctricas: buen volumen y aislamiento.',               60, 8),
    ('Sala Acústica', 'Espacio íntimo para ensayos acústicos y de voces.',                       40, 5),
    ('Sala Pro',      'La más amplia: para agrupaciones grandes y grabaciones simples.',         90, 12)
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO sala_equipamiento (id_sala, id_equipamiento, cantidad)
SELECT s.id_sala, e.id_equipamiento, x.cantidad
FROM (VALUES
    ('Sala Rock',     'Batería',                  1),
    ('Sala Rock',     'Amplificador de guitarra', 2),
    ('Sala Rock',     'Amplificador de bajo',     1),
    ('Sala Rock',     'Micrófono',                3),
    ('Sala Acústica', 'Piano digital',            1),
    ('Sala Acústica', 'Micrófono',                2),
    ('Sala Acústica', 'Sillas y atriles',         1),
    ('Sala Pro',      'Batería',                  1),
    ('Sala Pro',      'Consola de sonido',        1),
    ('Sala Pro',      'Micrófono',                4),
    ('Sala Pro',      'Teclado',                  1),
    ('Sala Pro',      'Parlantes de monitoreo',   1)
) AS x(sala, equipo, cantidad)
JOIN salas s       ON s.nombre = x.sala
JOIN equipamiento e ON e.nombre = x.equipo
ON CONFLICT (id_sala, id_equipamiento) DO NOTHING;

INSERT INTO espacios_evento (nombre, descripcion, capacidad, ubicacion, precio_evento, caracteristicas) VALUES
    ('Patio Cultural',  'Patio abierto para conciertos y ferias.',        120, 'Patio abierto de la sede',      800,
        ARRAY['Al aire libre', 'Escenario pequeño', 'Iluminación básica']),
    ('Salón Escenario', 'Salón techado con escenario amplio.',            250, 'Planta principal de la sede',  1500,
        ARRAY['Techado', 'Escenario amplio', 'Sistema de sonido', 'Camerinos']),
    ('Terraza Lounge',  'Terraza íntima, ideal para formato acústico.',    80, 'Terraza superior de la sede',   600,
        ARRAY['Semicubierta', 'Ambiente íntimo', 'Ideal para formato acústico'])
ON CONFLICT (nombre) DO NOTHING;

-- ---------------------------------------------------------------------
-- Verificación rápida: tablas creadas y roles
-- ---------------------------------------------------------------------
SELECT table_name AS tabla
FROM information_schema.tables
WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
ORDER BY table_name;

SELECT id_rol, nombre FROM roles ORDER BY id_rol;
