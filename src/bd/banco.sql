-- ============================================================
-- NÃO JOGA FORA
-- banco.sql
-- Scripts de criação das tabelas do banco de dados
-- ============================================================

-- Criação do banco/schema lógico
DROP SCHEMA IF EXISTS nao_joga_fora CASCADE;
CREATE SCHEMA nao_joga_fora;
SET search_path TO nao_joga_fora;

-- ============================================================
-- TABELA: USUARIO
-- ============================================================
CREATE TABLE usuario (
    id_usuario      BIGSERIAL PRIMARY KEY,
    nome            VARCHAR(120) NOT NULL,
    email           VARCHAR(150) NOT NULL UNIQUE,
    senha           VARCHAR(255) NOT NULL,
    telefone        VARCHAR(20),
    endereco        VARCHAR(255),
    data_cadastro   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- TABELA: LOCALIZACAO
-- ============================================================
CREATE TABLE localizacao (
    id_localizacao  BIGSERIAL PRIMARY KEY,
    endereco        VARCHAR(255) NOT NULL,
    cep             VARCHAR(9),
    latitude        NUMERIC(9,6),
    longitude       NUMERIC(9,6),
    bairro          VARCHAR(100),
    cidade          VARCHAR(100),
    estado          CHAR(2),
    id_usuario      BIGINT NOT NULL,

    CONSTRAINT fk_localizacao_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario)
);

-- ============================================================
-- TABELA: CATEGORIA
-- ============================================================
CREATE TABLE categoria (
    id_categoria   BIGSERIAL PRIMARY KEY,
    nome           VARCHAR(80) NOT NULL UNIQUE,
    descricao      VARCHAR(255)
);

-- ============================================================
-- TABELA: ITEM
-- ============================================================
CREATE TABLE item (
    id_item                   BIGSERIAL PRIMARY KEY,
    titulo                    VARCHAR(150),
    descricao                 TEXT,
    tipo_item                 VARCHAR(30) NOT NULL,
    estado_conservacao        VARCHAR(50),
    condicao                  VARCHAR(50),
    status                    VARCHAR(30),
    data_disponibilizacao     DATE,
    data_validade             DATE,
    foto                      VARCHAR(500),
    id_usuario                BIGINT NOT NULL,
    id_categoria              BIGINT NOT NULL,
    id_localizacao            BIGINT NOT NULL,

    CONSTRAINT fk_item_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario),

    CONSTRAINT fk_item_categoria
        FOREIGN KEY (id_categoria)
        REFERENCES categoria(id_categoria),

    CONSTRAINT fk_item_localizacao
        FOREIGN KEY (id_localizacao)
        REFERENCES localizacao(id_localizacao)
);

-- ============================================================
-- TABELA: PEDIDO
-- ============================================================
CREATE TABLE pedido (
    id_pedido          BIGSERIAL PRIMARY KEY,
    titulo             VARCHAR(150) NOT NULL,
    descricao          TEXT,
    tipo_item          VARCHAR(30) NOT NULL,
    raio_alcance       NUMERIC(8,2),
    quantidade         INTEGER NOT NULL,
    data_publicacao    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status             VARCHAR(30),
    id_usuario         BIGINT NOT NULL,
    id_categoria       BIGINT NOT NULL,

    CONSTRAINT fk_pedido_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario),

    CONSTRAINT fk_pedido_categoria
        FOREIGN KEY (id_categoria)
        REFERENCES categoria(id_categoria)
);

-- ============================================================
-- TABELA: RESERVA
-- ============================================================
CREATE TABLE reserva (
    id_reserva          BIGSERIAL PRIMARY KEY,
    data_reserva        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status              VARCHAR(30),
    fichas_utilizadas   INTEGER,
    horario_retirada    TIMESTAMP,
    local_retirada      VARCHAR(255),
    qr_code             VARCHAR(255),
    id_usuario          BIGINT NOT NULL,
    id_item             BIGINT NOT NULL,
    id_pedido           BIGINT,

    CONSTRAINT fk_reserva_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario),

    CONSTRAINT fk_reserva_item
        FOREIGN KEY (id_item)
        REFERENCES item(id_item),

    CONSTRAINT fk_reserva_pedido
        FOREIGN KEY (id_pedido)
        REFERENCES pedido(id_pedido)
);

-- ============================================================
-- TABELA: FICHA
-- ============================================================
CREATE TABLE ficha (
    id_ficha            BIGSERIAL PRIMARY KEY,
    quantidade          INTEGER NOT NULL,
    tipo_movimentacao   VARCHAR(30) NOT NULL,
    data_movimentacao   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_usuario          BIGINT NOT NULL,
    id_item             BIGINT NOT NULL,
    id_reserva          BIGINT,

    CONSTRAINT fk_ficha_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario),

    CONSTRAINT fk_ficha_item
        FOREIGN KEY (id_item)
        REFERENCES item(id_item),

    CONSTRAINT fk_ficha_reserva
        FOREIGN KEY (id_reserva)
        REFERENCES reserva(id_reserva)
);

-- ============================================================
-- TABELA: AVALIACAO
-- ============================================================
CREATE TABLE avaliacao (
    id_avaliacao           BIGSERIAL PRIMARY KEY,
    nota                   SMALLINT NOT NULL,
    comentario             TEXT,
    data_avaliacao         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_usuario_avaliador   BIGINT NOT NULL,
    id_usuario_avaliado    BIGINT NOT NULL,
    id_reserva             BIGINT NOT NULL,

    CONSTRAINT fk_avaliacao_avaliador
        FOREIGN KEY (id_usuario_avaliador)
        REFERENCES usuario(id_usuario),

    CONSTRAINT fk_avaliacao_avaliado
        FOREIGN KEY (id_usuario_avaliado)
        REFERENCES usuario(id_usuario),

    CONSTRAINT fk_avaliacao_reserva
        FOREIGN KEY (id_reserva)
        REFERENCES reserva(id_reserva)
);

-- ============================================================
-- FIM DO SCRIPT
-- ============================================================
