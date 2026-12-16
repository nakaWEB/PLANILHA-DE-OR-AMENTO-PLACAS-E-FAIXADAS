function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    notification.innerHTML = `
                <i class="fas fa-${getIconForType(type)}"></i> ${message}
            `;
    notification.className = `notification ${type}`;
    notification.classList.add('show');

    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

function getIconForType(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-triangle',
        warning: 'exclamation-circle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

function showCalculatorModal() {
    document.getElementById('calculatorModal').style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function calcAppend(value) {
    calcValue += value;
    document.getElementById('calcDisplay').value = calcValue;
}

function calcClear() {
    calcValue = '';
    document.getElementById('calcDisplay').value = '';
}

function calcDelete() {
    calcValue = calcValue.slice(0, -1);
    document.getElementById('calcDisplay').value = calcValue;
}

function calcCalculate() {
    try {
        const result = eval(calcValue);
        document.getElementById('calcDisplay').value = result;
        calcValue = result.toString();
    } catch (error) {
        document.getElementById('calcDisplay').value = 'Erro';
        calcValue = '';
    }
}

function resetProducts() {
    if (confirm('Tem certeza que deseja resetar todos os produtos para os padrões? Esta ação não pode ser desfeita!')) {
        showLoading(true);
        setTimeout(() => {
            location.reload();
        }, 500);
    }
}

function filterByCategory(){
    const i=nomesPaginas.indexOf(document.getElementById("categoryFilter").value);
    document.getElementById("searchInput").value="";
    searchProducts();
    mudarPagina(Math.max(i,0));
}
function searchProducts(){
    const normalizar=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const busca=normalizar(document.getElementById("searchInput").value.trim());
    let primeira;
    for(const linha of document.querySelectorAll('tr[data-formula]')){
        const ok=normalizar([1,2,3].map(i=>linha.cells[i].textContent).join(" ")).includes(busca);
        linha.hidden=!ok;
        if(linha.classList.contains("produto-composto"))linha.nextElementSibling.hidden=!ok;
        if(ok&&!primeira)primeira=linha.closest(".pagina");
    }
    for(const bloco of document.querySelectorAll(".capsula-container")){
        const conteudo=bloco.querySelector(".capsula-conteudo");
        bloco.hidden=!bloco.querySelector('tr[data-formula]:not([hidden])');
        if(busca&&!bloco.hidden)conteudo.style.display="block";
    }
    if(busca){
        if(primeira)mudarPagina([...document.querySelectorAll(".pagina")].indexOf(primeira));
        else showNotification("Nenhum produto encontrado","info");
    }
}
function criarLinhaProdutoComposto(prod) {

    let componentesHTML = "";

    prod.componentes.forEach(comp => {

        componentesHTML += `
            <div class="item-componente">

                <span>${comp.nome}</span>

                <span
                    data-codigo="${comp.codigo}"
                    data-preco="${comp.preco}">
                    ${comp.idX3D}
                </span>

            </div>
        `;

    });

    return `
        <tr
            class="produto-composto"
            data-formula="${prod.formula || ''}"
            data-product-id="${prod.id || ''}">

            <td class="expandir-composto">
                <i class="fas fa-chevron-right"></i>
            </td>

            <td>${prod.codigo}</td>

            <td>${prod.nome}</td>

            <td>${prod.idX3D || ''}</td>

            <td class="preco-base">
                ${prod.preco || 0}
            </td>

            <td>${prod.unidade || ''}</td>

            <td></td>
            <td></td>

            <td>
                <input
                    type="number"
                    class="quantidade"
                    min="0"
                    value="0">
            </td>

            <td></td>

            <td class="valor-total">0,00</td>

        </tr>

        <tr
            class="linha-componentes"
            style="display:none">

            <td colspan="11">

                <div class="componentes-container">

                    ${componentesHTML}

                </div>

            </td>

        </tr>
    `;
}

function criarPaginaCliente() {
    return `
        <table class="planilha" style="margin-top: 30px;">
            <tbody>
                <tr>
                    <td><i class="fas fa-user"></i> CLIENTE</td>
                    <td colspan="8">
                        <input id="cliente_nome" type="text" style="width:98%" placeholder="Nome do cliente"
                            autocomplete="one-time-code" data-lpignore="true" data-form-type="other">
                    </td>
                </tr>
                <tr>
                    <td><i class="fas fa-map-marker-alt"></i> ENDEREÇO</td>
                    <td colspan="8">
                        <input id="cliente_endereco" type="text" style="width:98%" placeholder="Endereço completo"
                            autocomplete="one-time-code" data-lpignore="true" data-form-type="other">
                    </td>
                </tr>
                <tr>
                    <td><i class="fas fa-phone"></i> TELEFONE</td>
                    <td colspan="8">
                        <input id="cliente_telefone" type="text" style="width:98%" placeholder="(00) 00000-0000"
                            autocomplete="one-time-code" data-lpignore="true" data-form-type="other">
                    </td>
                </tr>
                <tr>
                    <td><i class="fas fa-calendar"></i> DATA</td>
                    <td colspan="8">
                        <input id="cliente_data" type="text" style="width:98%" placeholder="DD/MM/AAAA"
                            autocomplete="one-time-code" data-lpignore="true" data-form-type="other"
                            readonly onfocus="this.removeAttribute('readonly')" onblur="this.setAttribute('readonly','readonly')">
                    </td>
                </tr>
                <tr>
                    <td><i class="fas fa-tools"></i> SERVIÇO</td>
                    <td colspan="8">
                        <input id="cliente_servico" type="text" style="width:98%" placeholder="Descrição do serviço"
                            autocomplete="one-time-code" data-lpignore="true" data-form-type="other">
                    </td>
                </tr>
                <tr>
                    <td><i class="fas fa-user-tie"></i> FUNCIONÁRIO</td>
                    <td colspan="8">
                        <input id="cliente_funcionario" type="text" style="width:98%" placeholder="Nome do funcionário"
                            autocomplete="one-time-code" data-lpignore="true" data-form-type="other">
                    </td>
                </tr>
                <tr>
                    <td><i class="fas fa-hashtag"></i> Nº</td>
                    <td colspan="8">
                        <input id="cliente_numero" type="text" style="width:98%" placeholder="Número do Funcionário"
                            autocomplete="one-time-code" data-lpignore="true" data-form-type="other"
                            inputmode="numeric" pattern="[0-9]*">
                    </td>
                </tr>
            </tbody>
        </table>
    `;
}

function sincronizarClienteParaOrcamento() {
    const campos = ["nome", "endereco", "telefone", "data", "servico", "funcionario", "numero"];
    campos.forEach(campo => {
        const origem = document.getElementById(`cliente_${campo}`);
        const destino = document.getElementById(`orc_cliente_${campo}`);
        if (origem && destino) destino.value = origem.value;
    });
}

function encontrarProdutoPorCodigo(codigo) {

    for (const categoria in catalogoProdutos) {

        const grupo =
            catalogoProdutos[categoria];

        if (
            typeof grupo === "object" &&
            !Array.isArray(grupo)
        ) {

            for (const sub in grupo) {

                const produto =
                    grupo[sub].find(
                        p => p.codigo === codigo
                    );

                if (produto)
                    return produto;
            }

        } else {

            const produto =
                grupo.find(
                    p => p.codigo === codigo
                );

            if (produto)
                return produto;
        }
    }

    return null;
}

function updateCategoryFilter() {
    const categoryFilter = document.getElementById('categoryFilter');
    categoryFilter.innerHTML = '<option value="">Todas</option>';

    Object.keys(catalogoProdutos).forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
}

function closeNotif(el) {
    el.classList.remove('notif--show');
    el.addEventListener('transitionend', () => el.remove(), { once: true });
}

async function importarExcelOtimizado(file) {
    showLoading(true);

    try {
        const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array', cellFormula: false, cellStyles: false });
        const rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { header: 1, defval: '' });
        if(workbook.Sheets.DadosAS){
            const dados=XLSX.utils.sheet_to_json(workbook.Sheets.DadosAS,{header:1});
            restaurar(JSON.parse(dados.map(r=>r[0]).join("")));
            showLoading(false);return;
        }
        if(!rows.length)throw Error("Planilha vazia");
        if(!rows.some(r=>/^(CODIGO|CÓDIGO)$/i.test(String(r[0]).trim())))throw Error("Use o Excel criado pelo botão Salvar");
        limparItens();
        const indice = rows.findLastIndex((r,i)=>i>0 && r[0]==="CLIENTE" && rows[i+1]?.[0]==="ENDEREÇO");
        const dados = indice>=0 ? rows.slice(indice,indice+7).map(r=>r[1]) :
            [rows[0]?.[1],rows[1]?.[1],rows[2]?.[1],rows[2]?.[9]||rows[2]?.[7],rows[3]?.[1],rows[0]?.[7],rows[3]?.[9]||rows[3]?.[7]];
        ["nome","endereco","telefone","data","servico","funcionario","numero"].forEach((campo,i)=>{
            const el=document.getElementById("cliente_"+campo);
            if(el)el.value=dados[i]??"";
        });
        const desc=document.getElementById("cliente_descricao_pdf");
        if(desc)desc.value=rows.find(r=>r[0]==="DESCRIÇÃO:")?.[1]||"";
        mudarPagina(0);

        /* ----------  LEITURA DOS PRODUTOS ---------- */
        let iniProd = rows.findIndex(ln => {
            const texto = String(ln[0] || '').toUpperCase();
            return texto.includes('COD') || texto.includes('CÓDIGO') || texto.includes('PRODUTO');
        }) + 1;

        if (iniProd === 0) iniProd = 9; // fallback

        const produtos = [];
        for (let i = iniProd; i < rows.length; i++) {
            const row = rows[i];
            if (!row || row.length < 3) continue;

            const cod = String(row[0] || '').trim();
            const nome = String(row[1] || '').trim();
            const unid = String(row[2] || '').trim() || 'UNID';
            const comp = parseFloat(row[3]) || 0;
            const alt = parseFloat(row[4]) || 0;
            const qtd = parseFloat(row[5]) || 0;
            const valor = String(row[6] || '').replace(',', '.');

            if (qtd > 0 && cod) {
                produtos.push({
                    codigo: cod,
                    nome: nome,
                    unid: unid,
                    L: alt, // Largura
                    C: comp, // Comprimento
                    Q: qtd,
                    valorTotal: parseFloat(valor) || 0
                });
            }
        }

        /* ----------  APLICA PRODUTOS ---------- */
        await aplicarProdutosEmLote(produtos);

        calcularValores();
        showLoading(false);
        agendar();showNotification('Importação concluída', 'success');
        mudarPagina(0);
    } catch (e) {
        showLoading(false);
        console.error(e);
        showNotification('Erro ao importar: ' + e.message, 'error');
    }
}

async function aplicarProdutosEmLote(produtos) {
    const batchSize = 50;
    for (let i = 0; i < produtos.length; i += batchSize) {
        const batch = produtos.slice(i, i + batchSize);
        batch.forEach(p => aplicarProdutoNaTabela(p));
        await new Promise(resolve => (window.requestIdleCallback || window.setTimeout)(resolve));
    }
}

function clonarLinhaComposto(linhaOriginal) {
    // Clona a linha do produto composto
    const cloneProduto = linhaOriginal.cloneNode(true);

    // Reseta os inputs do clone
    cloneProduto.querySelectorAll('input').forEach(inp => {
        inp.value = 0;
    });
    cloneProduto.querySelector('.valor-total').textContent = '0,00';

    // Fecha o ícone de expansão no clone
    const icon = cloneProduto.querySelector('.expandir-composto i');
    if (icon) icon.className = 'fas fa-chevron-right';

    // Insere após a linha original
    linhaOriginal.after(cloneProduto);

    // Clona também a linha de componentes (se existir)
    const linhaComponentes = linhaOriginal.nextElementSibling;
    if (linhaComponentes && linhaComponentes.classList.contains('linha-componentes')) {
        const cloneComponentes = linhaComponentes.cloneNode(true);
        cloneComponentes.style.display = 'none';
        cloneProduto.after(cloneComponentes);
    }

    // Monitora os inputs da nova linha


    showNotification('Produto composto clonado com sucesso!', 'info');

    return cloneProduto;
}

function clonarLinha(btn) {
    const linhaOriginal = btn.closest('tr');
    const clone = linhaOriginal.cloneNode(true);

    clone.querySelectorAll('input').forEach(inp => {
        inp.value = 0;
        inp.dispatchEvent(new Event('input'));
    });

    clone.querySelector('.valor-total').textContent = '0,00';

    linhaOriginal.after(clone);clone.dataset.clone="1";


    showNotification('Produto clonado com sucesso!', 'info');
}

function showLoading(show) {
    document.getElementById('loading').style.display = show ? 'flex' : 'none';
}

function toggleCapsula(btn) {
    const conteudo = btn.nextElementSibling;
    const icon = btn.querySelector('.capsula-icon i');
    const isOpen = conteudo.style.display === 'block';

    // Fecha todas as cápsulas da mesma página (opcional - comportamento accordion)
    // Se quiser que abram independentemente, comente as 3 linhas abaixo
    // const container = btn.closest('.pagina');
    // container.querySelectorAll('.capsula-conteudo').forEach(c => c.style.display = 'none');
    // container.querySelectorAll('.capsula-icon i').forEach(i => i.className = 'fas fa-chevron-right');

    if (isOpen) {
        conteudo.style.display = 'none';
        icon.className = 'fas fa-chevron-right';
        btn.classList.remove('ativa');
    } else {
        conteudo.style.display = 'block';
        icon.className = 'fas fa-chevron-down';
        btn.classList.add('ativa');
    }

    // Recalcula após abrir (garante que inputs novos sejam monitorados)
    setTimeout(() => {

        calcularValores();
    }, 50);
}

function bloquearAutocompleteCliente() {
    const paginaCliente = document.querySelector('.pagina.ativa');
    if (!paginaCliente) return;

    const inputs = paginaCliente.querySelectorAll('input[type="text"]');
    inputs.forEach(function (input) {
        if(input.dataset.configurado)return;
        input.dataset.configurado="1";
        // Define autocomplete para valor que o Chrome não reconhece como campo de formulário
        input.setAttribute('autocomplete', 'one-time-code');
        input.setAttribute('data-lpignore', 'true');
        input.setAttribute('data-form-type', 'other');

        // Para campos de data e número, adiciona readonly que é removido no focus
        if (input.id === 'cliente_data' || input.id === 'cliente_numero') {
            if (!input.hasAttribute('readonly')) {
                input.setAttribute('readonly', 'readonly');
            }
        }

        // Previne o dropdown de autocomplete do Chrome
        input.addEventListener('focus', function (e) {
            this.setAttribute('autocomplete', 'one-time-code');
            if (this.id === 'cliente_data' || this.id === 'cliente_numero') {
                this.removeAttribute('readonly');
            }
        });

        input.addEventListener('blur', function (e) {
            if (this.id === 'cliente_data' || this.id === 'cliente_numero') {
                this.setAttribute('readonly', 'readonly');
            }
        });

        // Previne sugestões ao digitar
        input.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                if (this.getAttribute('autocomplete') === 'one-time-code') {
                    e.stopPropagation();
                }
            }
        });
    });
}

