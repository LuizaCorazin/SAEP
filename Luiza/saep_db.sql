CREATE DATABASE IF NOT EXISTS saep_db;
USE saep_db;

CREATE TABLE usuario (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  data_expiracao_sessao DATETIME NULL
);

CREATE TABLE tutor (
  id_tutor INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  cpf_criptografado TEXT NOT NULL,
  telefone VARCHAR(20),
  email VARCHAR(100)
);

CREATE TABLE pet (
  id_pet INT AUTO_INCREMENT PRIMARY KEY,
  id_tutor INT NOT NULL,
  nome VARCHAR(100) NOT NULL,
  especie VARCHAR(50) NOT NULL,
  raca VARCHAR(50),
  idade INT,
  FOREIGN KEY (id_tutor) REFERENCES tutor(id_tutor) ON DELETE CASCADE
);

CREATE TABLE agendamento (
  id_agendamento INT AUTO_INCREMENT PRIMARY KEY,
  id_pet INT NOT NULL,
  id_tutor INT NOT NULL,
  data_agendamento DATETIME NOT NULL,
  descricao VARCHAR(255),
  status VARCHAR(20) DEFAULT 'Agendado',
  FOREIGN KEY (id_pet) REFERENCES pet(id_pet) ON DELETE CASCADE,
  FOREIGN KEY (id_tutor) REFERENCES tutor(id_tutor) ON DELETE CASCADE
);

-- 3 usuarios - senha de todos é 123456 com hash bcrypt
INSERT INTO usuario (nome, email, senha_hash) VALUES
('luiza','luiza@clinica.com','$2b$10$7Q8vYbK1J9fZ8vYbK1J9fOZ8vYbK1J9fZ8vYbK1J9fZ8vYbK1J9f'),
('bea Vet','bea@clinica.com','$2b$10$7Q8vYbK1J9fZ8vYbK1J9fOZ8vYbK1J9fZ8vYbK1J9fZ8vYbK1J9f'),
('Maria fernanda','mariafer@clinica.com','$2b$10$7Q8vYbK1J9fZ8vYbK1J9fOZ8vYbK1J9fZ8vYbK1J9fZ8vYbK1J9f');

-- 3 tutores - CPF já criptografado com AES (exemplo, o sistema criptografa de verdade no cadastro)
INSERT INTO tutor (nome, cpf_criptografado, telefone, email) VALUES
('petrao','U2FsdGVkX1+abc123','(19) 99999-1111','joao@email.com'),
('marina','U2FsdGVkX1+def456','(19) 99999-2222','bia@email.com'),
('clarao','U2FsdGVkX1+ghi789','(19) 99999-3333','pedro@email.com');

-- 3 pets
INSERT INTO pet (id_tutor, nome, especie, raca, idade) VALUES
(1,'tutu','Cachorro','Labrador',4),
(2,'catarina','Gato','Siamês',2),
(3,'bibi','Cachorro','Bulldog',5);

-- 3 agendamentos
INSERT INTO agendamento (id_pet, id_tutor, data_agendamento, descricao, status) VALUES
(1,1,'2026-11-05 10:00:00','Vacinação anual','Agendado'),
(2,2,'2026-10-06 14:00:00','Consulta de rotina','Agendado'),
(3,3,'2026-09-07 09:30:00','Banho e tosa','Agendado');