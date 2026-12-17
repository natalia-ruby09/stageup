BEGIN;
TRUNCATE TABLE public.roles, public.usuarios, public.musicos, public.agrupaciones, public.eventos, public.contrataciones, public.equipamiento, public.espacios_evento, public.integrantes, public.invitaciones, public.log_accesos, public.recuperacion_contrasena, public.reservas_evento, public.salas, public.reservas_sala, public.sala_equipamiento, public.solicitudes_evento RESTART IDENTITY CASCADE;
--
-- PostgreSQL database dump
--


-- Dumped from database version 18.4
-- Dumped by pg_dump version 18.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.roles (id_rol, nombre, descripcion, activo) FROM stdin;
1	MUSICO	Crea su perfil musical, busca mÃƒÂºsicos y forma agrupaciones	t
3	ADMINISTRADOR	Gestiona toda la plataforma	t
2	CLIENTE	Ve los eventos y los artistas que se presentarÃƒÆ’Ã‚Â¡n; reserva salas de ensayo	t
\.


--
-- Data for Name: usuarios; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.usuarios (id_usuario, id_rol, nombre, apellido, correo, contrasena_hash, intentos_fallidos, bloqueado_hasta, activo, fecha_registro) FROM stdin;
2	2	nat	river	nataliaruby72@gmail.com	$2b$10$jJf8it7C3J3DKTPy.kNFTuRDrPT3b2kcnFe7KzzAcPhgQtexd25qu	0	\N	t	2026-12-07 01:17:32.725732
1	1	Ruby	Rivera	nanby30@gmail.com	$2b$10$fwOtdJ/dr4ZQ.7A4NaBgKOsb4mJ6iSjUqAK5vaWitrj1ucAqms6Ku	0	\N	t	2026-12-01 23:30:57.992261
3	3	Producciones	StageUp	produccion@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
4	2	Carla	Soria	carla.soria@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
5	2	Pablo	RÃƒÂ­os	pablo.rios@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
6	2	Elena	Nina	elena.nina@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
7	2	TomÃƒÂ¡s	Aguilar	tomas.aguilar@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
8	1	LucÃƒÂ­a	Mamani	lucia.mamani@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
9	1	Diego	Quispe	diego.quispe@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
10	1	Camila	Rojas	camila.rojas@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
11	1	Marco	Condori	marco.condori@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
12	1	Valeria	Flores	valeria.flores@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
13	1	AndrÃƒÂ©s	Choque	andres.choque@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
14	1	SofÃƒÂ­a	Vargas	sofia.vargas@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
15	1	Rodrigo	Huanca	rodrigo.huanca@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
16	1	Paula	Aliaga	paula.aliaga@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
17	1	Javier	Limachi	javier.limachi@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
18	1	Daniela	Torrez	daniela.torrez@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
19	1	Mateo	GutiÃƒÂ©rrez	mateo.gutierrez@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
20	1	Mariana	Cussi	mariana.cussi@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
21	1	FabiÃƒÂ¡n	Ticona	fabian.ticona@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
22	1	Lorena	Mendoza	lorena.mendoza@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
23	1	Gonzalo	Paredes	gonzalo.paredes@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
24	1	Ximena	Calle	ximena.calle@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
25	1	JoaquÃƒÂ­n	Apaza	joaquin.apaza@demo.stageup.local	$2b$10$3sfrNx4MRxkebYbqm8Njw.pWSclQr.GmRo9ZH2e2piSJk4PH4iy8C	0	\N	t	2026-12-14 22:01:20.835515
26	2	stella	newman	stella@gmail.com	$2b$10$HFAgKNPKT0I1.KHeqb5eGe1KHM4vS2/3F3mHxYP46GEYaYe/kbHZu	0	\N	t	2026-12-14 22:18:32.143157
\.