function calcularRebites() {
    const mapa = {};
    document.querySelectorAll('.pagina').forEach((pagina, idx) => {
        if (nomesPaginas[idx] !== 'ESTRUTURA METALICA') return;

        pagina.querySelectorAll('tbody tr').forEach(linha => {
            const cod = String(linha.cells[1]?.textContent.trim());
            const C = parseFloat(linha.querySelector('.comprimento')?.value) || 0;
            const A = parseFloat(linha.querySelector('.largura')?.value) || 0;
            const Q = parseFloat(linha.querySelector('.quantidade')?.value) || 0;
            if (cod) mapa[cod] = { C, A, Q };
        });
    });

    const get = (cod) => {
        const v = mapa[cod];
        return v ? (v.C + v.C + v.A + v.A) * v.Q * 6 : 0;
    };

    const total =
        get('32435') + // CA
        get('25652') + // RA
        get('40524') + // IO
        get('28618') + // DE
        get('46684') + // CON
        get('1279') + // TA
        get('42209') + // DOS
        get('20839') + // IN
        get('83516') + // FER
        get('50795') + // NO
        get('87182') + // GRAN
        get('26891') + // DE
        get('61927') + // PRA
        get('21768') + // CA
        get('29759') + // CE
        get('27842');  // TE

    document.getElementById('rebites-valor').textContent = '>.< ' + total.toFixed(2).replace('.', ',');
}

