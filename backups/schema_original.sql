--
-- PostgreSQL database dump
--

\restrict OxWEuI8qRflsFExZabkx0Hwsdc8vqgcLszXRjgqqm6l5Ik7psGZEqubgN0YR5ig

-- Dumped from database version 18.4
-- Dumped by pg_dump version 18.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: btree_gist; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS btree_gist WITH SCHEMA public;


--
-- Name: EXTENSION btree_gist; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION btree_gist IS 'support for indexing common datatypes in GiST';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: agrupaciones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.agrupaciones (
    id_agrupacion integer NOT NULL,
    id_musico_creador integer NOT NULL,
    nombre character varying(80) NOT NULL,
    genero_musical character varying(60) NOT NULL,
    descripcion character varying(500),
    activo boolean DEFAULT true NOT NULL,
    fecha_creacion timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: agrupaciones_id_agrupacion_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.agrupaciones_id_agrupacion_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: agrupaciones_id_agrupacion_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.agrupaciones_id_agrupacion_seq OWNED BY public.agrupaciones.id_agrupacion;


--
-- Name: contrataciones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contrataciones (
    id_contratacion integer NOT NULL,
    id_evento integer NOT NULL,
    id_agrupacion integer,
    monto_acordado numeric(10,2) NOT NULL,
    porcentaje_comision numeric(5,2) DEFAULT 10.00 NOT NULL,
    monto_comision numeric(10,2) GENERATED ALWAYS AS (round(((monto_acordado * porcentaje_comision) / (100)::numeric), 2)) STORED,
    monto_agrupacion numeric(10,2) GENERATED ALWAYS AS ((monto_acordado - round(((monto_acordado * porcentaje_comision) / (100)::numeric), 2))) STORED,
    estado character varying(10) DEFAULT 'PENDIENTE'::character varying NOT NULL,
    fecha_creacion timestamp without time zone DEFAULT now() NOT NULL,
    fecha_actualizacion timestamp without time zone DEFAULT now() NOT NULL,
    id_musico integer,
    es_demo boolean DEFAULT false NOT NULL,
    CONSTRAINT ck_contratacion_un_artista CHECK (((((id_agrupacion IS NOT NULL))::integer + ((id_musico IS NOT NULL))::integer) = 1)),
    CONSTRAINT contrataciones_estado_check CHECK (((estado)::text = ANY ((ARRAY['PENDIENTE'::character varying, 'ACEPTADA'::character varying, 'RECHAZADA'::character varying, 'CANCELADA'::character varying, 'COMPLETADA'::character varying])::text[]))),
    CONSTRAINT contrataciones_monto_acordado_check CHECK ((monto_acordado > (0)::numeric)),
    CONSTRAINT contrataciones_porcentaje_comision_check CHECK (((porcentaje_comision >= (0)::numeric) AND (porcentaje_comision <= (100)::numeric)))
);


--
-- Name: contrataciones_id_contratacion_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.contrataciones_id_contratacion_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: contrataciones_id_contratacion_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.contrataciones_id_contratacion_seq OWNED BY public.contrataciones.id_contratacion;


--
-- Name: equipamiento; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.equipamiento (
    id_equipamiento integer NOT NULL,
    nombre character varying(80) NOT NULL,
    descripcion character varying(200),
    activo boolean DEFAULT true NOT NULL
);


--
-- Name: equipamiento_id_equipamiento_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.equipamiento_id_equipamiento_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: equipamiento_id_equipamiento_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.equipamiento_id_equipamiento_seq OWNED BY public.equipamiento.id_equipamiento;


--
-- Name: espacios_evento; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.espacios_evento (
    id_espacio integer NOT NULL,
    nombre character varying(80) NOT NULL,
    descripcion character varying(300),
    capacidad integer NOT NULL,
    ubicacion character varying(150) NOT NULL,
    precio_evento numeric(10,2) NOT NULL,
    caracteristicas text[] DEFAULT '{}'::text[] NOT NULL,
    activo boolean DEFAULT true NOT NULL,
    fecha_creacion timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT espacios_evento_capacidad_check CHECK ((capacidad > 0)),
    CONSTRAINT espacios_evento_precio_evento_check CHECK ((precio_evento >= (0)::numeric))
);


--
-- Name: espacios_evento_id_espacio_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.espacios_evento_id_espacio_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: espacios_evento_id_espacio_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.espacios_evento_id_espacio_seq OWNED BY public.espacios_evento.id_espacio;


--
-- Name: eventos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.eventos (
    id_evento integer NOT NULL,
    id_organizador integer NOT NULL,
    nombre character varying(100) NOT NULL,
    descripcion character varying(500),
    fecha_evento date NOT NULL,
    hora_inicio time without time zone NOT NULL,
    hora_fin time without time zone NOT NULL,
    estado character varying(10) DEFAULT 'PROGRAMADO'::character varying NOT NULL,
    activo boolean DEFAULT true NOT NULL,
    fecha_creacion timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT eventos_check CHECK ((hora_fin > hora_inicio)),
    CONSTRAINT eventos_estado_check CHECK (((estado)::text = ANY ((ARRAY['PROGRAMADO'::character varying, 'CANCELADO'::character varying])::text[])))
);


--
-- Name: eventos_id_evento_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.eventos_id_evento_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: eventos_id_evento_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.eventos_id_evento_seq OWNED BY public.eventos.id_evento;


--
-- Name: integrantes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.integrantes (
    id_integrante integer NOT NULL,
    id_agrupacion integer NOT NULL,
    id_musico integer NOT NULL,
    es_lider boolean DEFAULT false NOT NULL,
    activo boolean DEFAULT true NOT NULL,
    fecha_ingreso timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: integrantes_id_integrante_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.integrantes_id_integrante_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: integrantes_id_integrante_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.integrantes_id_integrante_seq OWNED BY public.integrantes.id_integrante;


--
-- Name: invitaciones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.invitaciones (
    id_invitacion integer NOT NULL,
    id_agrupacion integer NOT NULL,
    id_musico_remitente integer NOT NULL,
    id_musico_invitado integer NOT NULL,
    mensaje character varying(300),
    estado character varying(10) DEFAULT 'PENDIENTE'::character varying NOT NULL,
    fecha_envio timestamp without time zone DEFAULT now() NOT NULL,
    fecha_respuesta timestamp without time zone,
    CONSTRAINT invitaciones_check CHECK ((id_musico_remitente <> id_musico_invitado)),
    CONSTRAINT invitaciones_check1 CHECK (((((estado)::text = 'PENDIENTE'::text) AND (fecha_respuesta IS NULL)) OR (((estado)::text <> 'PENDIENTE'::text) AND (fecha_respuesta IS NOT NULL)))),
    CONSTRAINT invitaciones_estado_check CHECK (((estado)::text = ANY ((ARRAY['PENDIENTE'::character varying, 'ACEPTADA'::character varying, 'RECHAZADA'::character varying, 'CANCELADA'::character varying])::text[])))
);


--
-- Name: invitaciones_id_invitacion_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.invitaciones_id_invitacion_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: invitaciones_id_invitacion_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.invitaciones_id_invitacion_seq OWNED BY public.invitaciones.id_invitacion;


--
-- Name: log_accesos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.log_accesos (
    id_log integer NOT NULL,
    id_usuario integer,
    correo character varying(120),
    ip character varying(45),
    evento character varying(20) NOT NULL,
    navegador character varying(300),
    fecha_hora timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT log_accesos_evento_check CHECK (((evento)::text = ANY ((ARRAY['INGRESO'::character varying, 'SALIDA'::character varying, 'INTENTO_FALLIDO'::character varying, 'BLOQUEO'::character varying])::text[])))
);


--
-- Name: log_accesos_id_log_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.log_accesos_id_log_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: log_accesos_id_log_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.log_accesos_id_log_seq OWNED BY public.log_accesos.id_log;


--
-- Name: musicos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.musicos (
    id_musico integer NOT NULL,
    id_usuario integer NOT NULL,
    instrumento character varying(60) NOT NULL,
    genero_musical character varying(60) NOT NULL,
    nivel_experiencia character varying(15) NOT NULL,
    numero_presentaciones integer DEFAULT 0 NOT NULL,
    disponibilidad character varying(120),
    descripcion character varying(500),
    activo boolean DEFAULT true NOT NULL,
    fecha_creacion timestamp without time zone DEFAULT now() NOT NULL,
    telefono character varying(20),
    CONSTRAINT ck_musicos_telefono CHECK (((telefono IS NULL) OR ((telefono)::text ~ '^\+?[0-9 ]{7,16}$'::text))),
    CONSTRAINT musicos_nivel_experiencia_check CHECK (((nivel_experiencia)::text = ANY ((ARRAY['PRINCIPIANTE'::character varying, 'INTERMEDIO'::character varying, 'AVANZADO'::character varying, 'PROFESIONAL'::character varying])::text[]))),
    CONSTRAINT musicos_numero_presentaciones_check CHECK ((numero_presentaciones >= 0))
);


--
-- Name: musicos_id_musico_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.musicos_id_musico_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: musicos_id_musico_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.musicos_id_musico_seq OWNED BY public.musicos.id_musico;


--
-- Name: recuperacion_contrasena; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.recuperacion_contrasena (
    id_recuperacion integer NOT NULL,
    id_usuario integer NOT NULL,
    token_hash character varying(100) NOT NULL,
    expira_en timestamp without time zone NOT NULL,
    usado boolean DEFAULT false NOT NULL,
    fecha_creacion timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: recuperacion_contrasena_id_recuperacion_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.recuperacion_contrasena_id_recuperacion_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: recuperacion_contrasena_id_recuperacion_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.recuperacion_contrasena_id_recuperacion_seq OWNED BY public.recuperacion_contrasena.id_recuperacion;


--
-- Name: reservas_evento; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reservas_evento (
    id_reserva_evento integer NOT NULL,
    id_espacio integer NOT NULL,
    id_evento integer NOT NULL,
    fecha date NOT NULL,
    hora_inicio time without time zone NOT NULL,
    hora_fin time without time zone NOT NULL,
    monto_total numeric(10,2) NOT NULL,
    estado character varying(10) DEFAULT 'CONFIRMADA'::character varying NOT NULL,
    fecha_creacion timestamp without time zone DEFAULT now() NOT NULL,
    es_demo boolean DEFAULT false NOT NULL,
    CONSTRAINT reservas_evento_check CHECK ((hora_fin > hora_inicio)),
    CONSTRAINT reservas_evento_estado_check CHECK (((estado)::text = ANY ((ARRAY['CONFIRMADA'::character varying, 'CANCELADA'::character varying])::text[]))),
    CONSTRAINT reservas_evento_monto_total_check CHECK ((monto_total >= (0)::numeric))
);


--
-- Name: reservas_evento_id_reserva_evento_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.reservas_evento_id_reserva_evento_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: reservas_evento_id_reserva_evento_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.reservas_evento_id_reserva_evento_seq OWNED BY public.reservas_evento.id_reserva_evento;


--
-- Name: reservas_sala; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reservas_sala (
    id_reserva_sala integer NOT NULL,
    id_sala integer NOT NULL,
    id_usuario integer NOT NULL,
    fecha date NOT NULL,
    hora_inicio time without time zone NOT NULL,
    hora_fin time without time zone NOT NULL,
    precio_hora_aplicado numeric(10,2) NOT NULL,
    monto_total numeric(10,2) GENERATED ALWAYS AS (round(((EXTRACT(epoch FROM (hora_fin - hora_inicio)) / (3600)::numeric) * precio_hora_aplicado), 2)) STORED,
    estado character varying(10) DEFAULT 'CONFIRMADA'::character varying NOT NULL,
    fecha_creacion timestamp without time zone DEFAULT now() NOT NULL,
    es_demo boolean DEFAULT false NOT NULL,
    CONSTRAINT reservas_sala_check CHECK ((hora_fin > hora_inicio)),
    CONSTRAINT reservas_sala_estado_check CHECK (((estado)::text = ANY ((ARRAY['CONFIRMADA'::character varying, 'CANCELADA'::character varying])::text[]))),
    CONSTRAINT reservas_sala_precio_hora_aplicado_check CHECK ((precio_hora_aplicado >= (0)::numeric))
);


--
-- Name: reservas_sala_id_reserva_sala_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.reservas_sala_id_reserva_sala_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: reservas_sala_id_reserva_sala_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.reservas_sala_id_reserva_sala_seq OWNED BY public.reservas_sala.id_reserva_sala;


--
-- Name: roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.roles (
    id_rol integer NOT NULL,
    nombre character varying(30) NOT NULL,
    descripcion character varying(150),
    activo boolean DEFAULT true NOT NULL
);


--
-- Name: roles_id_rol_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.roles_id_rol_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: roles_id_rol_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.roles_id_rol_seq OWNED BY public.roles.id_rol;


--
-- Name: sala_equipamiento; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sala_equipamiento (
    id_sala integer NOT NULL,
    id_equipamiento integer NOT NULL,
    cantidad integer DEFAULT 1 NOT NULL,
    CONSTRAINT sala_equipamiento_cantidad_check CHECK ((cantidad > 0))
);


--
-- Name: salas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.salas (
    id_sala integer NOT NULL,
    nombre character varying(80) NOT NULL,
    descripcion character varying(300),
    precio_hora numeric(10,2) NOT NULL,
    capacidad integer NOT NULL,
    activo boolean DEFAULT true NOT NULL,
    fecha_creacion timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT salas_capacidad_check CHECK ((capacidad > 0)),
    CONSTRAINT salas_precio_hora_check CHECK ((precio_hora > (0)::numeric))
);


--
-- Name: salas_id_sala_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.salas_id_sala_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: salas_id_sala_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.salas_id_sala_seq OWNED BY public.salas.id_sala;


--
-- Name: solicitudes_evento; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.solicitudes_evento (
    id_solicitud integer NOT NULL,
    id_evento integer NOT NULL,
    id_musico integer NOT NULL,
    id_agrupacion integer,
    mensaje character varying(300),
    monto_propuesto numeric(10,2),
    estado character varying(10) DEFAULT 'PENDIENTE'::character varying NOT NULL,
    id_contratacion integer,
    fecha_creacion timestamp without time zone DEFAULT now() NOT NULL,
    fecha_respuesta timestamp without time zone,
    CONSTRAINT solicitudes_evento_check CHECK (((((estado)::text = 'PENDIENTE'::text) AND (fecha_respuesta IS NULL)) OR (((estado)::text <> 'PENDIENTE'::text) AND (fecha_respuesta IS NOT NULL)))),
    CONSTRAINT solicitudes_evento_estado_check CHECK (((estado)::text = ANY ((ARRAY['PENDIENTE'::character varying, 'ACEPTADA'::character varying, 'RECHAZADA'::character varying, 'CANCELADA'::character varying])::text[]))),
    CONSTRAINT solicitudes_evento_monto_propuesto_check CHECK (((monto_propuesto IS NULL) OR (monto_propuesto > (0)::numeric)))
);


--
-- Name: solicitudes_evento_id_solicitud_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.solicitudes_evento_id_solicitud_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: solicitudes_evento_id_solicitud_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.solicitudes_evento_id_solicitud_seq OWNED BY public.solicitudes_evento.id_solicitud;


--
-- Name: usuarios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.usuarios (
    id_usuario integer NOT NULL,
    id_rol integer NOT NULL,
    nombre character varying(60) NOT NULL,
    apellido character varying(60) NOT NULL,
    correo character varying(120) NOT NULL,
    contrasena_hash character varying(100) NOT NULL,
    intentos_fallidos integer DEFAULT 0 NOT NULL,
    bloqueado_hasta timestamp without time zone,
    activo boolean DEFAULT true NOT NULL,
    fecha_registro timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: usuarios_id_usuario_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.usuarios_id_usuario_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: usuarios_id_usuario_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.usuarios_id_usuario_seq OWNED BY public.usuarios.id_usuario;


--
-- Name: agrupaciones id_agrupacion; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.agrupaciones ALTER COLUMN id_agrupacion SET DEFAULT nextval('public.agrupaciones_id_agrupacion_seq'::regclass);


--
-- Name: contrataciones id_contratacion; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contrataciones ALTER COLUMN id_contratacion SET DEFAULT nextval('public.contrataciones_id_contratacion_seq'::regclass);


--
-- Name: equipamiento id_equipamiento; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.equipamiento ALTER COLUMN id_equipamiento SET DEFAULT nextval('public.equipamiento_id_equipamiento_seq'::regclass);


--
-- Name: espacios_evento id_espacio; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.espacios_evento ALTER COLUMN id_espacio SET DEFAULT nextval('public.espacios_evento_id_espacio_seq'::regclass);


--
-- Name: eventos id_evento; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos ALTER COLUMN id_evento SET DEFAULT nextval('public.eventos_id_evento_seq'::regclass);


--
-- Name: integrantes id_integrante; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.integrantes ALTER COLUMN id_integrante SET DEFAULT nextval('public.integrantes_id_integrante_seq'::regclass);


--
-- Name: invitaciones id_invitacion; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invitaciones ALTER COLUMN id_invitacion SET DEFAULT nextval('public.invitaciones_id_invitacion_seq'::regclass);


--
-- Name: log_accesos id_log; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.log_accesos ALTER COLUMN id_log SET DEFAULT nextval('public.log_accesos_id_log_seq'::regclass);


--
-- Name: musicos id_musico; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.musicos ALTER COLUMN id_musico SET DEFAULT nextval('public.musicos_id_musico_seq'::regclass);


--
-- Name: recuperacion_contrasena id_recuperacion; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recuperacion_contrasena ALTER COLUMN id_recuperacion SET DEFAULT nextval('public.recuperacion_contrasena_id_recuperacion_seq'::regclass);


--
-- Name: reservas_evento id_reserva_evento; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservas_evento ALTER COLUMN id_reserva_evento SET DEFAULT nextval('public.reservas_evento_id_reserva_evento_seq'::regclass);


--
-- Name: reservas_sala id_reserva_sala; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservas_sala ALTER COLUMN id_reserva_sala SET DEFAULT nextval('public.reservas_sala_id_reserva_sala_seq'::regclass);


--
-- Name: roles id_rol; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles ALTER COLUMN id_rol SET DEFAULT nextval('public.roles_id_rol_seq'::regclass);


--
-- Name: salas id_sala; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.salas ALTER COLUMN id_sala SET DEFAULT nextval('public.salas_id_sala_seq'::regclass);


--
-- Name: solicitudes_evento id_solicitud; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.solicitudes_evento ALTER COLUMN id_solicitud SET DEFAULT nextval('public.solicitudes_evento_id_solicitud_seq'::regclass);


--
-- Name: usuarios id_usuario; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios ALTER COLUMN id_usuario SET DEFAULT nextval('public.usuarios_id_usuario_seq'::regclass);


--
-- Name: agrupaciones agrupaciones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.agrupaciones
    ADD CONSTRAINT agrupaciones_pkey PRIMARY KEY (id_agrupacion);


--
-- Name: contrataciones contrataciones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contrataciones
    ADD CONSTRAINT contrataciones_pkey PRIMARY KEY (id_contratacion);


--
-- Name: equipamiento equipamiento_nombre_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.equipamiento
    ADD CONSTRAINT equipamiento_nombre_key UNIQUE (nombre);


--
-- Name: equipamiento equipamiento_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.equipamiento
    ADD CONSTRAINT equipamiento_pkey PRIMARY KEY (id_equipamiento);


--
-- Name: espacios_evento espacios_evento_nombre_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.espacios_evento
    ADD CONSTRAINT espacios_evento_nombre_key UNIQUE (nombre);


--
-- Name: espacios_evento espacios_evento_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.espacios_evento
    ADD CONSTRAINT espacios_evento_pkey PRIMARY KEY (id_espacio);


--
-- Name: eventos eventos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos
    ADD CONSTRAINT eventos_pkey PRIMARY KEY (id_evento);


--
-- Name: reservas_evento ex_reservas_evento_sin_cruce; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservas_evento
    ADD CONSTRAINT ex_reservas_evento_sin_cruce EXCLUDE USING gist (id_espacio WITH =, tsrange((fecha + hora_inicio), (fecha + hora_fin), '[)'::text) WITH &&) WHERE (((estado)::text = 'CONFIRMADA'::text));


--
-- Name: reservas_sala ex_reservas_sala_sin_cruce; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservas_sala
    ADD CONSTRAINT ex_reservas_sala_sin_cruce EXCLUDE USING gist (id_sala WITH =, tsrange((fecha + hora_inicio), (fecha + hora_fin), '[)'::text) WITH &&) WHERE (((estado)::text = 'CONFIRMADA'::text));


--
-- Name: integrantes integrantes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.integrantes
    ADD CONSTRAINT integrantes_pkey PRIMARY KEY (id_integrante);


--
-- Name: invitaciones invitaciones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invitaciones
    ADD CONSTRAINT invitaciones_pkey PRIMARY KEY (id_invitacion);


--
-- Name: log_accesos log_accesos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.log_accesos
    ADD CONSTRAINT log_accesos_pkey PRIMARY KEY (id_log);


--
-- Name: musicos musicos_id_usuario_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.musicos
    ADD CONSTRAINT musicos_id_usuario_key UNIQUE (id_usuario);


--
-- Name: musicos musicos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.musicos
    ADD CONSTRAINT musicos_pkey PRIMARY KEY (id_musico);


--
-- Name: recuperacion_contrasena recuperacion_contrasena_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recuperacion_contrasena
    ADD CONSTRAINT recuperacion_contrasena_pkey PRIMARY KEY (id_recuperacion);


--
-- Name: reservas_evento reservas_evento_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservas_evento
    ADD CONSTRAINT reservas_evento_pkey PRIMARY KEY (id_reserva_evento);


--
-- Name: reservas_sala reservas_sala_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservas_sala
    ADD CONSTRAINT reservas_sala_pkey PRIMARY KEY (id_reserva_sala);


--
-- Name: roles roles_nombre_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_nombre_key UNIQUE (nombre);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id_rol);


--
-- Name: sala_equipamiento sala_equipamiento_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sala_equipamiento
    ADD CONSTRAINT sala_equipamiento_pkey PRIMARY KEY (id_sala, id_equipamiento);


--
-- Name: salas salas_nombre_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.salas
    ADD CONSTRAINT salas_nombre_key UNIQUE (nombre);


--
-- Name: salas salas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.salas
    ADD CONSTRAINT salas_pkey PRIMARY KEY (id_sala);


--
-- Name: solicitudes_evento solicitudes_evento_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.solicitudes_evento
    ADD CONSTRAINT solicitudes_evento_pkey PRIMARY KEY (id_solicitud);


--
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id_usuario);


--
-- Name: ix_agrupaciones_genero; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_agrupaciones_genero ON public.agrupaciones USING btree (genero_musical);


--
-- Name: ix_contrataciones_agrupacion; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_contrataciones_agrupacion ON public.contrataciones USING btree (id_agrupacion);


--
-- Name: ix_contrataciones_musico; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_contrataciones_musico ON public.contrataciones USING btree (id_musico);


--
-- Name: ix_eventos_fecha; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_eventos_fecha ON public.eventos USING btree (fecha_evento);


--
-- Name: ix_eventos_organizador; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_eventos_organizador ON public.eventos USING btree (id_organizador);


--
-- Name: ix_integrantes_musico; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_integrantes_musico ON public.integrantes USING btree (id_musico);


--
-- Name: ix_invitaciones_invitado; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_invitaciones_invitado ON public.invitaciones USING btree (id_musico_invitado, estado);


--
-- Name: ix_log_fecha; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_log_fecha ON public.log_accesos USING btree (fecha_hora DESC);


--
-- Name: ix_log_usuario; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_log_usuario ON public.log_accesos USING btree (id_usuario);


--
-- Name: ix_musicos_genero; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_musicos_genero ON public.musicos USING btree (genero_musical);


--
-- Name: ix_musicos_instrumento; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_musicos_instrumento ON public.musicos USING btree (instrumento);


--
-- Name: ix_recuperacion_usuario; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_recuperacion_usuario ON public.recuperacion_contrasena USING btree (id_usuario);


--
-- Name: ix_reservas_sala_fecha; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_reservas_sala_fecha ON public.reservas_sala USING btree (fecha);


--
-- Name: ix_reservas_sala_usuario; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_reservas_sala_usuario ON public.reservas_sala USING btree (id_usuario);


--
-- Name: ix_sala_equipamiento_equipo; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_sala_equipamiento_equipo ON public.sala_equipamiento USING btree (id_equipamiento);


--
-- Name: ix_solicitudes_musico; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_solicitudes_musico ON public.solicitudes_evento USING btree (id_musico);


--
-- Name: ux_agrupaciones_nombre; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ux_agrupaciones_nombre ON public.agrupaciones USING btree (lower((nombre)::text)) WHERE activo;


--
-- Name: ux_contrataciones_solista_vigente; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ux_contrataciones_solista_vigente ON public.contrataciones USING btree (id_evento, id_musico) WHERE ((id_musico IS NOT NULL) AND ((estado)::text = ANY ((ARRAY['PENDIENTE'::character varying, 'ACEPTADA'::character varying])::text[])));


--
-- Name: ux_contrataciones_vigente; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ux_contrataciones_vigente ON public.contrataciones USING btree (id_evento, id_agrupacion) WHERE ((id_agrupacion IS NOT NULL) AND ((estado)::text = ANY ((ARRAY['PENDIENTE'::character varying, 'ACEPTADA'::character varying])::text[])));


--
-- Name: ux_integrantes_lider; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ux_integrantes_lider ON public.integrantes USING btree (id_agrupacion) WHERE (es_lider AND activo);


--
-- Name: ux_integrantes_miembro; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ux_integrantes_miembro ON public.integrantes USING btree (id_agrupacion, id_musico) WHERE activo;


--
-- Name: ux_invitaciones_pendiente; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ux_invitaciones_pendiente ON public.invitaciones USING btree (id_agrupacion, id_musico_invitado) WHERE ((estado)::text = 'PENDIENTE'::text);


--
-- Name: ux_musico_un_grupo_activo; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ux_musico_un_grupo_activo ON public.integrantes USING btree (id_musico) WHERE (activo = true);


--
-- Name: ux_reservas_evento_unica; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ux_reservas_evento_unica ON public.reservas_evento USING btree (id_evento) WHERE ((estado)::text = 'CONFIRMADA'::text);


--
-- Name: ux_solicitudes_pendiente_banda; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ux_solicitudes_pendiente_banda ON public.solicitudes_evento USING btree (id_evento, id_agrupacion) WHERE ((id_agrupacion IS NOT NULL) AND ((estado)::text = 'PENDIENTE'::text));


--
-- Name: ux_solicitudes_pendiente_solista; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ux_solicitudes_pendiente_solista ON public.solicitudes_evento USING btree (id_evento, id_musico) WHERE ((id_agrupacion IS NULL) AND ((estado)::text = 'PENDIENTE'::text));


--
-- Name: ux_usuarios_correo; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ux_usuarios_correo ON public.usuarios USING btree (lower((correo)::text));


--
-- Name: agrupaciones agrupaciones_id_musico_creador_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.agrupaciones
    ADD CONSTRAINT agrupaciones_id_musico_creador_fkey FOREIGN KEY (id_musico_creador) REFERENCES public.musicos(id_musico);


--
-- Name: contrataciones contrataciones_id_agrupacion_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contrataciones
    ADD CONSTRAINT contrataciones_id_agrupacion_fkey FOREIGN KEY (id_agrupacion) REFERENCES public.agrupaciones(id_agrupacion);


--
-- Name: contrataciones contrataciones_id_evento_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contrataciones
    ADD CONSTRAINT contrataciones_id_evento_fkey FOREIGN KEY (id_evento) REFERENCES public.eventos(id_evento);


--
-- Name: contrataciones contrataciones_id_musico_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contrataciones
    ADD CONSTRAINT contrataciones_id_musico_fkey FOREIGN KEY (id_musico) REFERENCES public.musicos(id_musico);


--
-- Name: eventos eventos_id_organizador_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos
    ADD CONSTRAINT eventos_id_organizador_fkey FOREIGN KEY (id_organizador) REFERENCES public.usuarios(id_usuario);


--
-- Name: integrantes integrantes_id_agrupacion_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.integrantes
    ADD CONSTRAINT integrantes_id_agrupacion_fkey FOREIGN KEY (id_agrupacion) REFERENCES public.agrupaciones(id_agrupacion);


--
-- Name: integrantes integrantes_id_musico_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.integrantes
    ADD CONSTRAINT integrantes_id_musico_fkey FOREIGN KEY (id_musico) REFERENCES public.musicos(id_musico);


--
-- Name: invitaciones invitaciones_id_agrupacion_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invitaciones
    ADD CONSTRAINT invitaciones_id_agrupacion_fkey FOREIGN KEY (id_agrupacion) REFERENCES public.agrupaciones(id_agrupacion);


--
-- Name: invitaciones invitaciones_id_musico_invitado_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invitaciones
    ADD CONSTRAINT invitaciones_id_musico_invitado_fkey FOREIGN KEY (id_musico_invitado) REFERENCES public.musicos(id_musico);


--
-- Name: invitaciones invitaciones_id_musico_remitente_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invitaciones
    ADD CONSTRAINT invitaciones_id_musico_remitente_fkey FOREIGN KEY (id_musico_remitente) REFERENCES public.musicos(id_musico);


--
-- Name: log_accesos log_accesos_id_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.log_accesos
    ADD CONSTRAINT log_accesos_id_usuario_fkey FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario);


--
-- Name: musicos musicos_id_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.musicos
    ADD CONSTRAINT musicos_id_usuario_fkey FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario);


