
const API = 'http://localhost:3000';

let tutoresGlobal = [];

async function requisicao(url, opcoes = {}) {
    const resposta = await fetch(API + url, opcoes);

    const dados = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
        throw new Error(dados.erro || 'Erro ao realizar operação.');
    }

    return dados;
}

async function login() {
    const email = document.getElementById('email').value.trim();
    const senha = document.getElementById('senha').value;

    const mensagem = document.getElementById('msgLogin');

    if (!email || !senha) {
        mensagem.innerText = 'Preencha o e-mail e a senha.';
        return;
    }

    try {
        const dados = await requisicao('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, senha })
        });

        document.getElementById('login').style.display = 'none';
        document.getElementById('sistema').style.display = 'block';

        mensagem.innerText = '';

        await carregarTudo();

    } catch (erro) {
        mensagem.innerText = erro.message.includes('Failed to fetch')
            ? 'Servidor não está rodando. Execute npm run dev.'
            : erro.message;
    }
}

async function carregarTudo() {
    await Promise.all([
        carregarTutores(),
        carregarAgendamentos()
    ]);
}


async function carregarTutores() {
    try {
        const busca = document.getElementById('busca').value;

        tutoresGlobal = await requisicao(
            '/tutores?busca=' + encodeURIComponent(busca)
        );

        document.getElementById('pTutor').innerHTML =
            tutoresGlobal.map(t => `
                <option value="${t.id_tutor}">
                    ${t.nome}
                </option>
            `).join('');

        const pets = await requisicao('/pets');

        document.getElementById('aPet').innerHTML =
            pets.map(p => `
                <option
                    value="${p.id_pet}"
                    data-tutor="${p.id_tutor}">
                    ${p.nome} - ${p.tutor ? p.tutor.nome : ''}
                </option>
            `).join('');

        document.getElementById('listaTutores').innerHTML = `
            <table>
                <tr>
                    <th>Nome</th>
                    <th>CPF</th>
                    <th>Telefone</th>
                    <th>Pets</th>
                    <th>Ação</th>
                </tr>

                ${tutoresGlobal.map(t => `
                    <tr>
                        <td>
                            <input
                                value="${t.nome || ''}"
                                id="n${t.id_tutor}">
                        </td>

                        <td>${t.cpf || ''}</td>

                        <td>
                            <input
                                value="${t.telefone || ''}"
                                id="tel${t.id_tutor}">
                        </td>

                        <td>
                            ${(t.pets || []).map(p => p.nome).join(', ')}
                        </td>

                        <td>
                            <button onclick="editarTutor(${t.id_tutor})">
                                Salvar Edição
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </table>
        `;

    } catch (erro) {
        console.error('Erro ao carregar tutores:', erro);
        alert('Não foi possível carregar os tutores: ' + erro.message);
    }
}


async function salvarTutor() {
    const nome = document.getElementById('tNome').value.trim();
    const cpf = document.getElementById('tCpf').value.trim();
    const telefone = document.getElementById('tTel').value.trim();
    const email = document.getElementById('tEmail').value.trim();

    if (!nome || !cpf || !telefone || !email) {
        alert('Preencha todos os campos do tutor.');
        return;
    }

    try {
        await requisicao('/tutores', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nome,
                cpf,
                telefone,
                email
            })
        });

        alert('Tutor cadastrado com sucesso!');

        document.getElementById('tNome').value = '';
        document.getElementById('tCpf').value = '';
        document.getElementById('tTel').value = '';
        document.getElementById('tEmail').value = '';

        await carregarTutores();

    } catch (erro) {
        alert('Erro ao cadastrar tutor: ' + erro.message);
    }
}


async function editarTutor(id) {
    try {
        const nome = document.getElementById('n' + id).value.trim();
        const telefone = document.getElementById('tel' + id).value.trim();

        if (!nome) {
            alert('O nome do tutor não pode ficar vazio.');
            return;
        }

        await requisicao('/tutores/' + id, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nome,
                telefone
            })
        });

        alert('Tutor atualizado com sucesso!');

        await carregarTutores();

    } catch (erro) {
        alert('Erro ao atualizar tutor: ' + erro.message);
    }
}


async function salvarPet() {
    const idTutor = document.getElementById('pTutor').value;
    const nome = document.getElementById('pNome').value.trim();
    const especie = document.getElementById('pEspecie').value;
    const raca = document.getElementById('pRaca').value.trim();
    const idade = document.getElementById('pIdade').value;

    if (!idTutor || !nome || !especie || idade === '') {
        alert('Preencha os campos obrigatórios do pet.');
        return;
    }

    if (Number(idade) < 0 || !Number.isInteger(Number(idade))) {
        alert('Informe uma idade válida.');
        return;
    }

    try {
        await requisicao('/pets', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id_tutor: Number(idTutor),
                nome,
                especie,
                raca,
                idade: Number(idade)
            })
        });

        alert('Pet cadastrado com sucesso!');

        document.getElementById('pNome').value = '';
        document.getElementById('pEspecie').value = '';
        document.getElementById('pRaca').value = '';
        document.getElementById('pIdade').value = '';

        await carregarTutores();

    } catch (erro) {
        alert('Erro ao cadastrar pet: ' + erro.message);
    }
}

async function carregarAgendamentos() {
    try {
        const lista = await requisicao('/agendamentos');

        document.getElementById('listaAg').innerHTML = `
            <table>
                <tr>
                    <th>Data</th>
                    <th>Pet</th>
                    <th>Tutor</th>
                    <th>Descrição</th>
                    <th>Nova Data</th>
                </tr>

                ${lista.map(a => `
                    <tr>
                        <td>
                            ${a.data_agendamento
                                ? new Date(a.data_agendamento).toLocaleString('pt-BR')
                                : ''}
                        </td>

                        <td>
                            ${a.pet ? a.pet.nome : ''}
                        </td>

                        <td>
                            ${a.tutor
                                ? a.tutor.nome
                                : (a.pet && a.pet.tutor
                                    ? a.pet.tutor.nome
                                    : '')}
                        </td>

                        <td>
                            ${a.descricao || ''}
                        </td>

                        <td>
                            <input
                                type="datetime-local"
                                id="d${a.id_agendamento}">

                            <button onclick="atualizarData(${a.id_agendamento})">
                                Atualizar
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </table>
        `;

    } catch (erro) {
        console.error('Erro ao carregar agendamentos:', erro);
        alert('Erro ao carregar agendamentos: ' + erro.message);
    }
}

async function salvarAgendamento() {
    const select = document.getElementById('aPet');

    const opcao = select.options[select.selectedIndex];

    if (!opcao || !select.value) {
        alert('Cadastre ou selecione um pet primeiro.');
        return;
    }

    const data = document.getElementById('aData').value;
    const descricao = document.getElementById('aDesc').value.trim();

    if (!data) {
        alert('Informe a data do agendamento.');
        return;
    }

    try {
        await requisicao('/agendamentos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id_pet: Number(select.value),
                id_tutor: Number(opcao.dataset.tutor),
                data_agendamento: data,
                descricao
            })
        });

        alert('Agendamento realizado com sucesso!');

        document.getElementById('aData').value = '';
        document.getElementById('aDesc').value = '';

        await carregarAgendamentos();

    } catch (erro) {
        alert('Erro ao realizar agendamento: ' + erro.message);
    }
}

async function atualizarData(id) {
    const novaData = document.getElementById('d' + id).value;

    if (!novaData) {
        alert('Selecione uma nova data.');
        return;
    }

    try {
        await requisicao('/agendamentos/' + id, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                data_agendamento: novaData,
                status: 'Agendado'
            })
        });

        alert('Data do agendamento atualizada!');

        await carregarAgendamentos();

    } catch (erro) {
        alert('Erro ao atualizar agendamento: ' + erro.message);
    }
}