function calcularEletrodos() {
    const mapa = {};
    document.querySelectorAll('.pagina').forEach((pagina, idx) => {
        if (nomesPaginas[idx] !== 'ESTRUTURA METALICA') return;

        pagina.querySelectorAll('tbody tr').forEach(linha => {
            const cod = String(linha.cells[1]?.textContent.trim());
            const Q = parseFloat(linha.querySelector('.quantidade')?.value) || 0;
            if (cod) mapa[cod] = Q;
        });
    });

    const get = (cod, mult = 2) => (mapa[cod] || 0) * mult;

    const total =
        get('85521') +       // MEU
        get('95264') +     // DE
        get('64713') +    // US
        get('80542') +    // MEU
        get('73549') +    // SE
        get('60404') +       // NHOR
        get('32435', 4) + // MI
        get('25652', 4) +  // AJU
        get('40524', 4) +      // DA
        get('28618', 4) +  // POR
        get('46684', 4) + // FA
        get('1279', 4) + // VOR
        get('42209', 4) + // E
        get('20839', 4) +      // NA
        get('83516', 4) +  // ES
        get('50795', 4) + // CO
        get('87182', 4) + // NO
        get('26891', 4) + // TRA
        get('61927', 4) + // BA
        get('21768', 4) +    // LHO
        get('29759', 4) +  // OU
        get('27842', 4) + // FA
        get('75911', 2) + // CU
        get('74354', 2) + // DA
        get('52372', 2) + // DE
        get('68733', 2) + // ES
        get('24177', 2) + // TOU
        get('22439', 2) + // VI
        get('13462', 2) + // CI
        get('1131', 2) + // ADO
        get('892', 2) + // NO
        get('747', 2) + // ZAP
        get('59011', 2) + // INS
        get('35975', 2) + // TA
        get('11568', 2) + // ENO
        get('54955', 2) + // FACE
        get('60251', 2);  // BOOK

    document.getElementById('eletrodos-valor').textContent = '>.< ' + total.toFixed(2).replace('.', ',');
}

