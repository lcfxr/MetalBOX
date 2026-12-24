-- =============================================
-- METALBOX - Script de creación de la base de datos
-- Autora: Nerea
-- =============================================

-- 1. CREAR LA BASE DE DATOS
-- OJO: borra metalbox entera y la crea de cero
DROP DATABASE IF EXISTS metalbox;

CREATE DATABASE metalbox
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE metalbox;

-- 2. TABLAS PRINCIPALES (las 5 entidades)

-- Géneros musicales: metal, punk, indie...
CREATE TABLE genero (
  id_genero INT AUTO_INCREMENT PRIMARY KEY,
  nombre    VARCHAR(40) NOT NULL UNIQUE
);

-- Personas con cuenta en la app
CREATE TABLE usuario (
  id_usuario      INT AUTO_INCREMENT PRIMARY KEY,
  nombre_usuario  VARCHAR(30)  NOT NULL UNIQUE,
  correo          VARCHAR(100) NOT NULL UNIQUE,
  contrasena_hash CHAR(60)     NOT NULL,
  tipo            ENUM('fan','grupo','sala','admin') NOT NULL DEFAULT 'fan',
  ciudad          VARCHAR(60),
  foto_url        VARCHAR(255),
  fecha_registro  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Ficha pública de cada sala
CREATE TABLE sala (
  id_sala     INT AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(100) NOT NULL,
  ciudad      VARCHAR(60)  NOT NULL,
  direccion   VARCHAR(150),
  foto_url    VARCHAR(255),
  descripcion TEXT,
  id_gestor   INT,
  FOREIGN KEY (id_gestor) REFERENCES usuario(id_usuario) ON DELETE SET NULL
);

-- Ficha pública de cada grupo
CREATE TABLE grupo (
  id_grupo    INT AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(100) NOT NULL,
  ciudad      VARCHAR(60),
  foto_url    VARCHAR(255),
  descripcion TEXT,
  id_gestor   INT,
  FOREIGN KEY (id_gestor) REFERENCES usuario(id_usuario) ON DELETE SET NULL
);

-- Conciertos que publican los usuarios
CREATE TABLE concierto (
  id_concierto    INT AUTO_INCREMENT PRIMARY KEY,
  fecha           DATE     NOT NULL,
  hora            TIME     NOT NULL,
  cartel_url      VARCHAR(255),
  enlace_entradas VARCHAR(255),
  fecha_creacion  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_sala         INT      NOT NULL,
  id_usuario      INT,
  -- Contra los duplicados: misma sala, día y hora no se repite
  UNIQUE (id_sala, fecha, hora),
  FOREIGN KEY (id_sala)    REFERENCES sala(id_sala)       ON DELETE RESTRICT,
  FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE SET NULL
);

-- 3. RESEÑAS (relación ternaria: usuario, concierto y grupo)
CREATE TABLE resena (
  id_resena    INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario   INT      NOT NULL,
  id_concierto INT,
  id_grupo     INT,
  nota         TINYINT  NOT NULL,
  comentario   TEXT,
  fecha_resena DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (nota BETWEEN 1 AND 5),
  FOREIGN KEY (id_usuario)   REFERENCES usuario(id_usuario)     ON DELETE CASCADE,
  FOREIGN KEY (id_concierto) REFERENCES concierto(id_concierto) ON DELETE CASCADE,
  FOREIGN KEY (id_grupo)     REFERENCES grupo(id_grupo)         ON DELETE RESTRICT
);

-- 4. TABLAS DE LAS RELACIONES N:M (clave primaria doble)

-- Qué grupos tocan en cada concierto (orden 1 = cabeza de cartel)
CREATE TABLE toca (
  id_concierto INT     NOT NULL,
  id_grupo     INT     NOT NULL,
  orden        TINYINT NOT NULL,
  PRIMARY KEY (id_concierto, id_grupo),
  FOREIGN KEY (id_concierto) REFERENCES concierto(id_concierto) ON DELETE CASCADE,
  FOREIGN KEY (id_grupo)     REFERENCES grupo(id_grupo)         ON DELETE RESTRICT
);

-- Géneros de cada grupo
CREATE TABLE grupo_genero (
  id_grupo  INT NOT NULL,
  id_genero INT NOT NULL,
  PRIMARY KEY (id_grupo, id_genero),
  FOREIGN KEY (id_grupo)  REFERENCES grupo(id_grupo)   ON DELETE RESTRICT,
  FOREIGN KEY (id_genero) REFERENCES genero(id_genero) ON DELETE RESTRICT
);

-- Géneros favoritos de cada usuario
CREATE TABLE prefiere (
  id_usuario INT NOT NULL,
  id_genero  INT NOT NULL,
  PRIMARY KEY (id_usuario, id_genero),
  FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  FOREIGN KEY (id_genero)  REFERENCES genero(id_genero)   ON DELETE RESTRICT
);

-- "Asistí": conciertos a los que fui
CREATE TABLE asistencia (
  id_usuario    INT      NOT NULL,
  id_concierto  INT      NOT NULL,
  fecha_marcado DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario, id_concierto),
  FOREIGN KEY (id_usuario)   REFERENCES usuario(id_usuario)     ON DELETE CASCADE,
  FOREIGN KEY (id_concierto) REFERENCES concierto(id_concierto) ON DELETE CASCADE
);

-- "Asistiré": conciertos a los que quiero ir
CREATE TABLE quiere_asistir (
  id_usuario    INT      NOT NULL,
  id_concierto  INT      NOT NULL,
  fecha_marcado DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario, id_concierto),
  FOREIGN KEY (id_usuario)   REFERENCES usuario(id_usuario)     ON DELETE CASCADE,
  FOREIGN KEY (id_concierto) REFERENCES concierto(id_concierto) ON DELETE CASCADE
);

-- Un usuario (seguidor) sigue a otro (seguido)
CREATE TABLE sigue_usuario (
  id_seguidor       INT      NOT NULL,
  id_seguido        INT      NOT NULL,
  fecha_seguimiento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_seguidor, id_seguido),
  FOREIGN KEY (id_seguidor) REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  FOREIGN KEY (id_seguido)  REFERENCES usuario(id_usuario) ON DELETE CASCADE
);

-- Un usuario sigue a una sala
CREATE TABLE sigue_sala (
  id_usuario        INT      NOT NULL,
  id_sala           INT      NOT NULL,
  fecha_seguimiento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario, id_sala),
  FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  FOREIGN KEY (id_sala)    REFERENCES sala(id_sala)       ON DELETE RESTRICT
);

-- Un usuario sigue a un grupo
CREATE TABLE sigue_grupo (
  id_usuario        INT      NOT NULL,
  id_grupo          INT      NOT NULL,
  fecha_seguimiento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario, id_grupo),
  FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  FOREIGN KEY (id_grupo)   REFERENCES grupo(id_grupo)     ON DELETE RESTRICT
);

-- 5. COMPROBAR: deben salir 14 tablas
SHOW TABLES;
