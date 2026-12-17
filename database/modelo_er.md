# Modelo de datos de StageUp

Base de datos **PostgreSQL** con 16 tablas. El script completo está en [`stageup_bd.sql`](stageup_bd.sql) y se puede ejecutar varias veces sin perder datos.

![Diagrama entidad-relación](modelo_er.png)

<details>
<summary>Código del diagrama (Mermaid)</summary>

```mermaid
erDiagram
    ROLES ||--o{ USUARIOS : "tiene"
    USUARIOS ||--o| MUSICOS : "perfil musical"
    USUARIOS ||--o{ LOG_ACCESOS : "genera"
    USUARIOS ||--o{ RECUPERACION_CONTRASENA : "solicita"
    MUSICOS ||--o{ AGRUPACIONES : "crea"
    AGRUPACIONES ||--o{ INTEGRANTES : "reune a"
    MUSICOS ||--o{ INTEGRANTES : "participa como"
    AGRUPACIONES ||--o{ INVITACIONES : "invita desde"
    MUSICOS ||--o{ INVITACIONES : "envía o recibe"
    SALAS ||--o{ SALA_EQUIPAMIENTO : "incluye"
    EQUIPAMIENTO ||--o{ SALA_EQUIPAMIENTO : "está en"
    SALAS ||--o{ RESERVAS_SALA : "se reserva"
    USUARIOS ||--o{ RESERVAS_SALA : "reserva"
    USUARIOS ||--o{ EVENTOS : "organiza"
    EVENTOS ||--o{ RESERVAS_EVENTO : "ocupa espacio"
    ESPACIOS_EVENTO ||--o{ RESERVAS_EVENTO : "se reserva"
    EVENTOS ||--o{ CONTRATACIONES : "contrata"
    AGRUPACIONES ||--o{ CONTRATACIONES : "es contratada"

    ROLES { int id_rol PK
            string nombre }
    USUARIOS { int id_usuario PK
               int id_rol FK
               string nombre
               string correo
               string contrasena_hash
               boolean activo }
    MUSICOS { int id_musico PK
              int id_usuario FK
              string instrumento
              string genero_musical
              string nivel_experiencia
              int numero_presentaciones
              boolean activo }
    LOG_ACCESOS { int id_log PK
                  int id_usuario FK
                  string evento
                  string ip
                  string navegador }
    RECUPERACION_CONTRASENA { int id_recuperacion PK
                              int id_usuario FK
                              string token_hash
                              timestamp expira_en }
    AGRUPACIONES { int id_agrupacion PK
                   int id_musico_creador FK
                   string nombre
                   string genero_musical
                   boolean activo }
    INTEGRANTES { int id_integrante PK
                  int id_agrupacion FK
                  int id_musico FK
                  boolean es_lider
                  boolean activo }
    INVITACIONES { int id_invitacion PK
                   int id_agrupacion FK
                   int id_musico_remitente FK
                   int id_musico_invitado FK
                   string estado }
    EQUIPAMIENTO { int id_equipamiento PK
                   string nombre
                   boolean activo }
    SALAS { int id_sala PK
            string nombre
            decimal precio_hora
            int capacidad
            boolean activo }
    SALA_EQUIPAMIENTO { int id_sala "PK, FK"
                        int id_equipamiento "PK, FK"
                        int cantidad }
    RESERVAS_SALA { int id_reserva_sala PK
                    int id_sala FK
                    int id_usuario FK
                    date fecha
                    time hora_inicio
                    time hora_fin
                    decimal monto_total
                    string estado }
    ESPACIOS_EVENTO { int id_espacio PK
                      string nombre
                      int capacidad
                      decimal precio_evento
                      boolean activo }
    EVENTOS { int id_evento PK
              int id_organizador FK
              string nombre
              date fecha_evento
              string estado }
    RESERVAS_EVENTO { int id_reserva_evento PK
                      int id_espacio FK
                      int id_evento FK
                      decimal monto_total
                      string estado }
    CONTRATACIONES { int id_contratacion PK
                     int id_evento FK
                     int id_agrupacion FK
                     decimal monto_acordado
                     decimal monto_comision
                     decimal monto_agrupacion
                     string estado }
```

</details>

## Tablas

| Módulo | Tablas |
|---|---|
| Usuarios y autenticación | `roles`, `usuarios`, `log_accesos`, `recuperacion_contrasena` |
| Músicos | `musicos` |
| Agrupaciones | `agrupaciones`, `integrantes`, `invitaciones` |
| Salas de ensayo | `salas`, `reservas_sala` |
| Equipamiento | `equipamiento`, `sala_equipamiento` |
| Espacios para eventos | `espacios_evento`, `reservas_evento` |
| Eventos | `eventos` |
| Contrataciones | `contrataciones` |

## Reglas que garantiza la propia base de datos

| Regla | Cómo se asegura |
|---|---|
| Nada se borra de verdad | Columna `activo` (catálogos) o `estado` (trámites) |
| Un correo no se repite, sin importar mayúsculas | Índice único sobre `LOWER(correo)` |
| No hay dos agrupaciones activas con el mismo nombre | Índice único parcial |
| Cada agrupación tiene un solo líder activo | Índice único parcial (`es_lider`) |
| Un músico no está dos veces en la misma agrupación | Índice único parcial |
| No se invita dos veces al mismo músico mientras esté pendiente | Índice único parcial |
| Nadie puede invitarse a sí mismo | `CHECK` |
| Una invitación respondida siempre tiene fecha de respuesta | `CHECK` |
| **Dos reservas de la misma sala no pueden cruzarse en horario** | `EXCLUDE USING gist` (extensión `btree_gist`) |
| **Dos eventos no pueden usar el mismo espacio a la vez** | `EXCLUDE USING gist` |
| Un evento tiene como máximo un espacio confirmado | Índice único parcial |
| La hora de fin es posterior a la de inicio | `CHECK` |
| El monto de una reserva de sala = horas × precio por hora | Columna calculada (`GENERATED ... STORED`) |
| Comisión y pago a la agrupación (Bs 1000 → Bs 100 y Bs 900) | Columnas calculadas; no se pueden escribir a mano |
| El precio se guarda al reservar, así un cambio posterior no altera lo ya registrado | `precio_hora_aplicado`, `monto_total` |
| No se contrata dos veces a la misma agrupación para un evento vigente | Índice único parcial |