--
-- Data for Name: musicos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.musicos (id_musico, id_usuario, instrumento, genero_musical, nivel_experiencia, numero_presentaciones, disponibilidad, descripcion, activo, fecha_creacion, telefono) FROM stdin;
1	1	Guitarra,voz	Rock	INTERMEDIO	3	fines de semana	mi primera presentacion fue en un aniversario	t	2026-12-02 00:11:57.333463	\N
2	8	Guitarra	Rock	AVANZADO	35	Fines de semana	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000002
3	9	Charango	Folklore	PROFESIONAL	120	Viernes y sÃƒÂ¡bados por la noche	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000003
4	10	Voz	Pop	INTERMEDIO	18	Tardes entre semana	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000004
5	11	BaterÃƒÂ­a	Metal	AVANZADO	42	SÃƒÂ¡bados	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000005
6	12	ViolÃƒÂ­n	ClÃƒÂ¡sica	PROFESIONAL	90	MaÃƒÂ±anas	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000006
7	13	Bajo	Reggae	INTERMEDIO	15	Domingos	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000007
8	14	Piano	Jazz	AVANZADO	50	Noches de jueves a sÃƒÂ¡bado	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000008
9	15	ZampoÃƒÂ±a	Folklore	AVANZADO	60	Fines de semana	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000009
10	16	Teclado	ElectrÃƒÂ³nica	PRINCIPIANTE	3	Tardes	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000010
11	17	SaxofÃƒÂ³n	Blues	INTERMEDIO	22	Viernes por la noche	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000011
12	18	Trompeta	Cumbia	INTERMEDIO	27	SÃƒÂ¡bados y domingos	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000012
13	19	Guitarra	Blues	PRINCIPIANTE	2	Cualquier dÃƒÂ­a despuÃƒÂ©s de las 18:00	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000013
14	20	Voz	Pop	PROFESIONAL	80	Fines de semana y feriados	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000014
15	21	Voz	Folklore	AVANZADO	55	Viernes y sÃƒÂ¡bados	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000015
16	22	Voz	Balada	PROFESIONAL	95	Noches de fin de semana	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000016
17	23	Voz	Rock	INTERMEDIO	20	SÃƒÂ¡bados	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000017
18	24	Voz	Jazz	AVANZADO	44	Jueves a sÃƒÂ¡bado por la noche	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000018
19	25	Guitarra	Cantautor	AVANZADO	38	Tardes y fines de semana	[DEMO] Perfil de demostraciÃƒÂ³n, no es un mÃƒÂºsico real.	t	2026-12-14 22:01:20.835515	71000019
\.


--
-- Data for Name: agrupaciones; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.agrupaciones (id_agrupacion, id_musico_creador, nombre, genero_musical, descripcion, activo, fecha_creacion) FROM stdin;
1	1	WiÃƒÂ±ay	folklore boliviano	puro folklore boliviano	f	2026-12-02 19:59:00.076325
6	1	wiÃƒÂ±ayy	folklore boliviano	puro folkloreee	t	2026-12-02 21:18:07.833834
7	3	Los Andes del Sur	Folklore	[DEMO] MÃƒÂºsica andina con charango, zampoÃƒÂ±a y mucha tradiciÃƒÂ³n.	t	2026-12-14 22:01:20.835515
8	2	Eco Urbano	Rock	[DEMO] Rock alternativo con letras de la ciudad.	t	2026-12-14 22:01:20.835515
9	8	Jazz Nocturno	Jazz	[DEMO] Jazz de cÃƒÂ¡mara para noches tranquilas.	t	2026-12-14 22:01:20.835515
10	12	Ritmo Tropical	Cumbia	[DEMO] Cumbia bailable para cualquier fiesta.	t	2026-12-14 22:01:20.835515
11	6	Cuerdas del Altiplano	ClÃƒÂ¡sica	[DEMO] Cuerdas y voz con repertorio clÃƒÂ¡sico y andino.	t	2026-12-14 22:01:20.835515
\.