function initializeInterface() {
    console.log('📊 Inicializando interface...');

    const paginasContainer = document.getElementById("paginas-container");
    const barraInferior = document.getElementById("barra-inferior");

    if (!paginasContainer || !barraInferior) {
        console.error('❌ Elementos principais não encontrados');
        showNotification('Erro: Elementos da página não encontrados', 'error');
        return;
    }

    showLoading(true);

    // ======================  AGORA DENTRO DO SETTIMEOUT  ======================
    setTimeout(() => {
        paginasContainer.innerHTML = '';
        barraInferior.innerHTML = '';

        nomesPaginas.forEach((nome, index) => {
            const pagina = document.createElement("div");
            pagina.dataset.nome=nome;
            pagina.className = "pagina" + (index === 0 ? " ativa" : "");

            if (nome === "CLIENTE") {
                pagina.innerHTML = criarPaginaCliente();
            } else if (nome === "TOTAL GERAL") {
                pagina.innerHTML = `
          <table class="planilha" style="margin-bottom:0px;">
                        <tbody>
                            <tr><td style="width:20%"><i class="fas fa-user"></i> CLIENTE</td><td colspan="3"><input id="orc_cliente_nome" type="text" style="width:98%" readonly></td>                    <td style="width:20%"><i class="fas fa-map-marker-alt"></i> ENDEREÇO</td><td colspan="3"><input id="orc_cliente_endereco" type="text" style="width:98%" readonly></td></tr>
                            <tr><td style="width:20%"><i class="fas fa-phone"></i> TELEFONE</td><td colspan="3"><input id="orc_cliente_telefone" type="text" style="width:98%" readonly></td>              <td style="width:20%"><i class="fas fa-calendar"></i> DATA</td><td colspan="3"><input id="orc_cliente_data" type="text" style="width:98%" readonly></td></tr>
                            <tr><td style="width:20%"><i class="fas fa-tools"></i> SERVIÇO</td><td colspan="3"><input id="orc_cliente_servico" type="text" style="width:271%" readonly></td> <td></td>  <td></td>
                            <tr><td style="width:20%"><i class="fas fa-user-tie"></i> FUNCIONÁRIO</td><td colspan="3"><input id="orc_cliente_funcionario" type="text" style="width:98%" readonly></td>     <td style="width:20%"><i class="fas fa-hashtag"></i>Nº FUNCIONÁRIO</td><td colspan="3"><input id="orc_cliente_numero" type="text" style="width:98%" readonly></td></tr>
                        </tbody>
                    </table> 


                    
                    <table class="planilha" id="tabela-extra" style="margin-top: 20px;">
                        <tr>
                            <td class="rotacionado"><i class="fas fa-calculator"></i> TOTAL</td>

                            <td><i class="fas fa-credit-card"></i> PIX</td>
                            <td><i class="fas fa-money-check"></i> CHEQUE</td>
                            <td><i class="fas fa-money-bill"></i> DINHEIRO</td>
                            <td><i class="fas fa-credit-card"></i> CARTÃO</td>
                            <td><i class="fas fa-pencil-alt"></i> ANOTAR</td>
                            <td><i class="fas fa-calculator"></i> V. TOTAL</td>

                        </tr>
                        <tr>
                            <td>À VISTA</td>
                            <td class="clicavel"></td>
                            <td class="clicavel"></td>
                            <td class="clicavel"></td>
                            <td class="clicavel"></td>
                            <td class="clicavel"></td>
                            <td id="linha2"></td>
                        </tr>

                        <tr>
                            <td>A PRAZO</td>
                            <td class="clicavel"></td>
                            <td class="clicavel"></td>
                            <td class="clicavel"></td>
                            <td class="clicavel"></td>
                            <td class="clicavel"></td>
                            <td id="linha3"></td>
                        </tr>
                        <tr>
                            <td style="backdrop-filter: none; border: rgba(0, 56, 112, 0); background: rgba(0, 56, 112, 0);" class="clicavel"></td>
                            <td style="backdrop-filter: none; border: rgba(0, 56, 112, 0); background: rgba(0, 56, 112, 0);" class="clicavel"></td>
                            <td style="backdrop-filter: none; border: rgba(0, 56, 112, 0); background: rgba(0, 56, 112, 0);" class="clicavel"></td>
                            <td style="backdrop-filter: none; border: rgba(0, 56, 112, 0); background: rgba(0, 56, 112, 0);" class="clicavel"></td>
                            <td style="backdrop-filter: none; border: rgba(0, 56, 112, 0); background: rgba(0, 56, 112, 0);" class="clicavel"></td>
                        </tr>
                        <tr>
                            <td>A VISTA</td>
                            <td>ENTRADA ${percentualAS(regrasAS.entrada)}</td>
                            <td id="AV30"></td>
                            <td></td>
                            <td></td>
                            <td>RESTANTE ${percentualAS(100-regrasAS.entrada)}</td>
                            <td id="AV70"></td>
                        </tr>
                        <tr>
                            <td>A PRAZO</td>
                            <td>ENTRADA ${percentualAS(regrasAS.entrada)}</td>
                            <td id="AP30"></td>
                            <td></td>
                            <td></td>
                            <td>RESTANTE ${percentualAS(100-regrasAS.entrada)}</td>
                            <td id="AP70"></td>
                        </tr>
                    </table>
                `;

            } else if (nome === "ORÇAMENTO") {
                pagina.innerHTML = `
                    <table class="planilha" id="tabela-total-geral">
                        <thead>
                            <tr><th><i class="fas fa-list"></i> Categoria</th><th><i class="fas fa-dollar-sign"></i> Total (R$)</th></tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                    
                    <div class="orcamento-container">
                        <table class="planilha orcamento-coluna" id="orcamento-coluna1">
                            <thead>
                                <tr class="categoriaPROD">
                                    <th>Código</th>
                                    <th>Produto</th>
                                    <th>Qtd</th>
                                    <th>Unid</th>
                                    <th>Valor</th>
                                </tr>
                            </thead>
                            <tbody></tbody>
                        </table>
                    </div>
                `;
            } else {
                pagina.innerHTML = criarTabela(nome);
            }

            paginasContainer.appendChild(pagina);

            const btn = document.createElement("button");
            btn.textContent = nome;
            if (index === 0) btn.classList.add("ativo");
            btn.addEventListener("click", () => mudarPagina(index));
            barraInferior.appendChild(btn);
        });

        calcularValores();

        updateCategoryFilter();
        showLoading(false);

        // ======================  AGORA SIM, MUDE A PÁGINA  ======================
        mudarPagina(0);
        iniciarAS();
    }, 300);
}

