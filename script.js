const botaoMenu = document.getElementById("botaoMenu");
const menu = document.querySelector(".menu");

if (botaoMenu && menu) {
    const alternarMenu = (estaAberto) => {
        menu.classList.toggle("ativo", estaAberto);
        botaoMenu.setAttribute("aria-expanded", String(estaAberto));
        botaoMenu.setAttribute("aria-label", estaAberto ? "Fechar menu" : "Abrir menu");
        botaoMenu.textContent = estaAberto ? "×" : "☰";
    };

    botaoMenu.addEventListener("click", () => {
        alternarMenu(botaoMenu.getAttribute("aria-expanded") !== "true");
    });

    menu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => alternarMenu(false));
    });
}

const regiaoComGrade = document.querySelector(".regiao-com-grade");
let quadroPendente = false;
let ultimaPosicaoLuz = null;

if (document.querySelector(".cursor-light")) {
    document.addEventListener("pointermove", (evento) => {
        if (evento.pointerType === "touch") return;
        ultimaPosicaoLuz = { x: evento.clientX, y: evento.clientY };
        if (quadroPendente) return;
        quadroPendente = true;

        window.requestAnimationFrame(() => {
            document.documentElement.style.setProperty("--mouse-x", `${ultimaPosicaoLuz.x}px`);
            document.documentElement.style.setProperty("--mouse-y", `${ultimaPosicaoLuz.y}px`);

            if (regiaoComGrade) {
                const limites = regiaoComGrade.getBoundingClientRect();
                const dentroDaGrade = ultimaPosicaoLuz.x >= limites.left && ultimaPosicaoLuz.x <= limites.right &&
                    ultimaPosicaoLuz.y >= limites.top && ultimaPosicaoLuz.y <= limites.bottom;

                regiaoComGrade.style.setProperty("--section-light-opacity", dentroDaGrade ? "1" : "0");
                if (dentroDaGrade) {
                    regiaoComGrade.style.setProperty("--section-mouse-x", `${ultimaPosicaoLuz.x - limites.left}px`);
                    regiaoComGrade.style.setProperty("--section-mouse-y", `${ultimaPosicaoLuz.y - limites.top}px`);
                }
            }

            quadroPendente = false;
        });
    }, { passive: true });
}

const elementos = document.querySelectorAll(".reveal, .reveal-left, .reveal-right, .reveal-suave" );

if ("IntersectionObserver" in window) {
    const observadorRevelacao = new IntersectionObserver((entradas, observador) => {
        entradas.forEach((entrada) => {
            if (entrada.isIntersecting) {
                entrada.target.classList.add("ativo" );
                observador.unobserve(entrada.target);
            }
        });
    }, { threshold: 0.15 });

    elementos.forEach((elemento) => observadorRevelacao.observe(elemento));
} else {
    elementos.forEach((elemento) => elemento.classList.add("ativo" ));
}

const estruturaControle = document.getElementById("estruturaControle");
const estruturaJanela = document.getElementById("estruturaJanela");
const estruturaTrilha = document.getElementById("estruturaTrilha");

