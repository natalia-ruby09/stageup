-- ---------------------------------------------------------------------
-- DATOS DE DEMOSTRACIÓN (opcional) - TODO ES FICTICIO
--   * 18 músicos (12 instrumentistas y 6 cantantes/solistas), 5 bandas, 4 clientes
--   * 12 eventos (8 pasados y 4 próximos) con su espacio, artistas contratados y solicitudes
--   * 37 reservas de salas de ensayo
--   * Con esto el panel de ingresos y las gráficas se ven completos.
-- Todo se identifica con el correo @demo.stageup.local o la marca [DEMO] y las reservas/contrataciones
-- llevan es_demo = TRUE: el panel de Estadísticas puede mostrarlas o dejarlas fuera ("solo reales").
-- Las cuentas demo NO permiten iniciar sesión (su contraseña es aleatoria y desconocida).
-- Orden: stageup_bd.sql (o migracion_v2_clientes_solistas.sql) y luego este archivo.
-- Se puede ejecutar varias veces: si ya está cargado, no hace nada. Para quitarlo: quitar_datos_demo.sql
-- ---------------------------------------------------------------------
DO $demo$
DECLARE
    v_hash        CONSTANT TEXT := '$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C';
    v_rol_musico  INTEGER := (SELECT id_rol FROM roles WHERE nombre = 'MUSICO');
    v_rol_cliente INTEGER := (SELECT id_rol FROM roles WHERE nombre = 'CLIENTE');
    v_rol_admin   INTEGER := (SELECT id_rol FROM roles WHERE nombre = 'ADMINISTRADOR');
    v_org         INTEGER;