function mudarPagina(indice) {
    sincronizarClienteParaOrcamento();
    const paginas = document.querySelectorAll('.pagina');
    const botoes = document.querySelectorAll('.barra-inferior button');

    paginas.forEach((p, i) => {
        const ativa = i === indice;
        p.classList.toggle('ativa', ativa);
        botoes[i].classList.toggle('ativo', ativa);
    });

    const mostrarRebitesEletrodos = nomesPaginas[indice] === 'ESTRUTURA METALICA';
    const mostrarTempoPP = nomesPaginas[indice] === 'MÃO DE OBRA';
    const mostrarInfoCliente = nomesPaginas[indice] === 'CLIENTE';



    const r = document.getElementById('rebites-flutuante');
    const e = document.getElementById('eletrodos-flutuante');
    const t = document.getElementById('tempo-pp-flutuante');
    const c = document.getElementById('info-cliente-flutuante');

    if (r) r.style.display = mostrarRebitesEletrodos ? 'block' : 'none';
    if (e) e.style.display = mostrarRebitesEletrodos ? 'block' : 'none';
    if (t) t.style.display = mostrarTempoPP ? 'block' : 'none';
    if (c) c.style.display = mostrarInfoCliente ? 'block' : 'none';

    if (mostrarInfoCliente) {
        setTimeout(bloquearAutocompleteCliente, 100);
    }
}

