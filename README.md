# PetzIn

Sistema web para o hotel e creche de pets PetzIn (desafio técnico). Cadastra donos, pets e reservas e controla a lotação dos 15 canis.

## Como rodar

Requer apenas Docker com Docker Compose.

~~~bash
git clone https://github.com/Haaarbo/PetzIn.git
cd PetzIn
docker compose up --build
~~~

A primeira execução leva alguns minutos. Depois ficam disponíveis:

- Interface: http://localhost:3000
- API: http://localhost:8080/api
- MySQL: `localhost:3306` (banco `petzin_db`, usuário e senha `root`)

As portas 3000, 8080 e 3306 precisam estar livres. `docker compose down` para parar e `docker compose down -v` para apagar também o banco.

O banco já inicia com as tabelas, os 15 canis (diária de R$ 70,00), espécies, raças e o exemplo do enunciado (Carlos Almeida, Rex e Bolinha, reserva 901).

## Tecnologias

- MySQL 8 no banco, pela natureza relacional dos dados.
- CakePHP 5 na API, que já inclui ORM, validação e rotas REST.
- React com Vite na interface.
- nginx serve a interface e repassa `/api` para a API, o que evita configurar CORS.
- Docker Compose sobe tudo com um comando.

## Problemas do JSON antigo

O rascunho guarda tudo em um único registro. Isso gera:

- dados do dono repetidos em cada reserva;
- dois pets em um texto só ("Rex e Bolinha"), sem como tratar cada um;
- dono e pets sem identificador, só nome;
- canil e valor sem relação com nada (nada garante os 15 canis nem a diária);
- datas sem regra, permitindo saída antes da entrada ou dois pets no mesmo canil ao mesmo tempo;
- raça e espécie digitadas livremente, então "Labrador" e "Labradro" viram valores diferentes.

Se o Carlos mudar de telefone, o JSON exige alterar todas as reservas dele, e qualquer uma esquecida fica com dado diferente. No modelo novo, o telefone é um registro da tabela `phones` ligado ao dono e é alterado uma única vez.

Para buscar o histórico do Rex, o JSON só permite procurar o texto "Rex e Bolinha", o que falha com homônimos e variações de escrita. No modelo novo, cada pet tem um `id` e as reservas dele são encontradas pela tabela `pets_reservations` (`GET /api/pets/{id}/reservations`, ou o botão Histórico na tela de pets). O enunciado cita histórico médico, e o sistema entrega o histórico de hospedagens. Um histórico médico seria uma tabela nova ligada ao pet.

## Modelo de dados

![Diagrama do banco](docs/diagrama.png)

- owners (id, cpf, name_owner)
- phones (id, #owners_id, phone_number)
- species (id, name_specie)
- breeds (id, #species_id, name_breed)
- pets (id, #owners_id, #breeds_id, name_pet)
- kennels (id, daily_rate)
- reservations (id, #kennels_id, checkin, checkout, total_amount, created, modified)
- pets_reservations (#pets_id, #reservations_id)

Decisões:

- Telefone em tabela própria, pois um dono pode ter vários (1ª forma normal).
- `total_amount` fica na reserva para guardar o valor cobrado na época, mesmo que a diária mude depois.
- Pet e reserva são N:M, resolvido por `pets_reservations` (até 2 pets por reserva).
- A raça determina a espécie, então só `breeds` referencia `species` (3ª forma normal).
- São únicos o CPF, o nome da espécie, o telefone e o nome da raça dentro da espécie. As datas não são únicas, já que vários pets podem entrar no mesmo dia em canis diferentes.

O modelo do Workbench está em `database/petzin_model.mwb` e o SQL em `database/init/`.

## Regras de negócio

- São 15 canis, com diária fixa por canil. O total é a diária vezes o número de noites.
- Até 2 pets por reserva, do mesmo dono (considerado "mesma família").
- A reserva é recusada se o canil estiver ocupado no período, se o pet já tiver reserva no período ou se o hotel estiver lotado. Sem canil informado, é usado o primeiro livre.
- No dia da saída o canil fica livre para uma nova entrada.
- Reserva cancelada continua no histórico, marcada como cancelada, e libera o canil.

## API

Rotas REST em `/api` (`owners`, `phones`, `species`, `breeds`, `pets`, `kennels` e `reservations`), cada uma com listar, ver, criar, alterar e excluir, além de:

- `GET /api/pets/{id}/reservations`: histórico do pet
- `GET /api/kennels/available?checkin=AAAA-MM-DD&checkout=AAAA-MM-DD`: canis livres no período

~~~bash
curl -X POST http://localhost:8080/api/reservations \
  -H 'Content-Type: application/json' \
  -d '{"pet_ids": [1, 2], "checkin": "2026-12-10", "checkout": "2026-12-15"}'
~~~

Os erros usam o código HTTP correspondente, com mensagem em português: `404` para ID inexistente, `422` para dado inválido (data errada, pet inexistente, mais de 2 pets, pets de donos diferentes) e `409` para conflito (canil ocupado, hotel lotado, registro em uso).

## Interface

Telas de início (resumo do dia), reservas, pets, donos, espécies e raças. As listas têm busca e paginação.

## Limitações

- Não há autenticação, e as credenciais do `docker-compose.yml` são de desenvolvimento.
- Duas reservas simultâneas para o mesmo canil poderiam passar juntas pela verificação.
- Busca e paginação são feitas no navegador. Com muitos registros, o ideal seria fazer na API.
- Algumas checagens existem só na interface: bloquear a exclusão de pet com histórico, o limite de 5 telefones e os dígitos do CPF.
- Não há testes automatizados.