BEGIN
    IF EXISTS (SELECT 1 FROM usuarios WHERE correo = 'produccion@demo.stageup.local') THEN
        RAISE NOTICE 'Los datos de demostración ya estaban cargados: no se hizo nada.';
        RETURN;
    END IF;
    IF v_rol_cliente IS NULL THEN
        RAISE EXCEPTION 'Falta el rol CLIENTE: ejecuta antes migracion_v2_clientes_solistas.sql';
    END IF;

    -- Quien "organiza" los eventos de demostración
    INSERT INTO usuarios (id_rol, nombre, apellido, correo, contrasena_hash)
    VALUES (v_rol_admin, 'Producciones', 'StageUp', 'produccion@demo.stageup.local', v_hash)
    RETURNING id_usuario INTO v_org;

    -- Clientes de demostración (los que reservan salas)
    INSERT INTO usuarios (id_rol, nombre, apellido, correo, contrasena_hash)
    SELECT v_rol_cliente, n, a,
           lower(translate(n || '.' || a, 'áéíóúÁÉÍÓÚñ', 'aeiouAEIOUn')) || '@demo.stageup.local', v_hash
    FROM (VALUES ('Carla', 'Soria'), ('Pablo', 'Ríos'), ('Elena', 'Nina'), ('Tomás', 'Aguilar')) AS c(n, a);

    -- Músicos y cantantes solistas
    CREATE TEMP TABLE tmp_musicos ON COMMIT DROP AS
    SELECT nombre, apellido,
           lower(translate(nombre || '.' || apellido, 'áéíóúÁÉÍÓÚñ', 'aeiouAEIOUn')) || '@demo.stageup.local' AS correo,
           instrumento, genero, nivel, pres, disp
    FROM (VALUES
        ('Lucía',   'Mamani',    'Guitarra',  'Rock',        'AVANZADO',     35,  'Fines de semana'),
        ('Diego',   'Quispe',    'Charango',  'Folklore',    'PROFESIONAL',  120, 'Viernes y sábados por la noche'),
        ('Camila',  'Rojas',     'Voz',       'Pop',         'INTERMEDIO',   18,  'Tardes entre semana'),
        ('Marco',   'Condori',   'Batería',   'Metal',       'AVANZADO',     42,  'Sábados'),
        ('Valeria', 'Flores',    'Violín',    'Clásica',     'PROFESIONAL',  90,  'Mañanas'),
        ('Andrés',  'Choque',    'Bajo',      'Reggae',      'INTERMEDIO',   15,  'Domingos'),
        ('Sofía',   'Vargas',    'Piano',     'Jazz',        'AVANZADO',     50,  'Noches de jueves a sábado'),
        ('Rodrigo', 'Huanca',    'Zampoña',   'Folklore',    'AVANZADO',     60,  'Fines de semana'),
        ('Paula',   'Aliaga',    'Teclado',   'Electrónica', 'PRINCIPIANTE', 3,   'Tardes'),
        ('Javier',  'Limachi',   'Saxofón',   'Blues',       'INTERMEDIO',   22,  'Viernes por la noche'),
        ('Daniela', 'Torrez',    'Trompeta',  'Cumbia',      'INTERMEDIO',   27,  'Sábados y domingos'),
        ('Mateo',   'Gutiérrez', 'Guitarra',  'Blues',       'PRINCIPIANTE', 2,   'Cualquier día después de las 18:00'),
        ('Mariana', 'Cussi',     'Voz',       'Pop',         'PROFESIONAL',  80,  'Fines de semana y feriados'),
        ('Fabián',  'Ticona',    'Voz',       'Folklore',    'AVANZADO',     55,  'Viernes y sábados'),
        ('Lorena',  'Mendoza',   'Voz',       'Balada',      'PROFESIONAL',  95,  'Noches de fin de semana'),
        ('Gonzalo', 'Paredes',   'Voz',       'Rock',        'INTERMEDIO',   20,  'Sábados'),
        ('Ximena',  'Calle',     'Voz',       'Jazz',        'AVANZADO',     44,  'Jueves a sábado por la noche'),
        ('Joaquín', 'Apaza',     'Guitarra',  'Cantautor',   'AVANZADO',     38,  'Tardes y fines de semana')
    ) AS t(nombre, apellido, instrumento, genero, nivel, pres, disp);

    INSERT INTO usuarios (id_rol, nombre, apellido, correo, contrasena_hash)
    SELECT v_rol_musico, nombre, apellido, correo, v_hash FROM tmp_musicos;

    INSERT INTO musicos (id_usuario, instrumento, genero_musical, nivel_experiencia, numero_presentaciones, disponibilidad, descripcion)
    SELECT u.id_usuario, t.instrumento, t.genero, t.nivel, t.pres, t.disp,
           '[DEMO] Perfil de demostración, no es un músico real.'
    FROM tmp_musicos t JOIN usuarios u ON u.correo = t.correo;

    -- Bandas (agrupaciones) con su líder
    CREATE TEMP TABLE tmp_bandas ON COMMIT DROP AS
    SELECT * FROM (VALUES
        ('Los Andes del Sur',      'Folklore', 'Música andina con charango, zampoña y mucha tradición.',      'diego.quispe@demo.stageup.local'),
        ('Eco Urbano',             'Rock',     'Rock alternativo con letras de la ciudad.',                   'lucia.mamani@demo.stageup.local'),
        ('Jazz Nocturno',          'Jazz',     'Jazz de cámara para noches tranquilas.',                      'sofia.vargas@demo.stageup.local'),
        ('Ritmo Tropical',         'Cumbia',   'Cumbia bailable para cualquier fiesta.',                      'daniela.torrez@demo.stageup.local'),
        ('Cuerdas del Altiplano',  'Clásica',  'Cuerdas y voz con repertorio clásico y andino.',              'valeria.flores@demo.stageup.local')
    ) AS t(nombre, genero, descripcion, lider);

    INSERT INTO agrupaciones (id_musico_creador, nombre, genero_musical, descripcion)
    SELECT m.id_musico, b.nombre, b.genero, '[DEMO] ' || b.descripcion
    FROM tmp_bandas b
    JOIN usuarios u ON u.correo = b.lider
    JOIN musicos m ON m.id_usuario = u.id_usuario;

    INSERT INTO integrantes (id_agrupacion, id_musico, es_lider)
    SELECT a.id_agrupacion, m.id_musico, (x.correo = b.lider)
    FROM (VALUES
        ('Los Andes del Sur',     'diego.quispe@demo.stageup.local'),
        ('Los Andes del Sur',     'rodrigo.huanca@demo.stageup.local'),
        ('Eco Urbano',            'lucia.mamani@demo.stageup.local'),
        ('Eco Urbano',            'marco.condori@demo.stageup.local'),
        ('Eco Urbano',            'andres.choque@demo.stageup.local'),
        ('Jazz Nocturno',         'sofia.vargas@demo.stageup.local'),
        ('Jazz Nocturno',         'javier.limachi@demo.stageup.local'),
        ('Ritmo Tropical',        'daniela.torrez@demo.stageup.local'),
        ('Ritmo Tropical',        'mateo.gutierrez@demo.stageup.local'),
        ('Ritmo Tropical',        'paula.aliaga@demo.stageup.local'),
        ('Cuerdas del Altiplano', 'valeria.flores@demo.stageup.local'),
        ('Cuerdas del Altiplano', 'camila.rojas@demo.stageup.local')
    ) AS x(banda, correo)
    JOIN tmp_bandas b ON b.nombre = x.banda
    JOIN agrupaciones a ON a.nombre = x.banda AND a.descripcion LIKE '[DEMO]%'
    JOIN usuarios u ON u.correo = x.correo
    JOIN musicos m ON m.id_usuario = u.id_usuario;

    -- Eventos: 8 pasados y 4 próximos (las fechas se calculan desde hoy)
    CREATE TEMP TABLE tmp_eventos ON COMMIT DROP AS
    SELECT * FROM (VALUES
        ('Noche de Folklore Paceño',           'Una noche con lo mejor del folklore andino.',          -150, 'Patio Cultural',  '19:00', '23:00'),
        ('Festival Rock Urbano',               'Bandas de rock de la ciudad en un solo escenario.',    -125, 'Salón Escenario', '18:00', '23:00'),
        ('Jazz bajo las Estrellas',            'Jazz en vivo en un ambiente íntimo.',                  -100, 'Terraza Lounge',  '20:00', '23:00'),
        ('Tarde de Cumbia y Sabor',            'Cumbia para bailar toda la tarde.',                     -75, 'Patio Cultural',  '15:00', '20:00'),
        ('Acústicos de Primavera',             'Voces y guitarras en formato acústico.',                -55, 'Terraza Lounge',  '19:00', '22:00'),
        ('Gran Noche Latina',                  'Ritmos latinos con bandas y solistas invitados.',       -35, 'Salón Escenario', '20:00', '00:30'),
        ('Voces de La Paz',                    'Un encuentro de cantantes solistas.',                   -20, 'Terraza Lounge',  '19:00', '22:30'),
        ('Festival de Bandas Universitarias',  'Escenario abierto para bandas jóvenes.',                 -8, 'Salón Escenario', '17:00', '22:00'),
        ('Navidad en el Escenario',            'Concierto navideño con artistas invitados.',             7, 'Salón Escenario', '19:00', '22:30'),
        ('Noche de Cantautores',               'Canciones propias en formato íntimo.',                  14, 'Terraza Lounge',  '20:00', '23:00'),
        ('Festival de Fin de Año',             'Despedimos el año con música en vivo.',                 28, 'Patio Cultural',  '18:00', '23:30'),
        ('Fiesta de Carnaval Paceño',          'Folklore, cumbia y rock para recibir el carnaval.',     45, 'Salón Escenario', '18:00', '23:00')
    ) AS t(nombre, descripcion, dias, espacio, hi, hf);

    INSERT INTO eventos (id_organizador, nombre, descripcion, fecha_evento, hora_inicio, hora_fin)
    SELECT v_org, nombre, '[DEMO] ' || descripcion, CURRENT_DATE + dias, hi::time,
           CASE WHEN hf::time > hi::time THEN hf::time ELSE '23:59'::time END
    FROM tmp_eventos;

    INSERT INTO reservas_evento (id_espacio, id_evento, fecha, hora_inicio, hora_fin, monto_total, es_demo)
    SELECT es.id_espacio, e.id_evento, e.fecha_evento, e.hora_inicio, e.hora_fin, es.precio_evento, TRUE
    FROM tmp_eventos t
    JOIN eventos e ON e.nombre = t.nombre AND e.id_organizador = v_org
    JOIN espacios_evento es ON es.nombre = t.espacio AND es.activo;

    -- Artistas contratados (bandas y solistas) y propuestas pendientes
    CREATE TEMP TABLE tmp_contr ON COMMIT DROP AS
    SELECT * FROM (VALUES
        ('Noche de Folklore Paceño',          'BANDA',   'Los Andes del Sur',        1800, 'COMPLETADA'),
        ('Noche de Folklore Paceño',          'SOLISTA', 'Fabián Ticona',             600, 'COMPLETADA'),
        ('Festival Rock Urbano',              'BANDA',   'Eco Urbano',               2200, 'COMPLETADA'),
        ('Festival Rock Urbano',              'SOLISTA', 'Gonzalo Paredes',           500, 'COMPLETADA'),
        ('Jazz bajo las Estrellas',           'BANDA',   'Jazz Nocturno',            1500, 'COMPLETADA'),
        ('Jazz bajo las Estrellas',           'SOLISTA', 'Ximena Calle',              700, 'COMPLETADA'),
        ('Tarde de Cumbia y Sabor',           'BANDA',   'Ritmo Tropical',           2000, 'COMPLETADA'),
        ('Acústicos de Primavera',            'SOLISTA', 'Joaquín Apaza',             650, 'COMPLETADA'),
        ('Acústicos de Primavera',            'SOLISTA', 'Mariana Cussi',             900, 'COMPLETADA'),
        ('Gran Noche Latina',                 'BANDA',   'Ritmo Tropical',           2500, 'COMPLETADA'),
        ('Gran Noche Latina',                 'BANDA',   'Los Andes del Sur',        1900, 'COMPLETADA'),
        ('Gran Noche Latina',                 'SOLISTA', 'Lorena Mendoza',           1200, 'COMPLETADA'),
        ('Voces de La Paz',                   'SOLISTA', 'Mariana Cussi',             950, 'COMPLETADA'),
        ('Voces de La Paz',                   'SOLISTA', 'Lorena Mendoza',           1100, 'COMPLETADA'),
        ('Voces de La Paz',                   'SOLISTA', 'Fabián Ticona',             700, 'COMPLETADA'),
        ('Festival de Bandas Universitarias', 'BANDA',   'Eco Urbano',               1400, 'COMPLETADA'),
        ('Festival de Bandas Universitarias', 'BANDA',   'Cuerdas del Altiplano',    1300, 'COMPLETADA'),
        ('Navidad en el Escenario',           'BANDA',   'Cuerdas del Altiplano',    1800, 'ACEPTADA'),
        ('Navidad en el Escenario',           'SOLISTA', 'Lorena Mendoza',           1300, 'ACEPTADA'),
        ('Navidad en el Escenario',           'BANDA',   'Jazz Nocturno',            1600, 'PENDIENTE'),
        ('Noche de Cantautores',              'SOLISTA', 'Joaquín Apaza',             700, 'ACEPTADA'),
        ('Noche de Cantautores',              'SOLISTA', 'Ximena Calle',              800, 'PENDIENTE'),
        ('Festival de Fin de Año',            'BANDA',   'Ritmo Tropical',           2400, 'ACEPTADA'),
        ('Festival de Fin de Año',            'BANDA',   'Eco Urbano',               2100, 'ACEPTADA'),
        ('Fiesta de Carnaval Paceño',         'BANDA',   'Los Andes del Sur',        2000, 'ACEPTADA')
    ) AS t(evento, tipo, artista, monto, estado);

    INSERT INTO contrataciones (id_evento, id_agrupacion, id_musico, monto_acordado, estado, es_demo)
    SELECT e.id_evento, a.id_agrupacion, NULL, c.monto, c.estado, TRUE
    FROM tmp_contr c
    JOIN eventos e ON e.nombre = c.evento AND e.id_organizador = v_org
    JOIN agrupaciones a ON a.nombre = c.artista AND a.descripcion LIKE '[DEMO]%'
    WHERE c.tipo = 'BANDA';

    INSERT INTO contrataciones (id_evento, id_agrupacion, id_musico, monto_acordado, estado, es_demo)
    SELECT e.id_evento, NULL, m.id_musico, c.monto, c.estado, TRUE
    FROM tmp_contr c
    JOIN eventos e ON e.nombre = c.evento AND e.id_organizador = v_org
    JOIN usuarios u ON u.nombre || ' ' || u.apellido = c.artista AND u.correo LIKE '%@demo.stageup.local'
    JOIN musicos m ON m.id_usuario = u.id_usuario
    WHERE c.tipo = 'SOLISTA';

    -- Solicitudes de artistas para presentarse en los próximos eventos
    CREATE TEMP TABLE tmp_sol ON COMMIT DROP AS
    SELECT * FROM (VALUES
        ('Navidad en el Escenario',   'BANDA',   'Eco Urbano',    'Tenemos repertorio navideño en versión rock.',        1200, 'PENDIENTE'),
        ('Noche de Cantautores',      'SOLISTA', 'Gonzalo Paredes', 'Me gustaría presentar mis canciones propias.',     400,  'PENDIENTE'),
        ('Festival de Fin de Año',    'SOLISTA', 'Ximena Calle',  'Puedo abrir la noche con un set de jazz.',            600,  'PENDIENTE'),
        ('Fiesta de Carnaval Paceño', 'BANDA',   'Ritmo Tropical', 'La cumbia no puede faltar en el carnaval.',          NULL, 'PENDIENTE'),
        ('Noche de Cantautores',      'SOLISTA', 'Mariana Cussi',  'Puedo hacer un set acústico de 40 minutos.',         500,  'RECHAZADA')
    ) AS t(evento, tipo, artista, mensaje, monto, estado);

    INSERT INTO solicitudes_evento (id_evento, id_musico, id_agrupacion, mensaje, monto_propuesto, estado, fecha_respuesta)
    SELECT e.id_evento, a.id_musico_creador, a.id_agrupacion, s.mensaje, s.monto, s.estado,
           CASE WHEN s.estado = 'PENDIENTE' THEN NULL ELSE NOW() END
    FROM tmp_sol s
    JOIN eventos e ON e.nombre = s.evento AND e.id_organizador = v_org
    JOIN agrupaciones a ON a.nombre = s.artista AND a.descripcion LIKE '[DEMO]%'
    WHERE s.tipo = 'BANDA';

    INSERT INTO solicitudes_evento (id_evento, id_musico, id_agrupacion, mensaje, monto_propuesto, estado, fecha_respuesta)
    SELECT e.id_evento, m.id_musico, NULL, s.mensaje, s.monto, s.estado,
           CASE WHEN s.estado = 'PENDIENTE' THEN NULL ELSE NOW() END
    FROM tmp_sol s
    JOIN eventos e ON e.nombre = s.evento AND e.id_organizador = v_org
    JOIN usuarios u ON u.nombre || ' ' || u.apellido = s.artista AND u.correo LIKE '%@demo.stageup.local'
    JOIN musicos m ON m.id_usuario = u.id_usuario
    WHERE s.tipo = 'SOLISTA';

    -- Reservas de salas de ensayo: una por día distinto, así nunca se cruzan
    INSERT INTO reservas_sala (id_sala, id_usuario, fecha, hora_inicio, hora_fin, precio_hora_aplicado, estado, es_demo)
    SELECT s.id_sala, c.id_usuario, CURRENT_DATE - g * 5,
           make_time(10 + (abs(g) % 5) * 2, 0, 0),
           make_time(12 + (abs(g) % 5) * 2 + (abs(g) % 2), 0, 0),
           s.precio_hora,
           CASE WHEN g > 0 AND g % 11 = 0 THEN 'CANCELADA' ELSE 'CONFIRMADA' END,
           TRUE
    FROM generate_series(-3, 34) AS g
    JOIN LATERAL (SELECT id_sala, precio_hora FROM salas WHERE activo ORDER BY id_sala OFFSET (abs(g) % 3) LIMIT 1) s ON TRUE
    JOIN LATERAL (SELECT id_usuario FROM usuarios
                   WHERE id_rol = v_rol_cliente AND correo LIKE '%@demo.stageup.local'
                   ORDER BY id_usuario OFFSET (abs(g) % 4) LIMIT 1) c ON TRUE
    WHERE g <> 0;

    -- Teléfonos ficticios (no son de personas reales)
    UPDATE musicos SET telefono = '7' || lpad((1000000 + id_musico)::text, 7, '0')
     WHERE descripcion LIKE '[DEMO]%' AND telefono IS NULL;

    RAISE NOTICE 'Datos de demostración cargados correctamente.';
END
$demo$;