function atualizarOrcamento() {
    const tbody = document.querySelector("#orcamento-coluna1 tbody");
    if (!tbody) {
        console.warn("⚠️ Tabela de orçamento não encontrada");
        return;
    }

    tbody.innerHTML = '';

    let totalOrcamento = 0;
    const items = [];

    // Percorre TODAS as linhas de produtos de TODAS as páginas
    document.querySelectorAll('tr[data-formula]').forEach(linha => {
        const codigo = linha.cells[1]?.textContent.trim();
        const nome = linha.cells[2]?.textContent.trim();
        const unidade = linha.cells[5]?.textContent.trim() || "";
        const quantidade = parseFloat(linha.querySelector(".quantidade")?.value) || 0;
        const valorTotal = parseFloat(linha.querySelector(".valor-total")?.textContent.replace(',', '.')) || 0;

        if (quantidade <= 0) return;

        // Verifica se é um produto composto
        const isComposto = linha.classList.contains("produto-composto");

        if (isComposto) {
            // === PRODUTO COMPOSTO: mostra apenas os COMPONENTES ===

            // Busca o produto no catalogoProdutos para obter os componentes
            const produtoBanco = encontrarProdutoPorCodigo(codigo);
            // Se encontrou o produto e tem componentes, adiciona cada componente
            if (produtoBanco && produtoBanco.componentes && produtoBanco.componentes.length > 0) {
                produtoBanco.componentes.forEach(comp => {
                    // Ignora componentes que começam com "ML" (se houver)
                    if (comp.codigo && comp.codigo.startsWith("ML")) return;

                    const valorComp = comp.preco * quantidade;

                    items.push({
                        codigo: comp.codigo,
                        nome: comp.nome,
                        quantidade: quantidade,
                        unidade: comp.unidade || "UNID",
                        valorTotal: valorComp
                    });
                    totalOrcamento += valorComp;
                });
            }
        } else {
            // === PRODUTO NORMAL: mostra o produto diretamente ===
            items.push({ codigo, nome, quantidade, unidade, valorTotal });
            totalOrcamento += valorTotal;
        }
    });

    // Ordena os itens por código
    items.sort((a, b) => a.codigo.localeCompare(b.codigo));

    // Renderiza os itens na tabela
    items.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.codigo}</td>
            <td>${item.nome}</td>
            <td>${item.quantidade}</td>
            <td>${item.unidade}</td>
            <td>R$ ${item.valorTotal.toFixed(2).replace('.', ',')}</td>
        `;
        tbody.appendChild(row);
    });

    const {imposto,total:totalComImposto}=pagamento(totalOrcamento);

    // Linha de imposto
    const impostoRow = document.createElement('tr');
    impostoRow.style.background = 'var(--barra-imposto)';
    impostoRow.innerHTML = `
        <td></td>
        <td><strong><i class="fas fa-receipt"></i> IMPOSTO ${percentualAS(regrasAS.imposto)}</strong></td>
        <td>1</td>
        <td></td>
        <td><strong>R$ ${imposto.toFixed(2).replace('.', ',')}</strong></td>
    `;
    tbody.appendChild(impostoRow);

    const desc=pagamento(totalOrcamento).desconto;
    if(desc)tbody.insertAdjacentHTML("beforeend","<tr><td></td><td colspan='3'>Desconto</td><td>− "+reais(desc)+"</td></tr>");
    // Linha total
    const totalRow = document.createElement('tr');
    totalRow.style.background = 'var(--total)';
    totalRow.style.fontWeight = 'bold';
    totalRow.innerHTML = `
        <td></td>
        <td colspan="3" style="text-align:right;"><i class="fas fa-calculator"></i> TOTAL:</td>
        <td>${reais(totalComImposto)}</td>
    `;
    tbody.appendChild(totalRow);
}

function atualizarTotalGeral() {
    const tabelaGeral = document.querySelector("#tabela-total-geral tbody");
    if (!tabelaGeral) return;

    tabelaGeral.innerHTML = "";
    let somaGeral = 0;

    // Itera sobre todas as páginas/categorias
    document.querySelectorAll('.pagina').forEach((pagina, index) => {
        const nomePagina = nomesPaginas[index];
        if (!nomePagina || nomePagina === "CLIENTE" || nomePagina === "ORÇAMENTO" || nomePagina === "TOTAL GERAL") return;

        let soma = 0;

        // Soma todos os valores-total da página (incluindo dentro de cápsulas)
        pagina.querySelectorAll(".valor-total").forEach(v => {
            if(Number(v.closest("tr").querySelector(".quantidade")?.value)>0) soma += parseFloat(v.textContent.replace(',', '.')) || 0;
        });

        if (soma > 0) {
            somaGeral += soma;
            tabelaGeral.innerHTML += `
                <tr>
                    <td><i class="fas fa-folder"></i> ${nomePagina}</td>
                    <td>R$ ${soma.toFixed(2).replace('.', ',')}</td>
                </tr>
            `;
        }
    });

    const plano=pagamento(somaGeral);
    const imposto=plano.imposto;
    tabelaGeral.innerHTML += `
        <tr style="background: var(--barra-imposto)">
            <td><strong><i class="fas fa-receipt"></i> IMPOSTO ${percentualAS(regrasAS.imposto)}</strong></td>
            <td><strong>R$ ${imposto.toFixed(2).replace('.', ',')}</strong></td>
        </tr>
    `;

    mostrarTotais(plano);
}

function calcularValores() {

    
    document.querySelectorAll(".pagina:not([data-nome=CLIENTE]) .planilha").forEach(tabela => {
        const mapa = {};
        tabela.querySelectorAll("tbody tr").forEach(linha => {
            const codigo = linha.cells[1]?.textContent.trim();
            if (!codigo) return;
            const largura = parseFloat(linha.querySelector(".largura")?.value) || 0;
            const comprimento = parseFloat(linha.querySelector(".comprimento")?.value) || 0;
            const quantidade = parseFloat(linha.querySelector(".quantidade")?.value) || 0;
            mapa[codigo] = { C: comprimento, A: largura, Q: quantidade };
        });

        tabela.querySelectorAll("tbody tr").forEach(linha => {
            if (linha.querySelector(".preco-base")) {
                const precoBaseText = linha.querySelector(".preco-base").textContent.replace(',', '.');
                const precoBase = parseFloat(precoBaseText) || 0;
                const comprimento = parseFloat(linha.querySelector(".comprimento")?.value) || 0;
                const largura = parseFloat(linha.querySelector(".largura")?.value) || 0;
                const quantidade = parseFloat(linha.querySelector(".quantidade")?.value) || 0;
                let valorTotal = 0;
                const formula = linha.getAttribute("data-formula") || "";

                if (linha.classList.contains("produto-composto") || formula?.trim()) {
                    let expr = formula
                        .replace(/\$/g, precoBase.toString())
                        .replace(/\bQ\b(?!\[)/g, quantidade.toString())
                        .replace(/\bA\b(?!\[)/g, largura.toString())
                        .replace(/\bC\b(?!\[)/g, comprimento.toString());

                    expr = expr.replace(/C\[(\d+)\]/g, (_, cod) => {
                        const v = mapa[cod];
                        return v ? v.C.toString() : '0';
                    });
                    expr = expr.replace(/A\[(\d+)\]/g, (_, cod) => {
                        const v = mapa[cod];
                        return v ? v.A.toString() : '0';
                    });
                    expr = expr.replace(/Q\[(\d+)\]/g, (_, cod) => {
                        const v = mapa[cod];
                        return v ? v.Q.toString() : '0';
                    });

                    try {
                        if(linha.classList.contains("produto-composto")){
                            const produto=encontrarProdutoPorCodigo(linha.cells[1].textContent.trim());
                            valorTotal=produto.componentes.reduce((s,c)=>s+(c.codigo.startsWith("ML")?0:Number(c.preco)),0)*quantidade;
                        } else {
                            if(!/^[0-9.()+*/\s-]+$/.test(expr))throw Error();
                            valorTotal=eval(expr);
                            if(!Number.isFinite(valorTotal))throw Error();
                        }
                        delete linha.dataset.erro;
                    } catch {
                        linha.dataset.erro="Fórmula inválida";
                        valorTotal=0;
                    }
                }
                const tdValorTotal = linha.querySelector(".valor-total");
                if (tdValorTotal) {
                    tdValorTotal.textContent = valorTotal.toFixed(2).replace('.', ',');
                }
            }
        });
    });

    if(document.getElementById("rebites-valor")) calcularRebites();
    if(document.getElementById("eletrodos-valor")) calcularEletrodos();
    const erros = [...document.querySelectorAll("tr[data-erro]")].filter(r=>{
        if(Number(r.querySelector(".quantidade").value)>0)return true;
        return [...r.dataset.formula.matchAll(/\[(\d+)\]/g)].some(([,cod])=>
            [...r.closest("table").querySelectorAll("tr[data-formula]")].some(l=>l.cells[1].textContent.trim()===cod&&+l.querySelector(".quantidade").value>0));
    });
    const alerta = document.getElementById("alertaFormula");
    alerta.hidden=!erros.length;
    alerta.textContent="Total incompleto. Confira a fórmula de "+erros.map(r=>r.cells[1].textContent+" • "+r.cells[2].textContent).join(", ");
    atualizarTotalGeral();
    atualizarOrcamento();
    const diferenca=document.getElementById("avisoTotais");
    const final=document.querySelector("#orcamento-coluna1 tbody tr:last-child td:last-child")?.textContent;
    const vista=document.getElementById("linha2").textContent;
    const semQtd=[...document.querySelectorAll("tr[data-formula]")].filter(r=>!+r.querySelector(".quantidade").value&&parseFloat(r.querySelector(".valor-total").textContent.replace(",","."))>0);
    if(semQtd.length){diferenca.hidden=false;diferenca.textContent="Confira os itens calculados sem quantidade. Não incluídos na venda: "+semQtd.map(r=>r.cells[2].textContent.trim()).join(", ");return}
    diferenca.hidden=final===vista;
    diferenca.textContent="Confira antes de enviar. Orçamento "+final+" • Total Geral "+vista+
        (taxaTotal!==taxaOrcamento?" • Taxas diferentes ("+Math.round(taxaOrcamento*100)+"% e "+Math.round(taxaTotal*100)+"%)":" • Verifique os itens calculados sem quantidade.");
}

document.addEventListener("click", e => {

    const botao =
        e.target.closest(".expandir-composto");

    if (!botao) return;

    const linha =
        botao.closest("tr");

    const componentes =
        linha.nextElementSibling;

    componentes.style.display =
        componentes.style.display === "table-row"
            ? "none"
            : "table-row";

});

document.addEventListener("click", e => {
    if (e.target.classList.contains("clicavel")) {
        e.target.textContent = e.target.textContent === "X" ? "" : "X";
    }
});

window.addEventListener("click", e => {
    if (e.target.classList.contains("modal")) {
        e.target.style.display = "none";
    }
});

window.addEventListener("DOMContentLoaded", () => {
    initializeInterface();

    // Adiciona efeitos de entrada
    setTimeout(() => {
        document.body.classList.add('fade-in');
    }, 100);
});

document.addEventListener("input", e => {

    if (
        !e.target.classList.contains(
            "quantidade"
        )
    ) return;

    const linha =
        e.target.closest("tr");

    if (
        !linha.classList.contains(
            "produto-composto"
        )
    ) return;

    const componentes =
        linha.nextElementSibling;

    componentes.style.display =
        Number(e.target.value) > 0
            ? "table-row"
            : "none";

});
// Um único conjunto de eventos para todas as planilhas, inclusive linhas clonadas.

function aoEditar(e){
    if(e.target.matches(".largura,.comprimento,.quantidade")) calcularValores();
    if(e.target.id.startsWith("cliente_")) sincronizarClienteParaOrcamento();
}
document.addEventListener("input", aoEditar);
document.addEventListener("keydown", e=>{
    if(!ativoAS||document.querySelector("dialog[open]"))return;
    if(!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey)return;
    const fn={s:exportarExcelCompleto, p:imprimirExcelCompleto, o:()=>document.getElementById('importExcelInput').click()}[e.key.toLowerCase()];
    if(fn){e.preventDefault();if(!e.repeat)fn()}
});
document.addEventListener('DOMContentLoaded',()=>{
    const alerta=document.createElement("div");
    alerta.id="alertaFormula";alerta.hidden=true;alerta.setAttribute("role","alert");document.getElementById("paginas-container").before(alerta);
    const diferenca=document.createElement("div");
    diferenca.id="avisoTotais";diferenca.hidden=true;diferenca.setAttribute("role","alert");
    document.getElementById("paginas-container").before(diferenca);
    const painel=document.getElementById('painelAS'), abrir=document.getElementById('abrirMenu'), fechar=document.getElementById('fecharMenu');
    function exibir(aberto,foco=true){
        painel.hidden=!aberto;
        abrir.setAttribute('aria-expanded',String(aberto));
        if(foco)(aberto?fechar:abrir).focus();
    }
    abrir.onclick=()=>exibir(painel.hidden);
    fechar.onclick=()=>exibir(false);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!painel.hidden)exibir(false)});
    document.addEventListener('click',e=>{
        if(!painel.hidden&&e.target!==abrir&&(!painel.contains(e.target)||e.target.closest('button[onclick]')))exibir(false,false)
    });
    document.getElementById("categoryFilter").addEventListener("change",()=>exibir(false));
    const rodape=document.querySelector('footer');
    if(rodape)painel.append(rodape);
    const tema=document.getElementById("toggleTheme");
    function aplicar(claro){
        document.body.classList.toggle('light-mode',claro);
        tema.querySelector('i').className=claro?'fa-solid fa-sun':'fa-solid fa-moon';
        tema.querySelector('span').textContent=claro?'Modo Escuro':'Modo Claro';
    }
    if(tema){
        aplicar(localStorage.getItem('theme')==='light');
        tema.onclick=()=>{
            const claro=!document.body.classList.contains('light-mode');
            aplicar(claro);localStorage.setItem('theme',claro?'light':'dark');
        };
    }
});

function criarTabela(categoria) {
    const dadosCategoria = catalogoProdutos[categoria];

    // Se for categoria com subcategorias (ADESIVOS/BANNER)
    if (dadosCategoria && typeof dadosCategoria === 'object' && !Array.isArray(dadosCategoria)) {
        let html = '';
        const subcategorias = Object.keys(dadosCategoria);

        subcategorias.forEach((sub, index) => {
            const produtos = dadosCategoria[sub];
            let linhas = '';

            produtos.forEach(prod => {

                if (prod.tipo === "composto") {

                    linhas += criarLinhaProdutoComposto(prod);

                } else {

                    linhas += criarLinhaProduto(prod);

                }

            });

            html += `
                <div class="capsula-container">
                    <button class="capsula-header" onclick="toggleCapsula(this)" data-subcategoria="${sub}">
                        <span class="capsula-icon"><i class="fas fa-chevron-right"></i></span>
                        <span class="capsula-titulo">${sub}</span>
                        <span class="capsula-contador">(${produtos.length} produtos)</span>
                    </button>
                   <div class="capsula-conteudo" style="display: none;">
                        <table class="planilha">
                            <thead>
                                <tr>
                                    <th></th>
                                    <th style="opacity: 100%; font-size: 0px;">ID</th>
                                    <th>Nome</th>
                                    <th>Código</th>
                                    <th style="opacity: 100%; font-size: 0px;">Preço</th>
                                    <th>Medida</th>
                                    <th>${alturaPrimeiro?"Altura":"Largura"}</th>
                                    <th>${alturaPrimeiro?"Largura":"Altura"}</th>
                                    <th>Quant</th>
                                    <th style="opacity: 100%; font-size: 0px;">Desc</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${linhas}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        });

        return html;
    }

    // Categoria normal (sem subcategorias)
    const produtos = dadosCategoria || [];
    let linhas = '';

    produtos.forEach(prod => {

        if (prod.tipo === "composto") {

            linhas += criarLinhaProdutoComposto(prod);

        } else {

            linhas += criarLinhaProduto(prod);

        }

    });

    return `
        <table class="planilha">
            <thead>
                <tr>
                    <th></th>
                    <th style="opacity: 100%; font-size: 0px;">ID</th>
                    <th>Nome</th>
                    <th>Código</th>
                    <th style="opacity: 100%; font-size: 0px;">Preço</th>
                    <th>Medida</th>
                    <th>Largura</th>
                    <th>Altura</th>
                    <th>Quant</th>
                    <th style="opacity: 100%; font-size: 0px;">Desc</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
                ${linhas}
            </tbody>
        </table>
    `;
}
function criarLinhaProduto(prod) {
    return `
                <tr data-formula="${prod.formula || 'Q * $'}" data-product-id="${prod.codigo}">
                    <td class="col-clonar">
                        <button class="btn-clone" title="Clonar produto" onclick="clonarLinha(this)">
                            <i class="fas fa-copy"></i>
                        </button>
                    </td>
                    <td style="font-size: 14px; opacity: 100%; font-size: 0px;">${prod.codigo}</td>
                    <td style="font-size: 14px;">${prod.nome}</td>
                    <td style="font-size: 14px;">${prod.idX3D ?? prod.idx3D ?? ''}</td>
                    <td style="opacity: 100%; font-size: 0px;" class="preco-base">${prod.preco.toFixed(2).replace('.', ',')}</td>

                    <td style="font-size: 14px;">${prod.unidade || ''}</td>
                    <td style="width: 13%; font-size: 14px;"><input type="number" class="largura" min="0" step="1" value="0"></td>
                    <td style="width: 13%; font-size: 14px;"><input type="number" class="comprimento" min="0" step="1" value="0"></td>
                    <td style="width: 13%; font-size: 14px;"><input type="number" class="quantidade" min="0" step="1" value="0"></td>
                    <td style="opacity: 100%; font-size: 0px;"><input type="text" class="descricao" placeholder="."></td>
                    <td style="font-size: 14px;" class="valor-total">0,00</td>
                </tr>
            `;
}


