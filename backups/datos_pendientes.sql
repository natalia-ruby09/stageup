--
-- PostgreSQL database dump
--

\restrict RAAqsZ6W7r3rvIqioQMJZld7uAxnsLNpJwuGAHaY7eVCG6fHaT2ZjJZwkZ2DMUM

-- Dumped from database version 16.16
-- Dumped by pg_dump version 16.16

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

\unrestrict RAAqsZ6W7r3rvIqioQMJZld7uAxnsLNpJwuGAHaY7eVCG6fHaT2ZjJZwkZ2DMUM