--
-- Name: recuperacion_contrasena recuperacion_contrasena_id_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recuperacion_contrasena
    ADD CONSTRAINT recuperacion_contrasena_id_usuario_fkey FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario);


--
-- Name: reservas_evento reservas_evento_id_espacio_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservas_evento
    ADD CONSTRAINT reservas_evento_id_espacio_fkey FOREIGN KEY (id_espacio) REFERENCES public.espacios_evento(id_espacio);


--
-- Name: reservas_evento reservas_evento_id_evento_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservas_evento
    ADD CONSTRAINT reservas_evento_id_evento_fkey FOREIGN KEY (id_evento) REFERENCES public.eventos(id_evento);


--
-- Name: reservas_sala reservas_sala_id_sala_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservas_sala
    ADD CONSTRAINT reservas_sala_id_sala_fkey FOREIGN KEY (id_sala) REFERENCES public.salas(id_sala);


--
-- Name: reservas_sala reservas_sala_id_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservas_sala
    ADD CONSTRAINT reservas_sala_id_usuario_fkey FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario);


--
-- Name: sala_equipamiento sala_equipamiento_id_equipamiento_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sala_equipamiento
    ADD CONSTRAINT sala_equipamiento_id_equipamiento_fkey FOREIGN KEY (id_equipamiento) REFERENCES public.equipamiento(id_equipamiento);