function aplicarProdutoNaTabela({ codigo, nome, L, C, Q, unidade, precoBase, valorTotal }) {
    console.log(`🔍 Aplicando produto: ${codigo} | Q=${Q}, L=${L}, C=${C}`);

    // 🔍 Busca TODAS as linhas de produtos (IGNORA linhas de componentes)
    const todasLinhas = Array.from(document.querySelectorAll('tr[data-formula]'));

    // 🔍 Filtra apenas as que têm o código correto
    const linhasComCodigo = todasLinhas.filter(tr => {
        const codigoCelula = tr.cells[1]?.textContent?.trim();
        return codigoCelula === codigo;
    });

    console.log(`📦 Linhas encontradas com código ${codigo}:`, linhasComCodigo.length);

    if (linhasComCodigo.length === 0) {
        console.warn(`⚠️ Nenhuma linha encontrada com código: ${codigo}`);
        return;
    }

    // 🔍 Tenta encontrar uma linha vazia (quantidade = 0)
    const candidatas=linhasComCodigo.filter(tr=>tr.cells[2].textContent.trim()===nome);
    const alvo=candidatas.length?candidatas:linhasComCodigo;
    let linhaDisponivel = alvo.find(tr => {
        const qtd = parseFloat(tr.querySelector('.quantidade')?.value) || 0;
        return qtd === 0;
    });

    // 🔥 Se não houver linha vazia, clona a última
    if (!linhaDisponivel) {
        const ultima = alvo.at(-1);
        console.log(`🧬 Clonando linha para ${codigo}`);

        // Verifica se é produto composto
        const isComposto = ultima.classList.contains('produto-composto');

        if (isComposto) {
            // Clona produto composto (não tem .btn-clone, usa lógica diferente)
            linhaDisponivel = clonarLinhaComposto(ultima);
        } else {
            // Clona produto normal
            const btnClone = ultima.querySelector('.btn-clone');
            if (btnClone) {
                clonarLinha(btnClone);
                linhaDisponivel = ultima.nextElementSibling;
            }
        }
    }

    if (!linhaDisponivel) {
        console.error(`❌ Falha ao obter linha disponível para ${codigo}`);
        return;
    }

    // ✅ Preenche a linha (VERIFICA se inputs existem antes de preencher)
    const inputLargura = linhaDisponivel.querySelector('.largura');
    const inputComprimento = linhaDisponivel.querySelector('.comprimento');
    const inputQuantidade = linhaDisponivel.querySelector('.quantidade');

    if (inputLargura) inputLargura.value = L || 0;
    if (inputComprimento) inputComprimento.value = C || 0;
    if (inputQuantidade) {
        inputQuantidade.value = Q;
        // Dispara evento input para recalcular
        inputQuantidade.dispatchEvent(new Event('input'));
    }

    // Se for produto composto e Q > 0, expande os componentes
    if (linhaDisponivel.classList.contains('produto-composto') && Q > 0) {
        const componentes = linhaDisponivel.nextElementSibling;
        if (componentes && componentes.classList.contains('linha-componentes')) {
            componentes.style.display = 'table-row';
            const icon = linhaDisponivel.querySelector('.expandir-composto i');
            if (icon) icon.className = 'fas fa-chevron-down';
        }
    }

    console.log(`✅ Produto ${codigo} aplicado com sucesso.`);
}