// BIBLIODUSGURI – mesma lógica do biblio.js do console, agora no navegador.
// No console os livros ficavam no livros.json; aqui ficam no localStorage.
// Onde o console perguntava com rl.question, aqui usamos prompt().

// ---------- CONFIGURAÇÕES ----------
const CHAVE = "bibliodusguri-livros";
const PRAZO_DIAS = 7;
const UM_DIA = 24 * 60 * 60 * 1000;

// ---------- SALVAR E CARREGAR ----------

function diasAtras(dias) {
  return new Date(Date.now() - dias * UM_DIA).toISOString();
}

function livrosExemplo() {
  return [
    { titulo: "Dom Casmurro", autor: "Machado de Assis", ano: 1899, localizacao: "Estante A, prateleira 1", emprestadoPara: "Bruno", dataEmprestimo: diasAtras(10), vezesEmprestado: 5 },
    { titulo: "O Cortiço", autor: "Aluísio Azevedo", ano: 1890, localizacao: "Estante A, prateleira 2", emprestadoPara: null, vezesEmprestado: 1 },
    { titulo: "Memórias Póstumas de Brás Cubas", autor: "Machado de Assis", ano: 1881, localizacao: "Estante A, prateleira 1", emprestadoPara: null },
    { titulo: "Iracema", autor: "José de Alencar", ano: 1865, localizacao: "Estante B, prateleira 1", emprestadoPara: null, vezesEmprestado: 2 },
    { titulo: "O Guarani", autor: "José de Alencar", ano: 1857, localizacao: "Estante B, prateleira 1", emprestadoPara: null },
    { titulo: "Vidas Secas", autor: "Graciliano Ramos", ano: 1938, localizacao: "Estante B, prateleira 2", emprestadoPara: null, vezesEmprestado: 4 },
    { titulo: "Capitães da Areia", autor: "Jorge Amado", ano: 1937, localizacao: "Estante C, prateleira 1", emprestadoPara: "Ana", dataEmprestimo: diasAtras(2), vezesEmprestado: 3 },
    { titulo: "A Hora da Estrela", autor: "Clarice Lispector", ano: 1977, localizacao: "Estante C, prateleira 2", emprestadoPara: null },
    { titulo: "O Quinze", autor: "Rachel de Queiroz", ano: 1930, localizacao: "Estante C, prateleira 2", emprestadoPara: null, vezesEmprestado: 1 },
    { titulo: "Macunaíma", autor: "Mário de Andrade", ano: 1928, localizacao: "Estante D, prateleira 1", emprestadoPara: null },
  ];
}

function carregarLivros() {
  try {
    let texto = localStorage.getItem(CHAVE);
    if (texto === null) return livrosExemplo(); // primeira vez
    return JSON.parse(texto);                   // texto → array
  } catch {
    return livrosExemplo();
  }
}

function salvarLivros() {
  localStorage.setItem(CHAVE, JSON.stringify(livros)); // array → texto
}

let livros = carregarLivros();

// ---------- AUXILIARES ----------

function dataDevolucao(livro) {
  return new Date(new Date(livro.dataEmprestimo).getTime() + PRAZO_DIAS * UM_DIA);
}

function estaAtrasado(livro) {
  return Boolean(livro.emprestadoPara && livro.dataEmprestimo && new Date() > dataDevolucao(livro));
}

function formatarData(data) {
  return data.toLocaleDateString("pt-BR");
}

function situacao(livro) {
  if (!livro.emprestadoPara) return "Disponível";
  if (estaAtrasado(livro)) return "Atrasado (" + livro.emprestadoPara + ")";
  return "Emprestado até " + formatarData(dataDevolucao(livro)) + " (" + livro.emprestadoPara + ")";
}

// Cor da situação: verde (disponível), amarelo (emprestado) ou vermelho (atrasado)
function corSituacao(livro) {
  if (!livro.emprestadoPara) return "verde";
  if (estaAtrasado(livro)) return "vermelho";
  return "amarelo";
}