--
-- Data for Name: eventos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.eventos (id_evento, id_organizador, nombre, descripcion, fecha_evento, hora_inicio, hora_fin, estado, activo, fecha_creacion) FROM stdin;
1	2	monasterio	salon caÃƒÂ±ada	2026-12-25	18:00:00	22:00:00	PROGRAMADO	t	2026-12-10 22:32:37.423403
2	3	Noche de Folklore PaceÃƒÂ±o	[DEMO] Una noche con lo mejor del folklore andino.	2026-07-17	19:00:00	23:00:00	PROGRAMADO	t	2026-12-14 22:01:20.835515
3	3	Festival Rock Urbano	[DEMO] Bandas de rock de la ciudad en un solo escenario.	2026-08-11	18:00:00	23:00:00	PROGRAMADO	t	2026-12-14 22:01:20.835515
4	3	Jazz bajo las Estrellas	[DEMO] Jazz en vivo en un ambiente ÃƒÂ­ntimo.	2026-09-05	20:00:00	23:00:00	PROGRAMADO	t	2026-12-14 22:01:20.835515
5	3	Tarde de Cumbia y Sabor	[DEMO] Cumbia para bailar toda la tarde.	2026-09-30	15:00:00	20:00:00	PROGRAMADO	t	2026-12-14 22:01:20.835515
6	3	AcÃƒÂºsticos de Primavera	[DEMO] Voces y guitarras en formato acÃƒÂºstico.	2026-10-20	19:00:00	22:00:00	PROGRAMADO	t	2026-12-14 22:01:20.835515
7	3	Gran Noche Latina	[DEMO] Ritmos latinos con bandas y solistas invitados.	2026-11-09	20:00:00	23:59:00	PROGRAMADO	t	2026-12-14 22:01:20.835515
8	3	Voces de La Paz	[DEMO] Un encuentro de cantantes solistas.	2026-11-24	19:00:00	22:30:00	PROGRAMADO	t	2026-12-14 22:01:20.835515
9	3	Festival de Bandas Universitarias	[DEMO] Escenario abierto para bandas jÃƒÂ³venes.	2026-12-06	17:00:00	22:00:00	PROGRAMADO	t	2026-12-14 22:01:20.835515
10	3	Navidad en el Escenario	[DEMO] Concierto navideÃƒÂ±o con artistas invitados.	2026-12-21	19:00:00	22:30:00	PROGRAMADO	t	2026-12-14 22:01:20.835515
11	3	Noche de Cantautores	[DEMO] Canciones propias en formato ÃƒÂ­ntimo.	2026-12-28	20:00:00	23:00:00	PROGRAMADO	t	2026-12-14 22:01:20.835515
12	3	Festival de Fin de AÃƒÂ±o	[DEMO] Despedimos el aÃƒÂ±o con mÃƒÂºsica en vivo.	2027-01-11	18:00:00	23:30:00	PROGRAMADO	t	2026-12-14 22:01:20.835515
13	3	Fiesta de Carnaval PaceÃƒÂ±o	[DEMO] Folklore, cumbia y rock para recibir el carnaval.	2027-01-28	18:00:00	23:00:00	PROGRAMADO	t	2026-12-14 22:01:20.835515
\.


--
-- Data for Name: contrataciones; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.contrataciones (id_contratacion, id_evento, id_agrupacion, monto_acordado, porcentaje_comision, estado, fecha_creacion, fecha_actualizacion, id_musico, es_demo) FROM stdin;
1	2	7	1800.00	10.00	COMPLETADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	\N	t
2	3	8	2200.00	10.00	COMPLETADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	\N	t
3	4	9	1500.00	10.00	COMPLETADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	\N	t
4	5	10	2000.00	10.00	COMPLETADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	\N	t
5	7	10	2500.00	10.00	COMPLETADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	\N	t
6	7	7	1900.00	10.00	COMPLETADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	\N	t
7	9	8	1400.00	10.00	COMPLETADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	\N	t
8	9	11	1300.00	10.00	COMPLETADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	\N	t
9	10	11	1800.00	10.00	ACEPTADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	\N	t
10	10	9	1600.00	10.00	PENDIENTE	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	\N	t
11	12	10	2400.00	10.00	ACEPTADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	\N	t
12	12	8	2100.00	10.00	ACEPTADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	\N	t
13	13	7	2000.00	10.00	ACEPTADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	\N	t
14	2	\N	600.00	10.00	COMPLETADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	15	t
15	3	\N	500.00	10.00	COMPLETADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	17	t
16	4	\N	700.00	10.00	COMPLETADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	18	t
17	6	\N	650.00	10.00	COMPLETADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	19	t
18	6	\N	900.00	10.00	COMPLETADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	14	t
19	7	\N	1200.00	10.00	COMPLETADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	16	t
20	8	\N	950.00	10.00	COMPLETADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	14	t
21	8	\N	1100.00	10.00	COMPLETADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	16	t
22	8	\N	700.00	10.00	COMPLETADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	15	t
23	10	\N	1300.00	10.00	ACEPTADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	16	t
24	11	\N	700.00	10.00	ACEPTADA	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	19	t
25	11	\N	800.00	10.00	PENDIENTE	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515	18	t
26	1	\N	1233.00	10.00	PENDIENTE	2026-12-14 23:40:22.900539	2026-12-14 23:40:22.900539	19	f
27	1	9	564356.00	10.00	PENDIENTE	2026-12-14 23:40:43.862689	2026-12-14 23:40:43.862689	\N	f
28	1	10	24443.00	10.00	PENDIENTE	2026-12-14 23:41:20.975067	2026-12-14 23:41:20.975067	\N	f
\.


