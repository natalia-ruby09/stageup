-- Quita TODOS los datos de demostración (cuentas @demo.stageup.local, marcas [DEMO] y reservas/contrataciones es_demo).
-- No toca nada de lo que hayas creado tú.
BEGIN;
DELETE FROM solicitudes_evento
 WHERE id_evento IN (SELECT id_evento FROM eventos WHERE descripcion LIKE '[DEMO]%')
    OR id_musico IN (SELECT id_musico FROM musicos WHERE descripcion LIKE '[DEMO]%');
DELETE FROM contrataciones WHERE es_demo
    OR id_evento IN (SELECT id_evento FROM eventos WHERE descripcion LIKE '[DEMO]%')
    OR id_musico IN (SELECT id_musico FROM musicos WHERE descripcion LIKE '[DEMO]%')
    OR id_agrupacion IN (SELECT id_agrupacion FROM agrupaciones WHERE descripcion LIKE '[DEMO]%');
DELETE FROM reservas_evento WHERE es_demo
    OR id_evento IN (SELECT id_evento FROM eventos WHERE descripcion LIKE '[DEMO]%');
DELETE FROM reservas_sala WHERE es_demo;
DELETE FROM eventos WHERE descripcion LIKE '[DEMO]%';
DELETE FROM invitaciones
 WHERE id_agrupacion IN (SELECT id_agrupacion FROM agrupaciones WHERE descripcion LIKE '[DEMO]%')
    OR id_musico_invitado IN (SELECT id_musico FROM musicos WHERE descripcion LIKE '[DEMO]%')
    OR id_musico_remitente IN (SELECT id_musico FROM musicos WHERE descripcion LIKE '[DEMO]%');
DELETE FROM integrantes
 WHERE id_agrupacion IN (SELECT id_agrupacion FROM agrupaciones WHERE descripcion LIKE '[DEMO]%')
    OR id_musico IN (SELECT id_musico FROM musicos WHERE descripcion LIKE '[DEMO]%');
DELETE FROM agrupaciones WHERE descripcion LIKE '[DEMO]%';
DELETE FROM musicos WHERE descripcion LIKE '[DEMO]%';
DELETE FROM log_accesos WHERE id_usuario IN (SELECT id_usuario FROM usuarios WHERE correo LIKE '%@demo.stageup.local');
DELETE FROM usuarios WHERE correo LIKE '%@demo.stageup.local';
COMMIT;