if (estruturaControle && estruturaJanela && estruturaTrilha) {
    const fotosEstrutura = Array.from(estruturaTrilha.querySelectorAll(".estrutura-foto"));
    let centrosFotos = [];
    let inicioTrilhaNaTela = 0;
    let quadroGaleriaPendente = false;

    const sincronizarGeometriaGaleria = () => {
        const retanguloTrilha = estruturaTrilha.getBoundingClientRect();
        const transformacao = getComputedStyle(estruturaTrilha).transform;
        const deslocamentoAtual = transformacao === "none" ? 0 : new DOMMatrixReadOnly(transformacao).m41;

        inicioTrilhaNaTela = retanguloTrilha.left - deslocamentoAtual;
        centrosFotos = fotosEstrutura.map((foto) => {
            const retangulo = foto.getBoundingClientRect();
            return retangulo.left - retanguloTrilha.left + retangulo.width / 2;
        });
    };

    const obterIndiceCentral = () => {
        const minimo = Number(estruturaControle.min);
        const maximo = Number(estruturaControle.max);
        const progresso = (Number(estruturaControle.value) - minimo) / (maximo - minimo);
        return progresso * (fotosEstrutura.length - 1);
    };

    const moverGaleriaEstrutura = () => {
        const indiceCentral = obterIndiceCentral();
        const indiceAnterior = Math.floor(indiceCentral);
        const fracao = indiceCentral - indiceAnterior;
        const centroAnterior = centrosFotos[indiceAnterior];
        const centroSeguinte = centrosFotos[Math.min(indiceAnterior + 1, centrosFotos.length - 1)];
        const centroSelecionado = centroAnterior + (centroSeguinte - centroAnterior) * fracao;
        const deslocamento = window.innerWidth / 2 - inicioTrilhaNaTela - centroSelecionado;

        estruturaTrilha.style.transform = `translate3d(${deslocamento}px, 0, 0)`;
    };

    const atualizarDestaqueGaleria = () => {
        const indiceCentral = obterIndiceCentral();
        const indiceAtivo = Math.round(indiceCentral);

        fotosEstrutura.forEach((foto, indice) => {
            const distancia = Math.min(2, Math.abs(indice - indiceAtivo));
            const fotoDaPonta = indice === 0 || indice === fotosEstrutura.length - 1;
            const fotoEmDestaque = Math.abs(indice - indiceCentral) < 0.5;
            const aplicarBlur = fotoDaPonta && !fotoEmDestaque;
            const filtro = aplicarBlur ? "blur(3px)" : "blur(0)";

            const opacidade = aplicarBlur ? "0.76" : String(1 - Math.min(0.12, distancia * 0.08));
            if (foto.style.opacity !== opacidade) foto.style.opacity = opacidade;
            if (foto.style.filter !== filtro) foto.style.filter = filtro;
            const transformacao = `scale(${1 - distancia * 0.24}) translateY(${distancia * 30}px)`;
            if (foto.style.transform !== transformacao) foto.style.transform = transformacao;
            const camada = String(10 - distancia);
            if (foto.style.zIndex !== camada) foto.style.zIndex = camada;
        });
    };

    const agendarAtualizacaoGaleria = () => {
        if (quadroGaleriaPendente) return;
        quadroGaleriaPendente = true;

        window.requestAnimationFrame(() => {
            moverGaleriaEstrutura();
            atualizarDestaqueGaleria();
            quadroGaleriaPendente = false;
        });
    };

    estruturaControle.addEventListener("input", agendarAtualizacaoGaleria, { passive: true });
    window.addEventListener("resize", () => {
        sincronizarGeometriaGaleria();
        agendarAtualizacaoGaleria();
    }, { passive: true });

    sincronizarGeometriaGaleria();
    moverGaleriaEstrutura();
    atualizarDestaqueGaleria();
}
// Ícones das etapas: hover no computador, seleção por toque e teclado.
const etapasInterativas = document.querySelectorAll(".etapa");
if (etapasInterativas.length) {
    const nomesDosIcones = ["planejamento", "preparacao", "transporte", "entrega"];
    let etapaEmHover = null;
    let etapaEmFoco = null;
    let etapaSelecionada = null;
    let etapaAnteriorHover = null;
    let etapaDestinoEmTransicao = null;
    let temporizadorTrajeto = null;
    let numeroTransicao = 0;
    let animacoesTrajeto = [];
    const caixaEtapas = document.querySelector(".contato-conteudo");
    const veiculoTrajeto = document.querySelector(".etapa-trajeto");

    const atualizarEtapasAtivas = () => {
        const etapaAtiva = etapaEmFoco || etapaEmHover || etapaSelecionada;
        etapasInterativas.forEach((etapa) => {
            const ocultarDurantePercurso = etapaDestinoEmTransicao === etapa;
            etapa.classList.toggle("is-ativa", etapa === etapaAtiva && !ocultarDurantePercurso);
            etapa.setAttribute("aria-pressed", String(etapa === etapaSelecionada));
        });
    };

    const encerrarTrajeto = (numeroAtual = numeroTransicao) => {
        if (numeroAtual !== numeroTransicao) return;
        window.clearTimeout(temporizadorTrajeto);
        temporizadorTrajeto = null;
        animacoesTrajeto.forEach((animacao) => animacao.cancel());
        animacoesTrajeto = [];
        etapaDestinoEmTransicao = null;
        if (veiculoTrajeto) {
            veiculoTrajeto.classList.remove("is-percorrendo");
            veiculoTrajeto.hidden = true;
            veiculoTrajeto.querySelectorAll("svg").forEach((icone) => {
                icone.style.opacity = "";
                icone.style.transform = "";
            });
        }
        atualizarEtapasAtivas();
    };

    const animarEtapaAteProxima = (etapaOrigem, etapaDestino) => {
        if (!caixaEtapas || !veiculoTrajeto || !etapaOrigem || !etapaDestino) return;
        const indiceOrigem = Array.from(etapasInterativas).indexOf(etapaOrigem);
        const indiceDestino = Array.from(etapasInterativas).indexOf(etapaDestino);
        if (indiceDestino !== indiceOrigem + 1) return;

        numeroTransicao += 1;
        const numeroAtual = numeroTransicao;
        encerrarTrajeto(numeroAtual);

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const caixa = caixaEtapas.getBoundingClientRect();
        const numeroOrigem = etapaOrigem.querySelector(".etapa-numero").getBoundingClientRect();
        const numeroDestino = etapaDestino.querySelector(".etapa-numero").getBoundingClientRect();
        const larguraIcone = 28;
        const margemLinha = window.innerWidth <= 700 ? 13 : 29;
        const inicioX = numeroOrigem.left + numeroOrigem.width / 2 + margemLinha;
        const fimX = numeroDestino.left + numeroDestino.width / 2 - margemLinha;
        const inicioY = numeroOrigem.top + numeroOrigem.height / 2;
        const fimY = numeroDestino.top + numeroDestino.height / 2;
        const icones = Array.from(veiculoTrajeto.querySelectorAll("svg"));
        const iconeOrigem = veiculoTrajeto.querySelector(".etapa-trajeto-" + nomesDosIcones[indiceOrigem]);
        const iconeDestino = veiculoTrajeto.querySelector(".etapa-trajeto-" + nomesDosIcones[indiceDestino]);

        if (!iconeOrigem || !iconeDestino) return;

        etapaDestinoEmTransicao = etapaDestino;
        veiculoTrajeto.style.left = (inicioX - caixa.left - larguraIcone / 2) + "px";
        veiculoTrajeto.style.top = (inicioY - caixa.top - larguraIcone / 2) + "px";
        veiculoTrajeto.hidden = false;
        veiculoTrajeto.classList.remove("is-percorrendo");
        icones.forEach((icone) => {
            icone.style.opacity = "0";
            icone.style.transform = "scale(0.82)";
        });
        iconeOrigem.style.opacity = "1";
        iconeOrigem.style.transform = "scale(1)";
        void veiculoTrajeto.offsetWidth;
        veiculoTrajeto.classList.add("is-percorrendo");
        atualizarEtapasAtivas();

        const duracao = 760;
        const animacaoDeslocamento = veiculoTrajeto.animate(
            [{ transform: "translate3d(0, 0, 0)" }, { transform: "translate3d(" + (fimX - inicioX) + "px, " + (fimY - inicioY) + "px, 0)" }],
            { duration: duracao, easing: "cubic-bezier(0.2, 0.72, 0.25, 1)", fill: "forwards" }
        );
        const animacaoOrigem = iconeOrigem.animate(
            [{ opacity: 1, transform: "scale(1)" }, { opacity: 1, offset: 0.56, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.82)" }],
            { duration: duracao, easing: "ease", fill: "forwards" }
        );
        const animacaoDestino = iconeDestino.animate(
            [{ opacity: 0, transform: "scale(0.82)" }, { opacity: 0, offset: 0.56, transform: "scale(0.82)" }, { opacity: 1, transform: "scale(1)" }],
            { duration: duracao, easing: "ease", fill: "forwards" }
        );
        animacoesTrajeto = [animacaoDeslocamento, animacaoOrigem, animacaoDestino];
        Promise.all(animacoesTrajeto.map((animacao) => animacao.finished.catch(() => {})))
            .then(() => encerrarTrajeto(numeroAtual));
        temporizadorTrajeto = window.setTimeout(() => encerrarTrajeto(numeroAtual), duracao + 80);
    };

    etapasInterativas.forEach((etapa) => {
        etapa.addEventListener("pointerenter", (evento) => {
            if (evento.pointerType !== "mouse") return;
            const veioDaEtapaAnterior = etapaAnteriorHover &&
                Array.from(etapasInterativas).indexOf(etapa) === Array.from(etapasInterativas).indexOf(etapaAnteriorHover) + 1;
            const origem = etapaAnteriorHover;
            etapaEmHover = etapa;
            etapaAnteriorHover = etapa;
            if (veioDaEtapaAnterior) animarEtapaAteProxima(origem, etapa);
            else if (etapaDestinoEmTransicao && etapaDestinoEmTransicao !== etapa) encerrarTrajeto();
            atualizarEtapasAtivas();
        });

        etapa.addEventListener("pointerleave", (evento) => {
            if (evento.pointerType !== "mouse") return;
            if (etapaEmHover === etapa) etapaEmHover = null;
            etapaAnteriorHover = etapa;
            atualizarEtapasAtivas();
        });

        etapa.addEventListener("focus", () => {
            etapaEmFoco = etapa;
            atualizarEtapasAtivas();
        });

        etapa.addEventListener("blur", () => {
            if (etapaEmFoco === etapa) etapaEmFoco = null;
            atualizarEtapasAtivas();
        });

        etapa.addEventListener("click", () => {
            const indiceSelecionado = Array.from(etapasInterativas).indexOf(etapaSelecionada);
            const indiceAtual = Array.from(etapasInterativas).indexOf(etapa);
            const veioDaEtapaAnterior = etapaSelecionada && indiceAtual === indiceSelecionado + 1;
            const jaEstaAnimandoAteEtapa = etapaDestinoEmTransicao === etapa;
            const origem = etapaSelecionada;
            etapaSelecionada = etapaSelecionada === etapa ? null : etapa;
            if (veioDaEtapaAnterior && !jaEstaAnimandoAteEtapa) animarEtapaAteProxima(origem, etapa);
            atualizarEtapasAtivas();
        });

        etapa.addEventListener("keydown", (evento) => {
            if (evento.key !== "Enter" && evento.key !== " ") return;
            evento.preventDefault();
            etapa.click();
        });
    });
}