--
-- Data for Name: equipamiento; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.equipamiento (id_equipamiento, nombre, descripcion, activo) FROM stdin;
1	BaterÃƒÂ­a	BaterÃƒÂ­a acÃƒÂºstica completa	t
2	Amplificador de guitarra	Amplificador para guitarra elÃƒÂ©ctrica	t
3	Amplificador de bajo	Amplificador para bajo elÃƒÂ©ctrico	t
4	MicrÃƒÂ³fono	MicrÃƒÂ³fono con pie	t
5	Piano digital	Piano digital de 88 teclas	t
6	Teclado	Teclado sintetizador	t
7	Consola de sonido	Mesa de mezcla	t
8	Parlantes de monitoreo	Monitores de estudio	t
9	Sillas y atriles	Sillas y atriles para partituras	t
\.


--
-- Data for Name: espacios_evento; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.espacios_evento (id_espacio, nombre, descripcion, capacidad, ubicacion, precio_evento, caracteristicas, activo, fecha_creacion) FROM stdin;
1	Patio Cultural	Patio abierto para conciertos y ferias.	120	Patio abierto de la sede	800.00	{"Al aire libre","Escenario pequeÃƒÂ±o","IluminaciÃƒÂ³n bÃƒÂ¡sica"}	t	2026-11-30 23:11:22.170375
2	SalÃƒÂ³n Escenario	SalÃƒÂ³n techado con escenario amplio.	250	Planta principal de la sede	1500.00	{Techado,"Escenario amplio","Sistema de sonido",Camerinos}	t	2026-11-30 23:11:22.170375
3	Terraza Lounge	Terraza ÃƒÂ­ntima, ideal para formato acÃƒÂºstico.	80	Terraza superior de la sede	600.00	{Semicubierta,"Ambiente ÃƒÂ­ntimo","Ideal para formato acÃƒÂºstico"}	t	2026-11-30 23:11:22.170375
\.


--
-- Data for Name: integrantes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.integrantes (id_integrante, id_agrupacion, id_musico, es_lider, activo, fecha_ingreso) FROM stdin;
1	1	1	t	f	2026-12-02 19:59:00.076325
6	6	1	t	t	2026-12-02 21:18:07.833834
7	7	9	f	t	2026-12-14 22:01:20.835515
8	7	3	t	t	2026-12-14 22:01:20.835515
9	8	7	f	t	2026-12-14 22:01:20.835515
10	8	5	f	t	2026-12-14 22:01:20.835515
11	8	2	t	t	2026-12-14 22:01:20.835515
12	9	11	f	t	2026-12-14 22:01:20.835515
13	9	8	t	t	2026-12-14 22:01:20.835515
14	10	13	f	t	2026-12-14 22:01:20.835515
15	10	12	t	t	2026-12-14 22:01:20.835515
16	10	10	f	t	2026-12-14 22:01:20.835515
17	11	6	t	t	2026-12-14 22:01:20.835515
18	11	4	f	t	2026-12-14 22:01:20.835515
\.