--
-- Name: sala_equipamiento sala_equipamiento_id_sala_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sala_equipamiento
    ADD CONSTRAINT sala_equipamiento_id_sala_fkey FOREIGN KEY (id_sala) REFERENCES public.salas(id_sala);


--
-- Name: solicitudes_evento solicitudes_evento_id_agrupacion_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.solicitudes_evento
    ADD CONSTRAINT solicitudes_evento_id_agrupacion_fkey FOREIGN KEY (id_agrupacion) REFERENCES public.agrupaciones(id_agrupacion);


--
-- Name: solicitudes_evento solicitudes_evento_id_contratacion_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.solicitudes_evento
    ADD CONSTRAINT solicitudes_evento_id_contratacion_fkey FOREIGN KEY (id_contratacion) REFERENCES public.contrataciones(id_contratacion);


--
-- Name: solicitudes_evento solicitudes_evento_id_evento_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.solicitudes_evento
    ADD CONSTRAINT solicitudes_evento_id_evento_fkey FOREIGN KEY (id_evento) REFERENCES public.eventos(id_evento);


--
-- Name: solicitudes_evento solicitudes_evento_id_musico_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.solicitudes_evento
    ADD CONSTRAINT solicitudes_evento_id_musico_fkey FOREIGN KEY (id_musico) REFERENCES public.musicos(id_musico);


--
-- Name: usuarios usuarios_id_rol_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_id_rol_fkey FOREIGN KEY (id_rol) REFERENCES public.roles(id_rol);


--
-- PostgreSQL database dump complete
--

\unrestrict OxWEuI8qRflsFExZabkx0Hwsdc8vqgcLszXRjgqqm6l5Ik7psGZEqubgN0YR5ig

