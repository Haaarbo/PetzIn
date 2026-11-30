SET NAMES utf8mb4;

INSERT INTO species (id, name_specie) VALUES
    (1, 'Cachorro'),
    (2, 'Gato'),
    (3, 'Outro');

-- uma "sem raça definida" por espécie
INSERT INTO breeds (id, species_id, name_breed) VALUES
    (1, 1, 'Sem raça definida (cachorro)'),
    (2, 1, 'Labrador'),
    (3, 1, 'Poodle'),
    (4, 1, 'Golden Retriever'),
    (5, 1, 'Shih Tzu'),
    (6, 2, 'Sem raça definida (gato)'),
    (7, 2, 'Siamês'),
    (8, 2, 'Persa'),
    (9, 3, 'Sem raça definida (outro)');

-- exemplo do enunciado: Carlos, Rex e Bolinha no canil 5
INSERT INTO owners (id, cpf, name_owner) VALUES
    (1, '52998224725', 'Carlos Almeida');

INSERT INTO phones (owners_id, phone_number) VALUES
    (1, '11999999999');

INSERT INTO pets (id, breeds_id, owners_id, name_pet) VALUES
    (1, 2, 1, 'Rex'),
    (2, 3, 1, 'Bolinha');

INSERT INTO reservations (id, kennels_id, checkin, checkout, total_amount, created, modified) VALUES
    (901, 5, '2023-11-10', '2023-11-15', 350.00, '2023-11-01 10:00:00', '2023-11-01 10:00:00');

INSERT INTO pets_reservations (pets_id, reservations_id) VALUES
    (1, 901),
    (2, 901);