--
-- Data for Name: invitaciones; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.invitaciones (id_invitacion, id_agrupacion, id_musico_remitente, id_musico_invitado, mensaje, estado, fecha_envio, fecha_respuesta) FROM stdin;
\.


--
-- Data for Name: log_accesos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.log_accesos (id_log, id_usuario, correo, ip, evento, navegador, fecha_hora) FROM stdin;
1	1	nanby30@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-01 23:38:52.182506
2	1	nanby30@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-02 13:48:21.162633
3	1	nanby30@gmail.com	::1	INGRESO	EchoapiRuntime/1.1.0	2026-12-02 14:16:43.004755
4	1	nanby30@gmail.com	::1	INGRESO	EchoapiRuntime/1.1.0	2026-12-02 14:23:57.836773
5	1	nanby30@gmail.com	::1	INGRESO	EchoapiRuntime/1.1.0	2026-12-02 14:24:29.477141
6	1	nanby30@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-02 19:47:06.504237
7	1	nanby30@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-02 21:02:08.08912
8	2	nataliaruby72@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-07 01:18:01.196078
9	2	nataliaruby72@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-07 22:02:47.416849
10	2	nataliaruby72@gmail.com	::1	SALIDA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-07 22:17:54.015604
11	1	nanby30@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-07 22:18:27.205887
12	1	nanby30@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-07 23:38:33.448665
13	2	nataliaruby72@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-08 12:53:55.597755
14	2	nataliaruby72@gmail.com	::1	SALIDA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-08 12:56:49.865472
15	1	nanby30@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-08 12:57:07.645392
16	1	nanby30@gmail.com	::1	SALIDA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-08 13:00:21.744453
17	2	nataliaruby72@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-08 13:01:05.564484
18	1	nanby30@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-10 22:28:14.030229
19	1	nanby30@gmail.com	::1	SALIDA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-10 22:30:40.943525
20	2	nataliaruby72@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-10 22:31:02.983911
21	2	nataliaruby72@gmail.com	::1	SALIDA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-10 22:34:58.40118
22	1	nanby30@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-14 22:04:53.595882
23	1	nanby30@gmail.com	::1	SALIDA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-14 22:12:44.569818
24	2	nataliaruby72@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-14 22:13:14.386823
25	2	nataliaruby72@gmail.com	::1	SALIDA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-14 22:17:24.2818
26	26	stella@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-14 22:18:50.50821
27	26	stella@gmail.com	::1	SALIDA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-14 22:21:03.681409
28	1	nanby30@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-14 23:15:28.19815
29	1	nanby30@gmail.com	::1	SALIDA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-14 23:15:54.829538
30	2	nataliaruby72@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-14 23:16:14.183553
31	2	nataliaruby72@gmail.com	::1	SALIDA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36	2026-12-14 23:42:41.473867
32	1	nanby30@gmail.com	::1	INGRESO	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36	2026-12-14 23:43:41.827882
\.


--
-- Data for Name: recuperacion_contrasena; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.recuperacion_contrasena (id_recuperacion, id_usuario, token_hash, expira_en, usado, fecha_creacion) FROM stdin;
\.


--
-- Data for Name: reservas_evento; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.reservas_evento (id_reserva_evento, id_espacio, id_evento, fecha, hora_inicio, hora_fin, monto_total, estado, fecha_creacion, es_demo) FROM stdin;
1	3	1	2026-12-25	18:00:00	22:00:00	600.00	CONFIRMADA	2026-12-10 22:33:03.349681	f
2	1	2	2026-07-17	19:00:00	23:00:00	800.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
3	2	3	2026-08-11	18:00:00	23:00:00	1500.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
4	3	4	2026-09-05	20:00:00	23:00:00	600.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
5	1	5	2026-09-30	15:00:00	20:00:00	800.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
6	3	6	2026-10-20	19:00:00	22:00:00	600.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
7	2	7	2026-11-09	20:00:00	23:59:00	1500.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
8	3	8	2026-11-24	19:00:00	22:30:00	600.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
9	2	9	2026-12-06	17:00:00	22:00:00	1500.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
10	2	10	2026-12-21	19:00:00	22:30:00	1500.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
11	3	11	2026-12-28	20:00:00	23:00:00	600.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
12	1	12	2027-01-11	18:00:00	23:30:00	800.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
13	2	13	2027-01-28	18:00:00	23:00:00	1500.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
\.


