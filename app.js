'use strict';
// Privacidade: nenhum localStorage, sessionStorage, IndexedDB, cookies, analytics ou backend.
// A lista e o rascunho existem SOMENTE na memória JavaScript desta aba.
const $ = (id) => document.getElementById(id);
let contacts = [];
const templates = {
  custom: '',
  aviso: 'Olá, {nome}! A Casa da Inovação tem um comunicado importante: [escreva o aviso aqui].',
  aula: 'Olá, {nome}! Passando para lembrar sobre a próxima aula da Casa da Inovação. Confira o dia e horário com a equipe.',
  evento: 'Olá, {nome}! A Casa da Inovação convida você para nossa próxima atividade. Entre em contato para mais informações.'
};
function sanitizePhone(value) {
  const digits = String(value).replace(/\D/g, '');
  if (!/^\d{10,15}$/.test(digits)) return null;
  // DDD brasileiro com 10 ou 11 dígitos: adiciona DDI 55. Demais números exigem DDI.
  return digits.length === 10 || digits.length === 11 ? `55${digits}` : digits;
}
function notify(message, isError=false) {
  $('notice').textContent = message;
  $('notice').style.color = isError ? '#bc405d' : '#5067dc';
}
function displayPhone(phone) { return `+${phone.slice(0,2)} •••• ${phone.slice(-4)}`; }
function render() {
  $('totalCount').textContent = String(contacts.length);
  $('consentCount').textContent = String(contacts.filter(c => c.authorized).length);
  const tbody = $('contactRows');
  tbody.replaceChildren();
  if (!contacts.length) {
    const tr = document.createElement('tr'); const td = document.createElement('td');
    td.colSpan = 4; td.className = 'empty'; td.textContent = 'Nenhum contato carregado. Comece com uma sessão vazia e privada.';
    tr.append(td); tbody.append(tr);
  }
  contacts.forEach(c => {
    const tr = document.createElement('tr');
    const name = document.createElement('td'); name.textContent = c.name;
    const phone = document.createElement('td'); phone.textContent = displayPhone(c.phone);
    const consent = document.createElement('td'); consent.textContent = 'Confirmada'; consent.className = 'approved';
    const cell = document.createElement('td');
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'remove'; btn.textContent = 'Remover';
    btn.addEventListener('click', () => { contacts = contacts.filter(item => item.id !== c.id); render(); notify('Contato removido desta sessão.'); });
    cell.append(btn); tr.append(name, phone, consent, cell); tbody.append(tr);
  });
  const selected = $('recipient').value;
  $('recipient').replaceChildren();
  const empty = document.createElement('option'); empty.value = ''; empty.textContent = 'Selecione um contato'; $('recipient').append(empty);
  contacts.filter(c=>c.authorized).forEach(c => {
    const opt = document.createElement('option'); opt.value = c.id; opt.textContent = c.name; $('recipient').append(opt);
  });
  if (contacts.some(c => c.id === selected)) $('recipient').value = selected;
  updatePreview();
}
function updatePreview() {
  const message = $('message').value;
  const c = contacts.find(c => c.id === $('recipient').value);
  $('previewText').textContent = message.trim() ? message.replaceAll('{nome}', c?.name || 'destinatário') : 'Sua mensagem aparecerá aqui quando começar a escrever.';
  $('charCount').textContent = `${message.length} / 2000 caracteres`;
  $('openWhatsApp').disabled = !(message.trim() && c?.authorized);
}
function addContact(name, phone, authorized) {
  const cleanName = String(name).trim().slice(0,80);
  const cleanPhone = sanitizePhone(phone);
  if (!cleanName || !cleanPhone || !authorized) return false;
  if (contacts.some(c => c.phone === cleanPhone)) return false;
  contacts.push({ id: `${Date.now()}-${contacts.length}-${Math.random().toString(36).slice(2)}`, name: cleanName, phone: cleanPhone, authorized:true });
  return true;
}
$('contactForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const ok = addContact($('name').value, $('phone').value, $('consent').checked);
  if (!ok) return notify('Verifique os campos, a autorização e se o telefone já consta da lista.', true);
  $('contactForm').reset(); render(); notify('Contato adicionado apenas nesta sessão.');
});
$('template').addEventListener('change', () => { $('message').value = templates[$('template').value]; updatePreview(); });
$('message').addEventListener('input', updatePreview);
$('recipient').addEventListener('change', updatePreview);
$('clearAll').addEventListener('click', () => {
  if (!confirm('Apagar todos os contatos temporários e o texto desta sessão?')) return;
  contacts = []; $('contactForm').reset(); $('message').value = ''; $('template').value = 'custom';
  $('csvFile').value=''; render(); notify('Sessão limpa. Nenhum histórico foi salvo.');
});
$('openWhatsApp').addEventListener('click', () => {
  const c = contacts.find(c => c.id === $('recipient').value);
  const message = $('message').value.trim();
  if (!c?.authorized || !message) return;
  // Apenas ABRE o link oficial. NÃO dispara automaticamente, não controla navegador, não lê conversas.
  const text = message.replaceAll('{nome}', c.name);
  const url = `https://wa.me/${encodeURIComponent(c.phone)}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
});
// CSV simples com campos entre aspas, separados por vírgula ou ponto e vírgula.
function parseCSV(input) {
  const result = []; let row = [], field = '', quote = false;
  const sep = input.split(/\r?\n/,1)[0].includes(';') ? ';' : ',';
  for (let i=0;i<input.length;i++) {
    const ch=input[i];
    if (quote) { if(ch==='"' && input[i+1]==='"'){field+='"';i++;} else if(ch==='"'){quote=false;} else {field+=ch;} }
    else if(ch==='"'){quote=true;}
    else if(ch===sep){row.push(field);field='';}
    else if(ch==='\n'){row.push(field.replace(/\r$/,'')); result.push(row);row=[];field='';}
    else{field+=ch;}
  }
  if(field || row.length){row.push(field);result.push(row);}
  return result;
}
$('csvFile').addEventListener('change', async (event) => {
  const file = event.target.files?.[0]; if (!file) return;
  if (file.size > 250_000) {notify('Arquivo grande demais. Limite: 250 KB.',true);event.target.value='';return;}
  try {
    const rows=parseCSV((await file.text()).replace(/^\uFEFF/,''));
    const header=(rows.shift()||[]).map(h=>h.trim().toLowerCase());
    const n=header.indexOf('nome'), p=header.indexOf('telefone'), a=header.indexOf('autorizado');
    if(n<0||p<0||a<0) throw Error('O CSV precisa ter as colunas nome,telefone,autorizado.');
    let added=0, ignored=0;
    for(const row of rows.slice(0,500)) {
      if(!row.some(v=>v.trim()))continue;
      const authorized=/^(sim|s|true|1)$/i.test((row[a]||'').trim());
      if(addContact(row[n]||'',row[p]||'',authorized)) added++; else ignored++;
    }
    render(); notify(`${added} contato(s) temporário(s) importado(s); ${ignored} ignorado(s) por falta de autorização, duplicidade ou dados inválidos.`);
  } catch (error) { notify(error.message || 'Não foi possível ler o CSV.',true); }
  event.target.value='';
});
render();
