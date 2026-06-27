
const express = require('express');
const db = require('./db');

const app = express();

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: false })); 
app.use(express.static('public'));

// Função Nativa para Validar CPF
function validarCPF(cpf) {
    cpf = cpf.replace(/\D/g, '');
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
    let soma = 0, resto;
    for (let i = 1; i <= 9; i++) soma += parseInt(cpf.substring(i - 1, i)) * (11 - i);
    resto = (soma * 10) % 11;
    if ((resto === 10) || (resto === 11)) resto = 0;
    if (resto !== parseInt(cpf.substring(9, 10))) return false;
    soma = 0;
    for (let i = 1; i <= 10; i++) soma += parseInt(cpf.substring(i - 1, i)) * (12 - i);
    resto = (soma * 10) % 11;
    if ((resto === 10) || (resto === 11)) resto = 0;
    return resto === parseInt(cpf.substring(10, 11));
}

// Função Nativa para Validar CNPJ
function validarCNPJ(cnpj) {
    cnpj = cnpj.replace(/\D/g, '');
    if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) return false;
    let tamanho = cnpj.length - 2;
    let numeros = cnpj.substring(0, tamanho);
    let digitos = cnpj.substring(tamanho);
    let soma = 0, pos = tamanho - 7;
    for (let i = tamanho; i >= 1; i--) {
        soma += numeros.charAt(tamanho - i) * pos--;
        if (pos < 2) pos = 9;
    }
    let resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
    if (resultado !== parseInt(digitos.charAt(0))) return false;
    tamanho = tamanho + 1;
    numeros = cnpj.substring(0, tamanho);
    soma = 0;
    pos = tamanho - 7;
    for (let i = tamanho; i >= 1; i--) {
        soma += numeros.charAt(tamanho - i) * pos--;
        if (pos < 2) pos = 9;
    }
    resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
    return resultado === parseInt(digitos.charAt(1));
}

app.get('/', (req, res) => {
    res.render('index');
});

// Listar clientes
app.get('/clientes', (req, res) => {
    db.query('SELECT * FROM clientes', (err, results) => {
        if (err) throw err;
        res.render('clientes', { clientes: results });
    });
});

// Formulário novo cliente
app.get('/clientes/novo', (req, res) => {
    res.render('cliente_novo');
});

// Salvar cliente
app.post('/clientes/salvar', (req, res) => {
    const { nome, email, telefone, cpf, cnpj } = req.body;

    if (cpf && !validarCPF(cpf)) {
        return res.send('<script>alert("CPF inválido!"); history.back();</script>');
    }

    if (cnpj && !validarCNPJ(cnpj)) {
        return res.send('<script>alert("CNPJ inválido!"); history.back();</script>');
    }

    db.query(
        'INSERT INTO clientes (nome, email, telefone, cpf, cnpj) VALUES (?, ?, ?, ?, ?)',
        [nome, email, telefone, cpf, cnpj],
        (err) => {
            if (err) throw err;
            res.redirect('/clientes');
        }
    );
});

// Tela editar
app.get('/clientes/editar/:id', (req, res) => {
    const id = req.params.id;

    db.query(
        'SELECT * FROM clientes WHERE id = ?',
        [id],
        (err, results) => {
            if (err) throw err;
            res.render('cliente_editar', { cliente: results[0] });
        }
    );
});

// Atualizar
app.post('/clientes/atualizar/:id', (req, res) => {
    const id = req.params.id;
    const { nome, email, telefone, cpf, cnpj } = req.body;

    if (cpf && !validarCPF(cpf)) {
        return res.send('<script>alert("CPF inválido!"); history.back();</script>');
    }

    if (cnpj && !validarCNPJ(cnpj)) {
        return res.send('<script>alert("CNPJ inválido!"); history.back();</script>');
    }

    db.query(
        'UPDATE clientes SET nome=?, email=?, telefone=?, cpf=?, cnpj=? WHERE id=?',
        [nome, email, telefone, cpf, cnpj, id],
        (err) => {
            if (err) throw err;
            res.redirect('/clientes');
        }
    );
});

// Excluir
app.get('/clientes/excluir/:id', (req, res) => {
    const id = req.params.id;

    db.query(
        'DELETE FROM clientes WHERE id = ?',
        [id],
        (err) => {
            if (err) throw err;
            res.redirect('/clientes');
        }
    );
});

app.listen(3000, '0.0.0.0', () => {
    console.log('Servidor rodando em http://localhost:3000');
});