--
-- Data for Name: salas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.salas (id_sala, nombre, descripcion, precio_hora, capacidad, activo, fecha_creacion) FROM stdin;
1	Sala Rock	Ideal para bandas elÃƒÂ©ctricas: buen volumen y aislamiento.	60.00	8	t	2026-11-30 23:11:22.170375
2	Sala AcÃƒÂºstica	Espacio ÃƒÂ­ntimo para ensayos acÃƒÂºsticos y de voces.	40.00	5	t	2026-11-30 23:11:22.170375
3	Sala Pro	La mÃƒÂ¡s amplia: para agrupaciones grandes y grabaciones simples.	90.00	12	t	2026-11-30 23:11:22.170375
\.


--
-- Data for Name: reservas_sala; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.reservas_sala (id_reserva_sala, id_sala, id_usuario, fecha, hora_inicio, hora_fin, precio_hora_aplicado, estado, fecha_creacion, es_demo) FROM stdin;
1	2	1	2026-12-08	12:00:00	14:00:00	40.00	CONFIRMADA	2026-12-07 23:40:12.810034	f
2	2	1	2026-12-25	18:00:00	20:00:00	40.00	CONFIRMADA	2026-12-10 22:29:34.546512	f
3	1	7	2026-12-29	16:00:00	19:00:00	60.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
4	3	6	2026-12-24	14:00:00	16:00:00	90.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
5	2	5	2026-12-19	12:00:00	15:00:00	40.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
6	2	5	2026-12-09	12:00:00	15:00:00	40.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
7	3	6	2026-12-04	14:00:00	16:00:00	90.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
8	1	7	2026-11-29	16:00:00	19:00:00	60.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
9	2	4	2026-11-24	18:00:00	20:00:00	40.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
10	3	5	2026-11-19	10:00:00	13:00:00	90.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
11	1	6	2026-11-14	12:00:00	14:00:00	60.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
12	2	7	2026-11-09	14:00:00	17:00:00	40.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
13	3	4	2026-11-04	16:00:00	18:00:00	90.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
14	1	5	2026-10-30	18:00:00	21:00:00	60.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
15	2	6	2026-10-25	10:00:00	12:00:00	40.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
16	3	7	2026-10-20	12:00:00	15:00:00	90.00	CANCELADA	2026-12-14 22:01:20.835515	t
17	1	4	2026-10-15	14:00:00	16:00:00	60.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
18	2	5	2026-10-10	16:00:00	19:00:00	40.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
19	3	6	2026-10-05	18:00:00	20:00:00	90.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
20	1	7	2026-09-30	10:00:00	13:00:00	60.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
21	2	4	2026-09-25	12:00:00	14:00:00	40.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
22	3	5	2026-09-20	14:00:00	17:00:00	90.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
23	1	6	2026-09-15	16:00:00	18:00:00	60.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
24	2	7	2026-09-10	18:00:00	21:00:00	40.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
25	3	4	2026-09-05	10:00:00	12:00:00	90.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
26	1	5	2026-08-31	12:00:00	15:00:00	60.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
27	2	6	2026-08-26	14:00:00	16:00:00	40.00	CANCELADA	2026-12-14 22:01:20.835515	t
28	3	7	2026-08-21	16:00:00	19:00:00	90.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
29	1	4	2026-08-16	18:00:00	20:00:00	60.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
30	2	5	2026-08-11	10:00:00	13:00:00	40.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
31	3	6	2026-08-06	12:00:00	14:00:00	90.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
32	1	7	2026-08-01	14:00:00	17:00:00	60.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
33	2	4	2026-07-27	16:00:00	18:00:00	40.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
34	3	5	2026-07-22	18:00:00	21:00:00	90.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
35	1	6	2026-07-17	10:00:00	12:00:00	60.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
36	2	7	2026-07-12	12:00:00	15:00:00	40.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
37	3	4	2026-07-07	14:00:00	16:00:00	90.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
38	1	5	2026-07-02	16:00:00	19:00:00	60.00	CANCELADA	2026-12-14 22:01:20.835515	t
39	2	6	2026-06-27	18:00:00	20:00:00	40.00	CONFIRMADA	2026-12-14 22:01:20.835515	t
40	2	1	2026-12-16	18:00:00	20:00:00	40.00	CONFIRMADA	2026-12-14 22:06:00.17441	f
\.