function anoValido(ano) {
  let anoAtual = new Date().getFullYear();
  return Number.isInteger(ano) && ano >= 1 && ano <= anoAtual;
}

function tituloRepetido(titulo, ignorar) {
  return livros.some((l) => l !== ignorar && l.titulo.toLowerCase() === titulo.toLowerCase());
}

// Impede que um título com HTML (ex.: "<b>oi</b>") vire código na página
function escaparHTML(texto) {
  return String(texto)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Monta a imagem da capa. Livro sem capa mostra um livrinho no lugar.
function htmlCapa(url, classe) {
  if (!url) return "<span class='" + classe + " sem-capa'>📕</span>";
  return "<img class='" + classe + "' src='" + escaparHTML(url) + "' alt=''>";
}

// Páginas e localização aparecem pequenas embaixo do título (só se existirem)
function infoExtra(livro) {
  let partes = [];
  if (livro.paginas) partes.push(livro.paginas + " págs.");
  if (livro.localizacao) partes.push("📍 " + livro.localizacao);
  if (partes.length === 0) return "";
  return "<br><small class='dica'>" + escaparHTML(partes.join(" · ")) + "</small>";
}

// ---------- MENSAGENS NA TELA (no lugar do alert) ----------
// Cria um aviso no canto da tela que some sozinho depois de 3 segundos.

function mostrarMensagem(texto, tipo) {
  let caixa = document.getElementById("mensagens");

  // A caixa das mensagens é criada só na primeira vez
  if (!caixa) {
    caixa = document.createElement("div");
    caixa.id = "mensagens";
    document.body.appendChild(caixa);
  }

  let msg = document.createElement("div");
  msg.className = "mensagem " + tipo;   // a cor vem do CSS
  msg.textContent = texto;
  caixa.appendChild(msg);

  setTimeout(() => msg.remove(), 3000); // some depois de 3 segundos
}

function sucesso(texto) { mostrarMensagem("✔ " + texto, "msg-sucesso"); }
function erro(texto) { mostrarMensagem("✖ " + texto, "msg-erro"); }
function aviso(texto) { mostrarMensagem("⚠ " + texto, "msg-aviso"); }

// ---------- 2, 3, 6 e 9: LISTAR, PESQUISAR E FILTRAR ----------

function mostrarLivros() {
  let termo = document.getElementById("busca").value.trim().toLowerCase();
  let filtro = document.getElementById("filtro").value;

  let lista = livros.filter((livro) => {
    let achou = livro.titulo.toLowerCase().includes(termo) || livro.autor.toLowerCase().includes(termo);
    if (filtro === "disponiveis") return achou && !livro.emprestadoPara;
    if (filtro === "atrasados") return achou && estaAtrasado(livro);
    return achou;
  });

  let tabela = document.getElementById("tabela");
  tabela.innerHTML = "";
  let cadeado = estaLogado() ? "" : "🔒 "; // sem login, os botões mostram um cadeado

  if (lista.length === 0) {
    tabela.innerHTML = "<tr><td colspan='5'>Nenhum livro encontrado.</td></tr>";
  }

  for (let livro of lista) {
    let i = livros.indexOf(livro); // posição na lista principal

    tabela.innerHTML +=
      "<tr" + (estaAtrasado(livro) ? " class='atrasado'" : "") + ">" +
      "<td><div class='titulo-capa'>" + htmlCapa(livro.capa, "capa-tabela") +
      "<div>" + escaparHTML(livro.titulo) + infoExtra(livro) + "</div></div></td>" +
      "<td>" + escaparHTML(livro.autor) + "</td>" +
      "<td>" + livro.ano + "</td>" +
      "<td><span class='" + corSituacao(livro) + "'>" + escaparHTML(situacao(livro)) + "</span></td>" +
      "<td><button onclick='editar(" + i + ")'>" + cadeado + "Editar</button>" +
      " <button onclick='remover(" + i + ")'>" + cadeado + "Remover</button></td>" +
      "</tr>";
  }

  // Contador da pesquisa (singular ou plural)
  let contador = document.getElementById("contador");
  if (lista.length === 1) contador.textContent = "1 livro encontrado";
  else contador.textContent = lista.length + " livros encontrados";
}

// ---------- 1: CADASTRAR ----------

// O formulário só existe na página do acervo
let formCadastro = document.getElementById("form-cadastro");

if (formCadastro) {
  formCadastro.addEventListener("submit", function (evento) {
    evento.preventDefault(); // não recarrega a página

    if (!estaLogado()) {
      pedirLogin();
      return;
    }

    let titulo = document.getElementById("titulo").value.trim();
    let autor = document.getElementById("autor").value.trim();
    let ano = Number(document.getElementById("ano").value);
    let paginas = Number(document.getElementById("paginas").value);  // vazio vira 0
    let localizacao = document.getElementById("localizacao").value.trim();

    if (titulo === "" || autor === "") {
      erro("Título e autor não podem ficar vazios.");
      return;
    }
    if (!anoValido(ano)) {
      erro("Ano inválido. Digite um ano entre 1 e " + new Date().getFullYear() + ".");
      return;
    }
    if (tituloRepetido(titulo)) {
      erro("Esse livro já está cadastrado.");
      return;
    }

    if (paginas < 0 || !Number.isInteger(paginas)) {
      erro("Número de páginas inválido.");
      return;
    }

    livros.push({
      titulo: titulo,
      autor: autor,
      ano: ano,
      paginas: paginas,
      localizacao: localizacao,
      capa: capaEscolhida,
      emprestadoPara: null,
    });
    limparCapa();
    sucesso("\"" + titulo + "\" cadastrado!");
    salvarLivros();
    mostrarLivros();
    evento.target.reset(); // limpa os campos
  });
}

// ---------- BUSCA NA INTERNET (API da Open Library) ----------
// A Open Library é gratuita e não precisa de chave.
// Ela devolve os livros em JSON; nós usamos título, autor, ano e capa.

let resultados = [];     // livros que vieram da última busca
let capaEscolhida = "";  // capa do resultado escolhido (vai junto no cadastro)

// Endereço da capa na Open Library (M = tamanho médio)
function urlCapa(livro) {
  if (!livro.cover_i) return "";
  return "https://covers.openlibrary.org/b/id/" + livro.cover_i + "-M.jpg";
}

// Tira a prévia da capa do formulário
function limparCapa() {
  capaEscolhida = "";
  document.getElementById("previa-capa").innerHTML = "";
}

async function buscarNaInternet() {
  let termo = document.getElementById("termo-internet").value.trim();
  if (termo === "") {
    erro("Digite o nome do livro para buscar.");
    return;
  }

  let botao = document.getElementById("botao-buscar");
  botao.disabled = true;
  botao.textContent = "Buscando...";

  try {
    let url = "https://openlibrary.org/search.json?q=" + encodeURIComponent(termo) +
      "&limit=5&fields=title,author_name,first_publish_year,cover_i,number_of_pages_median";
    let resposta = await fetch(url);              // pede os dados para a API
    if (!resposta.ok) throw new Error("erro " + resposta.status);
    let dados = await resposta.json();            // JSON → objeto
    resultados = dados.docs;                      // a lista de livros vem em "docs"
    mostrarResultados();
  } catch (problema) {
    console.warn("Busca falhou:", problema.message);
    erro("Não foi possível buscar agora. Verifique a internet ou preencha os campos à mão.");
  } finally {
    // roda sempre, dando certo ou errado
    botao.disabled = false;
    botao.textContent = "Buscar";
  }
}

function mostrarResultados() {
  let area = document.getElementById("resultados");
  area.innerHTML = "";

  if (resultados.length === 0) {
    area.innerHTML = "<p class='dica'>Nenhum livro encontrado.</p>";
    return;
  }

  for (let i = 0; i < resultados.length; i++) {
    let livro = resultados[i];
    let autor = livro.author_name ? livro.author_name[0] : "Autor desconhecido";
    let ano = livro.first_publish_year || "?";
    let capa = htmlCapa(urlCapa(livro), "capa-resultado");

    area.innerHTML +=
      "<button type='button' class='resultado' onclick='escolherResultado(" + i + ")'>" +
      capa +
      "<span><b>" + escaparHTML(livro.title) + "</b><br>" + escaparHTML(autor) + " · " + ano + "</span>" +
      "</button>";
  }
}

// Clicou num resultado: preenche o formulário de cadastro
function escolherResultado(i) {
  let livro = resultados[i];
  document.getElementById("titulo").value = livro.title;
  document.getElementById("autor").value = livro.author_name ? livro.author_name[0] : "";
  document.getElementById("ano").value = livro.first_publish_year || "";
  document.getElementById("paginas").value = livro.number_of_pages_median || "";

  // Guarda a capa e mostra uma prévia ao lado do formulário
  capaEscolhida = urlCapa(livro);
  document.getElementById("previa-capa").innerHTML = htmlCapa(capaEscolhida, "capa-grande");

  document.getElementById("resultados").innerHTML = "<p class='dica'>Dados preenchidos! Confira e clique em Cadastrar.</p>";
}

// ---------- COMPLETAR CAPAS DOS LIVROS QUE NÃO TÊM ----------
// Passa pelos livros sem capa e busca cada um na Open Library pelo título e autor.

async function completarCapas() {
  if (!estaLogado()) {
    pedirLogin();
    return;
  }

  let semCapa = livros.filter((livro) => !livro.capa);
  if (semCapa.length === 0) {
    aviso("Todos os livros já têm capa.");
    return;
  }

  let botao = document.getElementById("botao-capas");
  botao.disabled = true;
  let encontradas = 0;

  for (let livro of semCapa) {
    botao.textContent = "Buscando " + (semCapa.indexOf(livro) + 1) + " de " + semCapa.length + "...";
    try {
      let url = "https://openlibrary.org/search.json?title=" + encodeURIComponent(livro.titulo) +
        "&author=" + encodeURIComponent(livro.autor) +
        "&limit=1&fields=cover_i,number_of_pages_median";
      let resposta = await fetch(url);
      if (!resposta.ok) continue;            // pula este livro se a API der erro
      let dados = await resposta.json();
      if (dados.docs.length === 0) continue; // não achou: pula

      let achado = dados.docs[0];
      if (achado.cover_i) {
        livro.capa = urlCapa(achado);
        encontradas++;
      }
      if (!livro.paginas && achado.number_of_pages_median) {
        livro.paginas = achado.number_of_pages_median;
      }
    } catch (problema) {
      console.warn("Não deu para buscar", livro.titulo, problema.message);
    }
  }

  salvarLivros();
  mostrarLivros();
  botao.disabled = false;
  botao.textContent = "🖼️ Buscar capas que faltam";

  if (encontradas > 0) sucesso(encontradas + " capas encontradas!");
  else aviso("Nenhuma capa nova encontrada. Se estiver sem internet, tente de novo depois.");
}

let botaoCapas = document.getElementById("botao-capas");
if (botaoCapas) {
  botaoCapas.addEventListener("click", completarCapas);
}

let botaoBuscar = document.getElementById("botao-buscar");

if (botaoBuscar) {
  botaoBuscar.addEventListener("click", buscarNaInternet);

  // Enter no campo de busca também busca (sem enviar o cadastro)
  document.getElementById("termo-internet").addEventListener("keydown", function (evento) {
    if (evento.key === "Enter") {
      evento.preventDefault();
      buscarNaInternet();
    }
  });
}

// ---------- 4: EMPRESTAR (página de empréstimos) ----------

// Preenche a lista de escolha só com os livros disponíveis
function mostrarDisponiveis() {
  let seletor = document.getElementById("livro-emprestar");
  seletor.innerHTML = "<option value=''>Escolha um livro</option>";

  for (let livro of livros) {
    if (!livro.emprestadoPara) {
      let i = livros.indexOf(livro);
      seletor.innerHTML += "<option value='" + i + "'>" + escaparHTML(livro.titulo) + "</option>";
    }
  }
}

let formEmprestimo = document.getElementById("form-emprestimo");

if (formEmprestimo) {
  formEmprestimo.addEventListener("submit", function (evento) {
    evento.preventDefault();

    let escolhido = document.getElementById("livro-emprestar").value;
    let aluno = document.getElementById("aluno").value.trim();

    if (escolhido === "") {
      erro("Escolha um livro.");
      return;
    }
    if (aluno === "") {
      erro("Digite o nome do aluno.");
      return;
    }

    let livro = livros[Number(escolhido)];
    livro.emprestadoPara = aluno;
    livro.vezesEmprestado = (livro.vezesEmprestado || 0) + 1;
    livro.dataEmprestimo = new Date().toISOString();
    salvarLivros();
    mostrarEmprestimos();
    evento.target.reset();
    sucesso("Empréstimo registrado! Devolver até " + formatarData(dataDevolucao(livro)) + ".");
  });
}

// ---------- 5 e 9: EMPRESTADOS E ATRASADOS ----------

function mostrarEmprestados() {
  // Só os emprestados, com os atrasados primeiro
  let emprestados = livros.filter((livro) => livro.emprestadoPara);
  emprestados.sort((a, b) => Number(estaAtrasado(b)) - Number(estaAtrasado(a)));

  let tabela = document.getElementById("tabela-emprestados");
  tabela.innerHTML = "";

  if (emprestados.length === 0) {
    tabela.innerHTML = "<tr><td colspan='5'>Nenhum livro emprestado.</td></tr>";
  }

  for (let livro of emprestados) {
    let i = livros.indexOf(livro);
    tabela.innerHTML +=
      "<tr" + (estaAtrasado(livro) ? " class='atrasado'" : "") + ">" +
      "<td>" + escaparHTML(livro.titulo) + "</td>" +
      "<td>" + escaparHTML(livro.emprestadoPara) + "</td>" +
      "<td>" + formatarData(new Date(livro.dataEmprestimo)) + "</td>" +
      "<td><span class='" + corSituacao(livro) + "'>" + formatarData(dataDevolucao(livro)) + "</span></td>" +
      "<td><button onclick='devolver(" + i + ")'>Devolver</button></td>" +
      "</tr>";
  }
}

// Atualiza as duas partes da página de empréstimos
function mostrarEmprestimos() {
  mostrarDisponiveis();
  mostrarEmprestados();
}

function devolver(i) {
  let livro = livros[i];
  let atrasado = estaAtrasado(livro); // guarda ANTES de apagar a data

  livro.emprestadoPara = null;
  delete livro.dataEmprestimo;
  salvarLivros();
  mostrarEmprestimos();

  if (atrasado) aviso("Devolvido com atraso!");
  else sucesso("Devolução registrada!");
}

// ---------- 7: REMOVER (com janela de confirmação) ----------

let livroRemovendo = null; // livro que está na janela de remover

function remover(i) {
  if (!estaLogado()) {
    pedirLogin();
    return;
  }

  let livro = livros[i];
  if (livro.emprestadoPara) {
    erro("Não é possível remover um livro emprestado.");
    return;
  }

  livroRemovendo = livro;
  document.getElementById("texto-remover").textContent =
    "Tem certeza que quer remover \"" + livro.titulo + "\"? Isso não pode ser desfeito.";
  document.getElementById("janela-remover").showModal(); // abre a janela
}

let botaoConfirmarRemover = document.getElementById("confirmar-remover");

if (botaoConfirmarRemover) {
  botaoConfirmarRemover.addEventListener("click", function () {
    livros = livros.filter((l) => l !== livroRemovendo);
    salvarLivros();
    mostrarLivros();
    document.getElementById("janela-remover").close(); // fecha a janela
    sucesso("\"" + livroRemovendo.titulo + "\" removido.");
  });
}

// ---------- 10: EDITAR (com janela) ----------

let livroEditando = null; // livro que está na janela de editar

function editar(i) {
  if (!estaLogado()) {
    pedirLogin();
    return;
  }

  livroEditando = livros[i];

  // Preenche a janela com os dados atuais do livro
  document.getElementById("editar-titulo").value = livroEditando.titulo;
  document.getElementById("editar-autor").value = livroEditando.autor;
  document.getElementById("editar-ano").value = livroEditando.ano;
  document.getElementById("editar-paginas").value = livroEditando.paginas || "";
  document.getElementById("editar-localizacao").value = livroEditando.localizacao || "";

  mostrarErroEditar("");
  document.getElementById("janela-editar").showModal();
}

// A janela fica por cima de tudo, então o erro aparece dentro dela
function mostrarErroEditar(texto) {
  document.getElementById("erro-editar").textContent = texto;
}

let formEditar = document.getElementById("form-editar");

if (formEditar) {
  formEditar.addEventListener("submit", function (evento) {
    evento.preventDefault();

    let novoTitulo = document.getElementById("editar-titulo").value.trim();
    let novoAutor = document.getElementById("editar-autor").value.trim();
    let novoAno = Number(document.getElementById("editar-ano").value);
    let novasPaginas = Number(document.getElementById("editar-paginas").value);
    let novaLocalizacao = document.getElementById("editar-localizacao").value.trim();

    if (novoTitulo === "" || novoAutor === "") {
      mostrarErroEditar("Título e autor não podem ficar vazios.");
      return;
    }
    if (tituloRepetido(novoTitulo, livroEditando)) {
      mostrarErroEditar("Já existe outro livro com esse título.");
      return;
    }
    if (!anoValido(novoAno)) {
      mostrarErroEditar("Ano inválido.");
      return;
    }
    if (novasPaginas < 0 || !Number.isInteger(novasPaginas)) {
      mostrarErroEditar("Número de páginas inválido.");
      return;
    }

    // Só altera depois de validar tudo
    livroEditando.titulo = novoTitulo;
    livroEditando.autor = novoAutor;
    livroEditando.ano = novoAno;
    livroEditando.paginas = novasPaginas;
    livroEditando.localizacao = novaLocalizacao;
    salvarLivros();
    mostrarLivros();
    document.getElementById("janela-editar").close();
    sucesso("Livro atualizado!");
  });
}

// ---------- LOGIN DO ADMINISTRADOR ----------
// Só o admin pode cadastrar, editar e remover. Ver, pesquisar, emprestar e devolver é livre.
// O login fica no sessionStorage: some quando a aba é fechada.

const USUARIO_ADMIN = "admin";
const SENHA_ADMIN = "1234";

function estaLogado() {
  return sessionStorage.getItem("bibliodusguri-logado") === "sim";
}

// Abre a janela de login
function pedirLogin() {
  document.getElementById("erro-login").textContent = "";
  document.getElementById("form-login").reset();
  document.getElementById("janela-login").showModal();
}

// Atualiza a tela conforme está logado ou não
function atualizarLogin() {
  let logado = estaLogado();

  document.getElementById("area-cadastro").disabled = !logado; // bloqueia ou libera o cadastro

  if (logado) {
    document.getElementById("status-login").textContent = "✔ Logado como administrador";
    document.getElementById("botao-login").textContent = "Sair";
  } else {
    document.getElementById("status-login").textContent = "🔒 Modo visitante: só o administrador pode cadastrar, editar e remover.";
    document.getElementById("botao-login").textContent = "Entrar como admin";
  }

  mostrarLivros(); // redesenha a tabela para tirar ou colocar os cadeados
}

let formLogin = document.getElementById("form-login");

if (formLogin) {
  // Botão do topo: entra ou sai
  document.getElementById("botao-login").addEventListener("click", function () {
    if (estaLogado()) {
      sessionStorage.removeItem("bibliodusguri-logado");
      atualizarLogin();
      sucesso("Você saiu do modo administrador.");
    } else {
      pedirLogin();
    }
  });

  // Formulário da janela de login
  formLogin.addEventListener("submit", function (evento) {
    evento.preventDefault();

    let usuario = document.getElementById("usuario").value.trim();
    let senha = document.getElementById("senha").value;

    if (usuario !== USUARIO_ADMIN || senha !== SENHA_ADMIN) {
      document.getElementById("erro-login").textContent = "Usuário ou senha incorretos.";
      return;
    }

    sessionStorage.setItem("bibliodusguri-logado", "sim");
    document.getElementById("janela-login").close();
    atualizarLogin();
    sucesso("Bem-vindo, administrador!");
  });
}

// ---------- 8: RESUMO ----------

function mostrarResumo() {
  let emprestados = livros.filter((livro) => livro.emprestadoPara).length;
  let atrasados = livros.filter((livro) => estaAtrasado(livro)).length;

  document.getElementById("total").textContent = livros.length;
  document.getElementById("disponiveis").textContent = livros.length - emprestados;
  document.getElementById("emprestados").textContent = emprestados;
  document.getElementById("atrasados").textContent = atrasados;
}

// ---------- 11: RANKING ----------

function mostrarRanking() {
  let ordenados = [...livros]
    .filter((livro) => (livro.vezesEmprestado || 0) > 0)
    .sort((a, b) => b.vezesEmprestado - a.vezesEmprestado);

  // Pódio: os 3 primeiros com medalha
  let medalhas = ["🥇", "🥈", "🥉"];
  let podio = document.getElementById("podio");
  podio.innerHTML = "";
  for (let i = 0; i < 3 && i < ordenados.length; i++) {
    let livro = ordenados[i];
    podio.innerHTML +=
      "<div class='lugar lugar-" + (i + 1) + "'>" +
      "<span class='medalha'>" + medalhas[i] + "</span>" +
      htmlCapa(livro.capa, "capa-podio") +
      "<b>" + escaparHTML(livro.titulo) + "</b>" +
      "<span class='dica'>" + livro.vezesEmprestado + " empréstimos</span>" +
      "</div>";
  }

  // Barras: o 1º lugar ocupa 100% e os outros são proporcionais
  let lista = document.getElementById("ranking");
  lista.innerHTML = "";
  if (ordenados.length === 0) {
    lista.innerHTML = "<p class='dica'>Nenhum livro foi emprestado ainda.</p>";
    return;
  }
  let maior = ordenados[0].vezesEmprestado;

  for (let livro of ordenados) {
    let porcentagem = Math.round((livro.vezesEmprestado / maior) * 100);
    lista.innerHTML +=
      "<div class='linha-ranking'>" +
      "<span class='nome-ranking'>" + escaparHTML(livro.titulo) + "</span>" +
      "<span class='barra'><span class='preenchido' style='width: " + porcentagem + "%'></span></span>" +
      "<span class='vezes'>" + livro.vezesEmprestado + "x</span>" +
      "</div>";
  }
}

// ---------- QUANDO A PÁGINA ABRE ----------
// O mesmo script serve para as 4 páginas.
// Cada parte só roda se o elemento dela existir na página aberta.

if (document.getElementById("tabela")) {
  document.getElementById("busca").addEventListener("input", mostrarLivros);
  document.getElementById("filtro").addEventListener("change", mostrarLivros);
  atualizarLogin(); // já chama o mostrarLivros
}

if (document.getElementById("total")) {
  mostrarResumo();
}

if (document.getElementById("ranking")) {
  mostrarRanking();
}

if (document.getElementById("form-emprestimo")) {
  mostrarEmprestimos();
}
