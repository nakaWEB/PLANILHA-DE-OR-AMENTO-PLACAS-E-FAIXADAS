const $as=id=>document.getElementById(id);
const reais=n=>n.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}).replace(/\u00a0/g," ");
const percentualAS=n=>n.toLocaleString("pt-BR")+"%";
const taxaOrcamento=regrasAS.imposto/100,taxaTotal=taxaOrcamento;
let parcelasAS=regrasAS.parcelas,descontoAS=regrasAS.desconto;
let ativoAS=false,pastaAS,versaoAS=0,gravadaAS=0,timerAS,filaAS=Promise.resolve(),idAS=crypto.randomUUID().slice(0,10);
function pagamento(sub,n=parcelasAS){
 const base=Math.round(sub*100),pct=(v,p)=>Math.round(v*Math.round(p*100)/10000);
 const trib=pct(base,regrasAS.imposto),desc=pct(base+trib,descontoAS);
 const v=base+trib-desc,p=v+pct(v,regrasAS.acrescimo);
 const av=pct(v,regrasAS.entrada),ap=pct(p,regrasAS.entrada);
 const saldo=p-ap,unit=Math.floor(saldo/n),resto=saldo%n;
 const parcelas=Array.from({length:n},(_,i)=>(unit+(i>=n-resto?1:0))/100);
 const texto=resto&&n>1?(n-resto)+" × "+reais(unit/100)+" + "+resto+" × "+reais(parcelas.at(-1)):n+" × "+reais(unit/100);
 return {imposto:trib/100,desconto:desc/100,total:v/100,prazo:p/100,av:av/100,sv:(v-av)/100,ap:ap/100,sp:saldo/100,parcelas,texto};
}
function mostrarTotais(p){
 for(const [campo,n] of Object.entries({linha2:p.total,linha3:p.prazo,AV30:p.av,AV70:p.sv,AP30:p.ap,AP70:p.sp,vistaAS:p.total,prazoAS:p.prazo})){
   if($as(campo))$as(campo).textContent=reais(n);
 }
 if($as('parceladoAS'))$as('parceladoAS').textContent=p.texto;
 if($as('valorDesc'))$as('valorDesc').textContent=reais(p.desconto);
 if(p.desconto)$as("tabela-total-geral").tBodies[0].insertAdjacentHTML("beforeend","<tr><td>Desconto</td><td>− "+reais(p.desconto)+"</td></tr>");
}
const camposAS=['nome','telefone','servico','funcionario'];
function validarAS(){
 if(!ativoAS||!pastaAS)return false;
 if(camposAS.some(c=>!$as("cliente_"+c).value.trim())){
  mudarPagina(0);showNotification("Preencha nome, telefone, serviço e funcionário.","error");return false;
 }
 return true;
}
function chaveAS(r){return [r.closest(".pagina").dataset.nome,r.closest(".capsula-container")?.querySelector(".capsula-titulo")?.textContent||"",r.cells[1].textContent.trim(),r.cells[2].textContent.trim()]}
function itensAS(){
 return [...document.querySelectorAll("tr[data-formula]")].map(r=>({
  ref:chaveAS(r),valores:["largura","comprimento","quantidade"].map(k=>r.querySelector("."+k)?.value||"0")
 })).filter(i=>i.valores.some(Number));
}
function estadoAS(){
 return {tabela:tabelaAS,cliente:lerCliente(),itens:itensAS(),parcelas:parcelasAS,desconto:descontoAS,descricao:$as("cliente_descricao_pdf").value,
 simulacoes:anexosAS,documento:$as("docAS").value,contato:$as("contatoAS").value,marcas:[...document.querySelectorAll('.clicavel')].map(t=>t.textContent==="X")};
}
function limparItens(){
 document.querySelectorAll('tr[data-clone]').forEach(r=>r.remove());
 document.querySelectorAll('tr[data-formula] input[type=number]').forEach(i=>i.value=0);
 document.querySelectorAll('.linha-componentes').forEach(r=>r.style.display="none");
 $as('searchInput').value='';searchProducts();
}
function aplicarItensAS(itens){
 const rows=[...document.querySelectorAll("tr[data-formula]:not([data-clone])")];
 const alvos=itens.map(i=>{
   let op=rows.filter(r=>chaveAS(r).slice(0,3).every((c,j)=>c===i.ref[j]));
   const r=op.find(r=>chaveAS(r)[3]===i.ref[3])||(op.length===1?op[0]:null);
   if(!r)throw Error("Confira o cadastro de "+i.ref[3]+" nesta tabela.");
   return r;
 });
 limparItens();
 const usados=new Map();
 itens.forEach((i,j)=>{
   const base=alvos[j];let r=base;
   if(usados.has(base)){
    const ant=usados.get(base);r=base.cloneNode(true);r.dataset.clone="1";ant.after(r);
   }
   usados.set(base,r);
   ["largura","comprimento","quantidade"].forEach((k,x)=>{const el=r.querySelector("."+k);if(el)el.value=i.valores[x]});
 });
 calcularValores();
}
function restaurar(d){
 if(d.tabela!==tabelaAS)throw Error("Abra o arquivo na tabela "+d.tabela);
 aplicarItensAS(d.itens);
 for(const k of Object.keys(lerCliente()))$as("cliente_"+k).value=d.cliente[k]||"";
 $as("cliente_descricao_pdf").value=d.descricao||"";
 anexosAS=d.simulacoes|| (d.imagem?[{src:d.imagem,w:d.dimensoes?.largura||1,h:d.dimensoes?.altura||1,nome:"Simulação"}]:[]);
 $as("docAS").value=d.documento||"";$as("contatoAS").value=d.contato||"";
 listarAnexos();
 document.querySelectorAll(".clicavel").forEach((t,i)=>t.textContent=d.marcas?.[i]?"X":"");
 parcelasAS=d.parcelas;descontoAS=d.desconto||0;$as("nParc").value=parcelasAS;$as('descAS').value=descontoAS;
 calcularValores();mudarPagina(0);agendar();
}
async function escolherPasta(){
 try{
   if(!window.showDirectoryPicker)throw Error("Abra no Chrome ou Edge para escolher uma pasta no computador.");
   const dir=await window.showDirectoryPicker({mode:"readwrite"});
   if(await dir.requestPermission({mode:"readwrite"})!=="granted")throw Error("Libere a gravação na pasta.");
   pastaAS=dir;$as("escolha").textContent="✓ "+dir.name;$as('msgInicio').textContent="";
   if(ativoAS)agendar();
 }catch(e){const msg=e.name==="AbortError"?"Selecione uma pasta para continuar.":e.message;
 if(ativoAS)showNotification(msg,"error");else $as("msgInicio").textContent=msg}
}
function agendar(){
 if(!ativoAS)return;
 versaoAS++;clearTimeout(timerAS);$as("statusAS").textContent="Salvando…";
 timerAS=setTimeout(()=>gravarAS(true),1200);
}
function gravarAS(auto){
 if(!ativoAS||!pastaAS)return;
 const v=versaoAS,dir=pastaAS;
 filaAS=filaAS.then(async()=>{
  try{
   const base=(tabelaAS+"_"+lerCliente().nome).replace(/[\\/:*?"<>|\x00-\x1f]/g,"-").slice(0,80);
   const nome=(auto?"AUTO_"+tabelaAS:"ORC_"+base)+"_"+idAS+".xlsx";
   const blob=montarExcel();
   const h=await dir.getFileHandle(nome,{create:true});
   const w=await h.createWritable();
   try{await w.write(blob);await w.close()}catch(e){await w.abort().catch(()=>{});throw e}
   gravadaAS=Math.max(gravadaAS,v);
   if(v===versaoAS)$as("statusAS").textContent="✓ "+dir.name+" · "+new Date().toLocaleTimeString("pt-BR");
   if(!auto)showNotification("Salvo em "+dir.name,"success");
  }catch(e){$as("statusAS").textContent="Falha ao salvar • escolher pasta";$as("statusAS").title=e.message;showNotification("Falha ao gravar. Selecione a pasta novamente.","error")}
 });
 return filaAS;
}
function exportarExcelCompleto(){if(validarAS())return gravarAS(false)}
function baixarAS(blob,nome){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=nome;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
window.addEventListener("beforeunload",e=>{if(versaoAS>gravadaAS){e.preventDefault();e.returnValue=""}});
function iniciarAS(){

 document.body.insertAdjacentHTML("beforeend",`
 <div id="topoAS"><button id="statusAS" onclick="escolherPasta()">Pasta</button><button onclick="mudarPagina(nomesPaginas.indexOf('TOTAL GERAL'))">À vista <strong id="vistaAS"></strong></button><button onclick="mudarPagina(nomesPaginas.indexOf('TOTAL GERAL'))">A prazo <strong id="prazoAS"></strong></button></div>
 <dialog class="asBox" id="inicioAS"><form id="dadosAS">
 <small>AS INFORMÁTICA &nbsp; / &nbsp; ${tabelaAS}</small><h2>Novo orçamento</h2>
 <label>Nome do cliente<input name="nome" required autofocus maxlength="90"></label>
 <label>Telefone<input type="tel" name="telefone" required maxlength="30"></label>
 <label>Serviço<input name="servico" required maxlength="120"></label>
 <label>Funcionário<input name="funcionario" required maxlength="60"></label>
 <button type="button" id="escolha" onclick="escolherPasta()">Escolher pasta de salvamento</button>
 <p>O rascunho automático e o orçamento serão gravados nessa pasta.</p>
 <div id="msgInicio" role="alert"></div>
 <div class="acoes"><a href="index.html">Voltar</a><button class="principal">Iniciar orçamento</button></div>
 <button type="button" id="retomar">Abrir Excel ou rascunho com dados do cliente</button></form></dialog>
 <dialog class="asBox" id="pdfAS"><form id="textoAS">
 <small>AS INFORMÁTICA &nbsp; / &nbsp; PROPOSTA</small><h2>Gerar orçamento em PDF</h2>
 <label>Descrição do serviço<textarea id="cliente_descricao_pdf" required rows="5" placeholder="Descreva o que está incluído na proposta"></textarea></label>
 <div class="gradeAS"><label>Contato (opcional)<input id="contatoAS" maxlength="55" placeholder="Nome do cliente"></label><label>CPF ou CNPJ (opcional)<input id="docAS" maxlength="22"></label></div>
 <label for="arquivosAS" id="zonaAS">＋ Anexar imagens de simulação
 <span>Selecione ou arraste imagens JPG, PNG ou WebP</span>
 <input type="file" multiple accept="image/jpeg,image/png,image/webp" id="arquivosAS"></label>
 <div id="miniAS"></div><p id="msgPDF" role="status"></p><p id="erroPDF" role="alert"></p>
 <div class="acoes"><button id="sairPDF" type="button" onclick="this.closest('dialog').close()">Cancelar</button><button id="baixarPDF" class="principal">Gerar e baixar PDF</button></div></form></dialog>
 <dialog class="asBox" id="modelosAS"><small>MODELOS DE SERVIÇO</small><h2>${tabelaAS}</h2>
 <select id="listaAS"></select><div id="detalheAS"></div>
 <button class="principal" id="aplicarAS">Usar modelo</button><hr>
 <label>Salvar itens atuais como modelo<input id="nomeModelo" placeholder="Nome do modelo"></label>
 <p>Guarda itens, medidas e quantidades neste navegador, sem dados do cliente. Ao usar, aplica os preços atuais.</p>
 <div class="acoes"><button onclick="this.closest('dialog').close()">Fechar</button><button id="guardarModelo">Guardar modelo</button></div></dialog>`);
 $as("tabela-extra").insertAdjacentHTML("afterend",`<div id="saldoAS"><label>Desconto (%) <input id="descAS" type="number" min="0" max="100" step="0.01" value="${descontoAS}"></label><span id="valorDesc"></span><label>Parcelas do saldo <input type="number" min="1" max="120" id="nParc" value="${parcelasAS}"></label><strong id="parceladoAS"></strong></div>`);
 for(const id of ['nParc','descAS'])$as(id).oninput=e=>{
    if(!e.target.value||!e.target.validity.valid||!$as("nParc").validity.valid||!$as("descAS").validity.valid)return;
    parcelasAS=+$as("nParc").value||parcelasAS;descontoAS=+$as("descAS").value;calcularValores();agendar();
 };
 for(const id of ['nParc','descAS'])$as(id).onblur=e=>e.target.value=id==='nParc'?parcelasAS:descontoAS;
 $as('inicioAS').oncancel=e=>e.preventDefault();
 $as('inicioAS').showModal();
 $as('dadosAS').onsubmit=e=>{
  e.preventDefault();
  if(!pastaAS){$as('msgInicio').textContent="Escolha a pasta antes de iniciar.";return}
  for(const k of camposAS){
   const val=e.target.elements[k].value.trim();if(!val){e.target.elements[k].focus();return}
   $as("cliente_"+k).value=val;
  }
  $as("cliente_data").value=new Date().toLocaleDateString("pt-BR");
  ativarAS();
 };
 $as('retomar').onclick=()=>{
  if(!pastaAS){$as('msgInicio').textContent="Selecione primeiro a pasta de salvamento.";return}
  $as('importExcelInput').click();
 };
 $as('importExcelInput').onchange=async e=>{
   const file=e.target.files[0];e.target.value="";if(!file)return;
   if(ativoAS&&itensAS().length&&!confirm("Substituir os dados e itens atuais pelos do arquivo?"))return;
   if(ativoAS){clearTimeout(timerAS);await gravarAS(true)}
   try{
    const wb=XLSX.read(await file.arrayBuffer());
    if(wb.Sheets.DadosAS){
      const d=JSON.parse(XLSX.utils.sheet_to_json(wb.Sheets.DadosAS,{header:1}).map(r=>r[0]).join(""));
      restaurar(d);
    }else{
      if(!wb.SheetNames.length||!XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1}).some(r=>/^(CODIGO|CÓDIGO)$/i.test(r[0])))throw Error("Selecione o arquivo de edição.");
      await importarExcelOtimizado(file);
    }
    idAS=crypto.randomUUID().slice(0,10);
    if(camposAS.some(k=>!$as("cliente_"+k).value.trim())){
      ativoAS=false;
      for(const k of camposAS)$as('dadosAS').elements[k].value=$as("cliente_"+k).value;
      if(!$as('inicioAS').open)$as('inicioAS').showModal();
      $as('msgInicio').textContent="Complete os dados para abrir o orçamento.";return;
    }
    ativarAS();
   }catch(err){if(ativoAS)showNotification(err.message,"error");else $as("msgInicio").textContent=err.message}
 };
 configurarPDF();
 document.addEventListener("input",e=>{if(e.target.matches('input[id^="cliente_"],.largura,.comprimento,.quantidade,#cliente_descricao_pdf,#docAS,#contatoAS'))agendar()});
 document.addEventListener("click",e=>{if(e.target.closest(".clicavel,.btn-clone"))agendar()});
 calcularValores();
}
function ativarAS(){
 ativoAS=true;$as('inicioAS').close();mudarPagina(0);calcularValores();agendar();
}
function abrirPDF(){
 if(!validarAS())return;
 if(!$as("alertaFormula").hidden&&!confirm("Total incompleto por erro de fórmula. Continuar mesmo assim?"))return;
 if(!$as("cliente_descricao_pdf").value)$as("cliente_descricao_pdf").value=lerCliente().servico;
 $as("erroPDF").textContent="";listarAnexos();
 $as("pdfAS").showModal();$as("cliente_descricao_pdf").focus();
}
function abrirModelos(){
 const chave="modelos-AS-"+tabelaAS;
 const salvos=JSON.parse(localStorage.getItem(chave)||"[]");
 const exemplos={
 "Atendimento":["20703","53778"],"Lona rápida":["20703"],"Adesivos":["53778","1373"],
 "Toldo":["3671398715","3128493293","260620716"],"Placa ACM":["91765","53778"],
 "Placa lona":["20703","53778"],"Placas e fachada":["51669","53778"],"Aço galvanizado":["53778","1373"]
 };
 const modelos=[...salvos],vistos=new Set();
 for(const r of document.querySelectorAll('tr[data-formula]:not([data-clone])')){
  const ref=chaveAS(r);
  if(!exemplos[tabelaAS].includes(ref[2])||vistos.has(ref[0]+ref[2]))continue;
  vistos.add(ref[0]+ref[2]);
  modelos.push({nome:ref[0]+" • "+ref[3],exemplo:true,itens:[{ref,valores:["1","1","1"]}]});
 }
 const lista=$as("listaAS"),det=$as("detalheAS");
 lista.replaceChildren(...modelos.map((m,i)=>new Option(m.nome,i)));
 function mostrar(){
   const m=modelos[lista.selectedIndex];det.replaceChildren();
   if(!m)return;
   const p=document.createElement("p");p.textContent=m.exemplo?"Material inicial. Ajuste as medidas e inclua os acabamentos e a mão de obra necessários.":"Confira os itens antes de substituir a seleção atual.";
   det.append(p);
   m.itens.forEach(i=>{
    const label=document.createElement("label");label.textContent=i.ref[3];det.append(label);
    const row=document.createElement("div");row.className="gradeAS";
    ["Altura (A)","Compr. (C)","Quantidade"].forEach((k,j)=>{
     const l=document.createElement("label"),v=document.createElement("input");
     l.textContent=k;v.type="number";v.min=0;v.step="any";v.value=i.valores[j];
     v.oninput=()=>i.valores[j]=v.value;l.append(v);row.append(l);
    });det.append(row);
   })
 }
 lista.onchange=mostrar;mostrar();
 $as("guardarModelo").onclick=()=>{
   const nome=$as("nomeModelo").value.trim(),itens=itensAS();
   if(!nome||!itens.length)return alert("Dê um nome e preencha os produtos na planilha.");
   if(salvos.some(m=>m.nome===nome)&&!confirm("Atualizar este modelo?"))return;
   localStorage.setItem(chave,JSON.stringify([{nome,itens},...salvos.filter(m=>m.nome!==nome)]));
   $as("nomeModelo").value="";$as("modelosAS").close();showNotification("Modelo salvo","success");
 };
 $as("aplicarAS").onclick=()=>{
   const m=modelos[lista.selectedIndex];if(!m)return;
   if(m.itens.some(i=>i.valores.some(v=>v===""||+v<0)))return alert("Confira as medidas e quantidades.");
   if(itensAS().length&&!confirm("Substituir os produtos atuais por este modelo?"))return;
   try{aplicarItensAS(m.itens);$as("modelosAS").close();mudarPagina(nomesPaginas.indexOf("ORÇAMENTO"));agendar()}catch(e){alert(e.message)}
 };
 $as("modelosAS").showModal();
}