--
-- Data for Name: sala_equipamiento; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sala_equipamiento (id_sala, id_equipamiento, cantidad) FROM stdin;
3	1	1
1	1	1
1	2	2
1	3	1
3	4	4
2	4	2
1	4	3
2	5	1
3	6	1
3	7	1
3	8	1
2	9	1
\.


--
-- Data for Name: solicitudes_evento; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.solicitudes_evento (id_solicitud, id_evento, id_musico, id_agrupacion, mensaje, monto_propuesto, estado, id_contratacion, fecha_creacion, fecha_respuesta) FROM stdin;
1	10	2	8	Tenemos repertorio navideÃƒÂ±o en versiÃƒÂ³n rock.	1200.00	PENDIENTE	\N	2026-12-14 22:01:20.835515	\N
2	13	12	10	La cumbia no puede faltar en el carnaval.	\N	PENDIENTE	\N	2026-12-14 22:01:20.835515	\N
3	11	17	\N	Me gustarÃƒÂ­a presentar mis canciones propias.	400.00	PENDIENTE	\N	2026-12-14 22:01:20.835515	\N
4	11	14	\N	Puedo hacer un set acÃƒÂºstico de 40 minutos.	500.00	RECHAZADA	\N	2026-12-14 22:01:20.835515	2026-12-14 22:01:20.835515
5	12	18	\N	Puedo abrir la noche con un set de jazz.	600.00	PENDIENTE	\N	2026-12-14 22:01:20.835515	\N
6	13	1	6	\N	1200.00	PENDIENTE	\N	2026-12-14 22:06:37.06553	\N
\.


--
-- Name: agrupaciones_id_agrupacion_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.agrupaciones_id_agrupacion_seq', 11, true);


--
-- Name: contrataciones_id_contratacion_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.contrataciones_id_contratacion_seq', 28, true);


--
-- Name: equipamiento_id_equipamiento_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.equipamiento_id_equipamiento_seq', 9, true);


--
-- Name: espacios_evento_id_espacio_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.espacios_evento_id_espacio_seq', 3, true);


--
-- Name: eventos_id_evento_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.eventos_id_evento_seq', 13, true);


--
-- Name: integrantes_id_integrante_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.integrantes_id_integrante_seq', 18, true);


--
-- Name: invitaciones_id_invitacion_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.invitaciones_id_invitacion_seq', 1, false);


--
-- Name: log_accesos_id_log_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.log_accesos_id_log_seq', 32, true);


--
-- Name: musicos_id_musico_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.musicos_id_musico_seq', 19, true);


--
-- Name: recuperacion_contrasena_id_recuperacion_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.recuperacion_contrasena_id_recuperacion_seq', 1, false);


--
-- Name: reservas_evento_id_reserva_evento_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.reservas_evento_id_reserva_evento_seq', 13, true);


--
-- Name: reservas_sala_id_reserva_sala_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.reservas_sala_id_reserva_sala_seq', 40, true);


--
-- Name: roles_id_rol_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.roles_id_rol_seq', 3, true);


--
-- Name: salas_id_sala_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.salas_id_sala_seq', 3, true);


--
-- Name: solicitudes_evento_id_solicitud_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.solicitudes_evento_id_solicitud_seq', 6, true);


--
-- Name: usuarios_id_usuario_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.usuarios_id_usuario_seq', 26, true);


--
-- PostgreSQL database dump complete
--


COMMIT;
