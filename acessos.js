function bytes(s){return Uint8Array.from(atob(s),x=>x.charCodeAt(0))}
function base64AS(a){return btoa(String.fromCharCode(...new Uint8Array(a)))}
function aes(k){return crypto.subtle.importKey("raw",k,"AES-GCM",false,["encrypt","decrypt"])}
async function derivar(senha,salt){
 const material=await crypto.subtle.importKey("raw",new TextEncoder().encode(senha),"PBKDF2",false,["deriveKey"]);
 return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:600000,hash:"SHA-256"},material,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])
}
function abrirCofre(key,c){return crypto.subtle.decrypt({name:"AES-GCM",iv:bytes(c.iv)},key,bytes(c.dados))}
function configurarVagas(contas,chave){
 const vagas=document.getElementById("vagas");
 document.getElementById("permissoes").hidden=false;
 const campos=contas.map((c,i)=>{
   const linha=document.createElement("article");
   linha.style.gridTemplateColumns="1fr 2fr 2fr";
   linha.innerHTML="<b>"+(i?"Vaga "+i:"Principal")+"</b><input placeholder='Usuário'><input type='password' placeholder='Nova senha' autocomplete='new-password'>";
   const [u,p]=linha.querySelectorAll("input");u.value=c?.usuario||"";vagas.append(linha);return [u,p]
 });
 document.getElementById("atualizar").onclick=async()=>{
  const nova=[];
  for(const [i,[u,p]] of campos.entries()){
    const usuario=u.value.trim();
    if(i&&!usuario){nova.push(null);continue}
    if(!usuario||nova.some(c=>c?.usuario===usuario))return alert("Revise os nomes de usuário.");
    if(!p.value&&contas[i]?.usuario===usuario){nova.push(contas[i]);continue}
    if(p.value.length<12)return alert("Informe uma senha com pelo menos 12 caracteres.");
    const sal=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
    const dados=await crypto.subtle.encrypt({name:"AES-GCM",iv},await derivar(p.value,sal),chave);
    nova.push({usuario,sal:base64AS(sal),iv:base64AS(iv),dados:base64AS(dados)})
  }
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["const contasAS = "+JSON.stringify(nova,null,2)+";"],{type:"text/javascript"}));a.download="usuarios.js";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 };
}
