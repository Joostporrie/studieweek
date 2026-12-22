'use strict';
const $ = id => document.getElementById(id);
const storageKey = 'studieweek-v1';
let tasks = [];
try {
  tasks = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (!Array.isArray(tasks)) throw Error('Ongeldige planning');
} catch {
  tasks = [];
  $('warning').hidden = false;
}

// Lokale kalenderdagen blijven gelijk rond zomertijd en middernacht.
function shift(date, days) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}
const key = date => date.toLocaleDateString('sv-SE');
const fmt = (date, options) => date.toLocaleDateString('nl-NL', options);
const capitalize = s => s[0].toUpperCase() + s.slice(1);
const minutes = list => list.reduce((sum, task) => sum + task.minutes, 0);
let selected = new Date();

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
  } catch {
    $('warning').hidden = false;
  }
  render();
}

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function taskRow(task) {
  const row = element('div', '');
  row.className = 'task';
  const check = document.createElement('input');
  check.type = 'checkbox';
  check.checked = task.done;
  check.setAttribute('aria-label', task.task + ' afgerond');
  check.onchange = () => {
    task.done = check.checked;
    save();
    $('tasks').children[visibleTasks().indexOf(task)].firstChild.focus();
  };
  const info = element('div', '');
  const detail = element('p', '');
  detail.className = 'detail';
  detail.append(element('span', task.subject), '  ·  ' + task.minutes + ' min');
  info.append(element('strong', task.task), detail);
  const edit = element('button', 'Wijzig');
  edit.onclick = () => openEditor(task);
  row.append(check, info, edit);
  return row;
}

const visibleTasks = () => tasks.filter(t => t.date === key(selected));
function render() {
  const monday = shift(selected, -((selected.getDay() + 6) % 7));
  const days = Array.from({length:7}, (_, i) => shift(monday, i));
  const weekly = tasks.filter(t => t.date >= key(monday) && t.date <= key(days[6]));
  const pending = weekly.filter(t => !t.done);
  $('month').textContent = capitalize(fmt(selected, {month:'long',year:'numeric'}));
  $('week').replaceChildren();
  for (const date of days) {
    const count = weekly.filter(t => t.date === key(date)).length;
    const button = element('button', fmt(date, {weekday:'short'}));
    button.append(element('strong',date.getDate()),element('small',count ? '• ' + count : ''));
    button.setAttribute('aria-label', fmt(date,{dateStyle:'full'}) + ', taken ' + count);
    button.setAttribute('aria-pressed', key(date) === key(selected));
    if (key(date) === key(new Date())) button.setAttribute('aria-current','date');
    button.onclick = () => {
      selected = date;
      render();
      document.querySelector('#week [aria-pressed=true]').focus();
    };
    $('week').append(button);
  }
  const daily = visibleTasks();
  $('day').textContent = capitalize(fmt(selected,{weekday:'long',day:'numeric',month:'long'}));
  $('duration').textContent = minutes(daily) + ' min';
  $('tasks').replaceChildren(...daily.map(taskRow));
  if (!daily.length) {
    const empty = element('div','');
    empty.className = 'empty';
    empty.append(element('b','Nog geen taken'), 'Plan je eerste leermoment voor deze dag.');
    $('tasks').append(empty);
  }
  const done = weekly.length - pending.length;
  $('score').textContent = done + ' van ' + weekly.length + ' afgerond';
  $('bar').value = done / (weekly.length || 1);
  $('remaining').textContent = minutes(pending) + ' minuten te gaan';
}

$('prev').onclick = () => { selected = shift(selected,-7); render(); };
$('next').onclick = () => { selected = shift(selected,7); render(); };
$('today').onclick = () => { selected = new Date(); render(); };
const fields = $('form').elements;
let editing;
function openEditor(task) {
  editing = task;
  $('heading').textContent = task ? 'Taak wijzigen' : 'Nieuwe taak';
  $('remove').hidden = !task;
  const values = task || {task:'',subject:'',minutes:30,date:key(selected)};
  for (const name of ['task','subject','minutes','date']) fields[name].value = values[name];
  $('editor').showModal();
}
$('add').onclick = $('more').onclick = () => openEditor();
$('close').onclick = () => $('editor').close();
$('remove').onclick = () => {
  if (!confirm('Deze taak verwijderen?')) return;
  tasks = tasks.filter(t => t !== editing);
  $('editor').close();
  save();
};
$('form').onsubmit = event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.target));
  for (const name of ['task','subject']) {
    data[name] = data[name].trim();
    if (!data[name]) {
      fields[name].value = '';
      fields[name].reportValidity();
      return;
    }
  }
  data.minutes = Number(data.minutes);
  if (editing) Object.assign(editing, data);
  else tasks.push({...data, done:false});
  selected = new Date(data.date + 'T12:00:00');
  $('editor').close();
  save();
};
render();

// Bereken de tijd vanaf de eindtijd, ook als het tabblad op de achtergrond staat.
let duration = 25, remaining = duration * 60000, deadline = null;
const modes = document.querySelectorAll('[data-min]');
function tick() {
  if (deadline !== null) {
    remaining = Math.max(0, deadline - Date.now());
    if (!remaining) {
      deadline = null;
      $('notice').textContent = duration === 25 ? 'Goed bezig! Tijd voor pauze.' : 'Pauze voorbij!';
    }
  }
  const seconds = Math.ceil(remaining / 1000);
  $('clock').textContent = [Math.floor(seconds/60),seconds%60].map(n => String(n).padStart(2,'0')).join(':');
  $('start').textContent = deadline !== null ? 'Pauzeren' : remaining && remaining < duration*60000 ? 'Hervatten' : 'Start';
}
function resetTimer() {
  deadline = null;
  remaining = duration * 60000;
  $('notice').textContent = '';
  for (const button of modes) button.setAttribute('aria-pressed',Number(button.dataset.min) === duration);
  tick();
}
for (const button of modes) button.onclick = () => {
  duration = Number(button.dataset.min);
  resetTimer();
};
$('reset').onclick = resetTimer;
$('start').onclick = () => {
  if (deadline !== null) {
    tick();
    deadline = null;
  } else {
    if (!remaining) resetTimer();
    deadline = Date.now() + remaining;
  }
  tick();
};
resetTimer();
setInterval(() => { if (deadline !== null) tick(); }, 250);
