/* =========================================================
   FORJA — lógica de la app
   Todo se guarda en localStorage por ahora. Cuando conectes
   el backend en Java + MySQL, solo se cambian las funciones
   cargarDatos() / guardarDatos() por fetch() a tu API.
   ========================================================= */

const STORAGE_KEY = "forja_data_v2";

/* ===== TU RUTINA FIJA (la que te pasó tu primo) ===== */
const RUTINAS = [
  {
    nombre: "Hombro, Pecho y Tríceps",
    grupos: [
      { grupo: "Hombro", series: 4, ejercicios: [
        { nombre: "Press militar con mancuernas", reps: "12" },
        { nombre: "Elevaciones laterales con mancuerna", reps: "12" },
        { nombre: "Elevaciones frontales con mancuerna", reps: "12" },
        { nombre: "Pájaros sentado con mancuerna", reps: "12" },
      ]},
      { grupo: "Trapecio", series: 5, ejercicios: [
        { nombre: "Remo al mentón con barra Z", reps: "12" },
        { nombre: "Elevación con disco", reps: "15" },
      ]},
      { grupo: "Pecho", series: 4, ejercicios: [
        { nombre: "Press banco plano con mancuerna", reps: "12" },
        { nombre: "Máquina Peck Deck", reps: "15" },
        { nombre: "Press de pecho en máquina sentado", reps: "12" },
        { nombre: "Press declinado con mancuerna", reps: "12" },
        { nombre: "Lagartijas", reps: "15" },
      ]},
      { grupo: "Tríceps", series: 4, ejercicios: [
        { nombre: "Copa a dos manos con mancuerna", reps: "12" },
        { nombre: "Extensión de tríceps con barra en polea alta", reps: "15" },
        { nombre: "Fondo en máquina", reps: "12" },
        { nombre: "Extensión de tríceps con cuerda", reps: "15" },
        { nombre: "Extensión de tríceps a una mano con maneral", reps: "15" },
      ]},
    ]
  },
  {
    nombre: "Bíceps, Espalda y Antebrazo",
    grupos: [
      { grupo: "Bíceps", series: 4, ejercicios: [
        { nombre: "Curl de bíceps alternado", reps: "12" },
        { nombre: "Curl martillo alternado", reps: "12" },
        { nombre: "Concentrado", reps: "15" },
        { nombre: "Curl con cuerda en polea baja", reps: "15" },
      ]},
      { grupo: "Espalda", series: 4, ejercicios: [
        { nombre: "Jalón al pecho en máquina articulada", reps: "12" },
        { nombre: "Remo sentado (agarre cerrado)", reps: "15" },
        { nombre: "Remo con mancuerna a una mano", reps: "12" },
        { nombre: "Remo al pecho en polea alta (agarre abierto)", reps: "12" },
        { nombre: "Pull Over con cuerda", reps: "15" },
      ]},
      { grupo: "Antebrazo", series: 5, ejercicios: [
        { nombre: "Curl de muñeca agarre supino", reps: "20" },
        { nombre: "Curl de muñeca agarre prono", reps: "20" },
        { nombre: "Curl de muñeca agarre neutral", reps: "20" },
      ]},
    ]
  },
  {
    nombre: "Pierna completa",
    grupos: [
      { grupo: "Cuádriceps", series: 4, ejercicios: [
        { nombre: "Sentadilla libre", reps: "20" },
        { nombre: "Prensa", reps: "15" },
        { nombre: "Máquina de extensión", reps: "15" },
        { nombre: "Desplantes estáticos", reps: "12" },
        { nombre: "Sentadilla con retención a la pared", reps: "1 min" },
      ]},
      { grupo: "Femoral", series: 4, ejercicios: [
        { nombre: "Curl femoral acostado", reps: "15" },
        { nombre: "Curl en máquina a un pie", reps: "12 por pierna" },
        { nombre: "Peso muerto con mancuernas", reps: "15" },
      ]},
      { grupo: "Glúteo", series: 4, ejercicios: [
        { nombre: "Patada en máquina", reps: "15" },
        { nombre: "Levantamiento de pelvis con mancuerna", reps: "15" },
        { nombre: "Aductores", reps: "15" },
        { nombre: "Abductores", reps: "15" },
      ]},
      { grupo: "Pantorrilla", series: 5, ejercicios: [
        { nombre: "Máquina costurera", reps: "25" },
        { nombre: "Elevación a un pie", reps: "12 por pierna" },
        { nombre: "Elevaciones con las dos piernas", reps: "15" },
      ]},
    ]
  },
];

/* ===== ESTADO ===== */
function estadoInicial(){
  return {
    diaActualIndex: 0,
    sesionEnCurso: { ejercicios: {} }, // { "Nombre ejercicio": { grupo, sets:[{peso,reps}] } }
    historial: [],  // { id, fecha, diaIndex, diaNombre, ejercicios: {...} }
    medidas: []     // { id, fecha, peso, cintura, biceps, pierna, pecho, gluteo, foto }
  };
}

function cargarDatos(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(raw) return JSON.parse(raw);
  return estadoInicial();
}
function guardarDatos(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(STATE)); }

let STATE = cargarDatos();
let ejercicioActivo = null; // {nombre, grupo, objetivoSeries}

/* ===== FECHA ===== */
function hoyISO(){ return new Date().toISOString().slice(0,10); }
function formatearFecha(iso){
  return new Date(iso + "T00:00:00").toLocaleDateString("es-MX", { day:"numeric", month:"short", year:"numeric" });
}
document.getElementById("topbarDate").textContent =
  new Date().toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });

/* ===== NAVEGACIÓN ===== */
const navBtns = document.querySelectorAll(".nav-btn");
navBtns.forEach(btn=>{
  btn.addEventListener("click", ()=>{
    navBtns.forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll(".view").forEach(v=>v.classList.add("hidden"));
    document.getElementById("view-" + btn.dataset.view).classList.remove("hidden");
    if(btn.dataset.view === "historial") renderHistorial();
    if(btn.dataset.view === "progreso") renderProgreso();
    if(btn.dataset.view === "medidas") renderMedidas();
  });
});

function abrirModal(id){ document.getElementById(id).classList.remove("hidden"); }
function cerrarModal(id){ document.getElementById(id).classList.add("hidden"); }
document.querySelectorAll("[data-close]").forEach(btn=>{
  btn.addEventListener("click", ()=> cerrarModal(btn.dataset.close));
});

/* ===================================================
   VISTA HOY
   =================================================== */
function totalEjerciciosDia(dia){
  return dia.grupos.reduce((a,g)=>a + g.ejercicios.length, 0);
}

function renderHoy(){
  const dia = RUTINAS[STATE.diaActualIndex];
  document.getElementById("diaNombre").textContent = dia.nombre;

  const total = totalEjerciciosDia(dia);
  const hechos = Object.keys(STATE.sesionEnCurso.ejercicios).length;
  document.getElementById("ejHechos").textContent = hechos;
  document.getElementById("ejTotales").textContent = total;

  renderBarbell(hechos, total);

  const cont = document.getElementById("gruposHoy");
  cont.innerHTML = "";

  dia.grupos.forEach(grupo=>{
    const bloque = document.createElement("div");
    bloque.className = "grupo-block";
    bloque.innerHTML = `<p class="grupo-title">${grupo.grupo} · ${grupo.series} series</p>`;

    const lista = document.createElement("div");
    lista.className = "ejercicio-lista";

    grupo.ejercicios.forEach(ej=>{
      const registro = STATE.sesionEnCurso.ejercicios[ej.nombre];
      const card = document.createElement("div");
      card.className = "ejercicio-card" + (registro ? " hecho" : "");

      let meta;
      if(registro){
        const resumen = registro.sets.map(s=> `${s.peso}x${s.reps}`).join(" · ");
        meta = `<b>${registro.sets.length}</b> series registradas · ${resumen}`;
      } else {
        meta = `Objetivo: <b>${grupo.series}</b> series de <b>${ej.reps}</b> reps`;
      }

      const pr = registro ? esPR(ej.nombre, registro) : false;

      card.innerHTML = `
        <div>
          <p class="ejercicio-card-name">${ej.nombre}${pr ? '<span class="tag-pr">PR</span>' : ''}</p>
          <p class="ejercicio-card-meta">${meta}</p>
        </div>
        <span class="check-icon">✓</span>
      `;
      card.addEventListener("click", ()=> abrirModalSets(ej, grupo));
      lista.appendChild(card);
    });

    bloque.appendChild(lista);
    cont.appendChild(bloque);
  });
}

function renderBarbell(hechos, total){
  const left = document.getElementById("platesLeft");
  const right = document.getElementById("platesRight");
  left.innerHTML = ""; right.innerHTML = "";

  const maxDiscos = Math.min(total, 8) || 1;
  const activos = total ? Math.round((hechos/total) * maxDiscos) : 0;

  for(let i=0;i<maxDiscos;i++){
    const on = i < activos;
    const isLast = on && i === activos - 1;
    const d1 = document.createElement("div");
    d1.className = "plate" + (on ? (isLast ? " gold" : "") : " dim");
    left.appendChild(d1);
    const d2 = document.createElement("div");
    d2.className = "plate" + (on ? (isLast ? " gold" : "") : " dim");
    right.appendChild(d2);
  }
}

/* ===== MODAL: registrar sets de un ejercicio ===== */
function abrirModalSets(ejercicio, grupo){
  ejercicioActivo = { nombre: ejercicio.nombre, grupo: grupo.grupo };
  document.getElementById("modalSetsNombre").textContent = ejercicio.nombre;
  document.getElementById("modalSetsGrupo").textContent = `${grupo.grupo} · objetivo ${ejercicio.reps} reps`;

  const filas = document.getElementById("filasSets");
  filas.innerHTML = "";

  const existente = STATE.sesionEnCurso.ejercicios[ejercicio.nombre];
  const cantidadFilas = existente ? existente.sets.length : grupo.series;

  for(let i=0;i<cantidadFilas;i++){
    const valores = existente ? existente.sets[i] : null;
    agregarFilaSet(i+1, valores);
  }

  abrirModal("modalSets");
}

function agregarFilaSet(numero, valores){
  const filas = document.getElementById("filasSets");
  const fila = document.createElement("div");
  fila.className = "fila-set";
  fila.innerHTML = `
    <span class="set-n">${numero}</span>
    <input class="input peso-input" type="number" step="0.5" placeholder="peso (lb)" value="${valores ? valores.peso : ''}">
    <input class="input reps-input" type="number" placeholder="reps" value="${valores ? valores.reps : ''}">
  `;
  filas.appendChild(fila);
}

document.getElementById("btnAgregarSerie").addEventListener("click", ()=>{
  const n = document.querySelectorAll("#filasSets .fila-set").length + 1;
  agregarFilaSet(n, null);
});

document.getElementById("btnGuardarSets").addEventListener("click", ()=>{
  const filas = document.querySelectorAll("#filasSets .fila-set");
  const sets = [];
  filas.forEach(f=>{
    const peso = parseFloat(f.querySelector(".peso-input").value);
    const reps = parseFloat(f.querySelector(".reps-input").value);
    if(!isNaN(peso) && !isNaN(reps)){
      sets.push({ peso, reps });
    }
  });
  if(!sets.length){ alert("Registra al menos una serie con peso y reps"); return; }

  STATE.sesionEnCurso.ejercicios[ejercicioActivo.nombre] = { grupo: ejercicioActivo.grupo, sets };
  guardarDatos();
  cerrarModal("modalSets");
  renderHoy();
});

function esPR(nombreEjercicio, registroActual){
  const maxActual = Math.max(...registroActual.sets.map(s=>s.peso));
  let maxPrevio = 0;
  STATE.historial.forEach(sesion=>{
    const ej = sesion.ejercicios[nombreEjercicio];
    if(ej) maxPrevio = Math.max(maxPrevio, ...ej.sets.map(s=>s.peso));
  });
  return maxActual > maxPrevio && maxPrevio > 0;
}

/* ===== FINALIZAR / SALTAR DÍA ===== */
document.getElementById("btnFinalizarDia").addEventListener("click", ()=>{
  const hechos = Object.keys(STATE.sesionEnCurso.ejercicios).length;
  if(!hechos){ alert("Registra al menos un ejercicio antes de finalizar el día."); return; }

  const dia = RUTINAS[STATE.diaActualIndex];
  STATE.historial.unshift({
    id: Date.now(),
    fecha: hoyISO(),
    diaIndex: STATE.diaActualIndex,
    diaNombre: dia.nombre,
    ejercicios: STATE.sesionEnCurso.ejercicios
  });

  avanzarDia();
});

document.getElementById("btnSaltarDia").addEventListener("click", ()=>{
  if(!confirm("¿Saltar este día sin guardar registro? Pasarás directo al siguiente día de tu rutina.")) return;
  avanzarDia();
});

function avanzarDia(){
  STATE.diaActualIndex = (STATE.diaActualIndex + 1) % RUTINAS.length;
  STATE.sesionEnCurso = { ejercicios: {} };
  guardarDatos();
  renderHoy();
}

/* ===================================================
   VISTA HISTORIAL
   =================================================== */
function renderHistorial(){
  const lista = document.getElementById("listaHistorial");
  lista.innerHTML = "";
  document.getElementById("emptyHistorialHint").style.display = STATE.historial.length ? "none" : "block";

  // ---- análisis rápido ----
  const hace7 = new Date(); hace7.setDate(hace7.getDate()-7);
  const sesionesSemana = STATE.historial.filter(s=> new Date(s.fecha) >= hace7).length;
  document.getElementById("statSesionesSemana").textContent = sesionesSemana;

  const conteoGrupo = {};
  let volumenMes = 0;
  const mesActual = hoyISO().slice(0,7);
  STATE.historial.forEach(s=>{
    Object.values(s.ejercicios).forEach(ej=>{
      conteoGrupo[ej.grupo] = (conteoGrupo[ej.grupo]||0) + 1;
      if(s.fecha.slice(0,7) === mesActual){
        ej.sets.forEach(set=> volumenMes += set.peso * set.reps);
      }
    });
  });
  const grupoTop = Object.entries(conteoGrupo).sort((a,b)=>b[1]-a[1])[0];
  document.getElementById("statGrupoTop").textContent = grupoTop ? grupoTop[0] : "—";
  document.getElementById("statVolumenMes").textContent = volumenMes ? Math.round(volumenMes).toLocaleString() + " lb" : "—";

  // ---- lista de sesiones ----
  STATE.historial.forEach(sesion=>{
    const card = document.createElement("div");
    card.className = "historial-card";
    const numEj = Object.keys(sesion.ejercicios).length;
    card.innerHTML = `
      <div class="historial-card-head">
        <div>
          <p class="historial-card-title">${sesion.diaNombre}</p>
          <p class="historial-card-date">${formatearFecha(sesion.fecha)} · ${numEj} ejercicios</p>
        </div>
        <span class="check-icon" style="color:var(--chalk-dim); border-color:var(--line);">▾</span>
      </div>
      <div class="historial-detalle"></div>
    `;
    const detalle = card.querySelector(".historial-detalle");
    Object.entries(sesion.ejercicios).forEach(([nombre, ej])=>{
      const resumen = ej.sets.map(s=>`${s.peso}x${s.reps}`).join(" · ");
      const div = document.createElement("div");
      div.className = "historial-ej";
      div.innerHTML = `<b>${nombre}</b><span>${resumen}</span>`;
      detalle.appendChild(div);
    });
    card.querySelector(".historial-card-head").addEventListener("click", ()=>{
      detalle.classList.toggle("show");
    });
    lista.appendChild(card);
  });
}

/* ===================================================
   VISTA PROGRESO
   =================================================== */
function nombresEjerciciosHistorial(){
  const set = new Set();
  STATE.historial.forEach(s=> Object.keys(s.ejercicios).forEach(n=> set.add(n)));
  return [...set];
}

function renderProgreso(){
  const select = document.getElementById("selectEjercicioProgreso");
  const nombres = nombresEjerciciosHistorial();
  const valorPrevio = select.value;
  select.innerHTML = nombres.map(n=>`<option value="${n}">${n}</option>`).join("");
  if(nombres.includes(valorPrevio)) select.value = valorPrevio;

  if(!nombres.length){
    document.getElementById("emptyProgresoHint").style.display = "block";
    document.getElementById("chartProgreso").innerHTML = "";
    document.getElementById("statMaxPeso").textContent = "—";
    document.getElementById("statUltimo").textContent = "—";
    return;
  }
  document.getElementById("emptyProgresoHint").style.display = "none";
  dibujarProgreso(select.value);
}

document.getElementById("selectEjercicioProgreso").addEventListener("change", (e)=> dibujarProgreso(e.target.value));

function dibujarProgreso(nombre){
  const puntos = STATE.historial
    .filter(s=> s.ejercicios[nombre])
    .map(s=> ({ fecha: s.fecha, peso: Math.max(...s.ejercicios[nombre].sets.map(x=>x.peso)) }))
    .sort((a,b)=> a.fecha.localeCompare(b.fecha));

  const svg = document.getElementById("chartProgreso");
  svg.innerHTML = "";
  if(!puntos.length) return;

  const max = Math.max(...puntos.map(p=>p.peso), 1);
  const min = Math.min(...puntos.map(p=>p.peso), 0);
  const rango = (max - min) || 1;
  const w = 320, h = 160, padX = 14, padY = 16;
  const step = puntos.length > 1 ? (w - padX*2) / (puntos.length - 1) : 0;

  const coords = puntos.map((p,i)=>{
    const x = padX + step*i;
    const y = h - padY - ((p.peso - min)/rango) * (h - padY*2);
    return [x,y];
  });

  const path = coords.map((c,i)=> (i===0?"M":"L") + c[0].toFixed(1) + "," + c[1].toFixed(1)).join(" ");
  const ns = "http://www.w3.org/2000/svg";

  const line = document.createElementNS(ns,"path");
  line.setAttribute("d", path);
  line.setAttribute("fill","none");
  line.setAttribute("stroke","#3d8bfd");
  line.setAttribute("stroke-width","2.5");
  line.setAttribute("stroke-linecap","round");
  line.setAttribute("stroke-linejoin","round");
  svg.appendChild(line);

  coords.forEach(([x,y])=>{
    const c = document.createElementNS(ns,"circle");
    c.setAttribute("cx",x); c.setAttribute("cy",y); c.setAttribute("r","3.5");
    c.setAttribute("fill","#0a0e16");
    c.setAttribute("stroke","#d4af37");
    c.setAttribute("stroke-width","2");
    svg.appendChild(c);
  });

  document.getElementById("statMaxPeso").textContent = max + " lb";
  document.getElementById("statUltimo").textContent = puntos[puntos.length-1].peso + " lb";
}

/* ===================================================
   VISTA MEDIDAS
   =================================================== */
document.getElementById("btnAddMedida").addEventListener("click", ()=>{
  document.getElementById("previewFotoMedida").classList.add("hidden");
  document.getElementById("previewFotoMedida").src = "";
  ["inputPesoCorporal","inputCintura","inputBiceps","inputPierna","inputPecho","inputGluteo"].forEach(id=>{
    document.getElementById(id).value = "";
  });
  document.getElementById("inputFotoMedida").value = "";
  abrirModal("modalMedida");
});

let fotoBase64Actual = null;

document.getElementById("inputFotoMedida").addEventListener("change", (e)=>{
  const file = e.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = (ev)=>{
    const img = new Image();
    img.onload = ()=>{
      const canvas = document.createElement("canvas");
      const maxW = 500;
      const escala = Math.min(1, maxW / img.width);
      canvas.width = img.width * escala;
      canvas.height = img.height * escala;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      fotoBase64Actual = canvas.toDataURL("image/jpeg", 0.75);
      const preview = document.getElementById("previewFotoMedida");
      preview.src = fotoBase64Actual;
      preview.classList.remove("hidden");
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
});

document.getElementById("btnGuardarMedida").addEventListener("click", ()=>{
  const peso = document.getElementById("inputPesoCorporal").value;
  const cintura = document.getElementById("inputCintura").value;
  const biceps = document.getElementById("inputBiceps").value;
  const pierna = document.getElementById("inputPierna").value;
  const pecho = document.getElementById("inputPecho").value;
  const gluteo = document.getElementById("inputGluteo").value;

  if(!peso && !cintura && !biceps && !pierna && !pecho && !gluteo && !fotoBase64Actual){
    alert("Agrega al menos un dato o una foto");
    return;
  }

  STATE.medidas.unshift({
    id: Date.now(),
    fecha: hoyISO(),
    peso, cintura, biceps, pierna, pecho, gluteo,
    foto: fotoBase64Actual
  });
  guardarDatos();
  fotoBase64Actual = null;
  cerrarModal("modalMedida");
  renderMedidas();
});

function renderMedidas(){
  const lista = document.getElementById("listaMedidas");
  lista.innerHTML = "";
  document.getElementById("emptyMedidasHint").style.display = STATE.medidas.length ? "none" : "block";

  STATE.medidas.forEach(m=>{
    const card = document.createElement("div");
    card.className = "medida-card";
    card.innerHTML = `
      ${m.foto ? `<img class="medida-foto" src="${m.foto}">` : `<div class="medida-foto"></div>`}
      <div class="medida-info">
        <p class="medida-fecha">${formatearFecha(m.fecha)}</p>
        <div class="medida-grid">
          ${m.peso ? `<div><span>Peso</span><b>${m.peso} lb</b></div>` : ""}
          ${m.cintura ? `<div><span>Cintura</span><b>${m.cintura} in</b></div>` : ""}
          ${m.biceps ? `<div><span>Bíceps</span><b>${m.biceps} in</b></div>` : ""}
          ${m.pierna ? `<div><span>Pierna</span><b>${m.pierna} in</b></div>` : ""}
          ${m.pecho ? `<div><span>Pecho</span><b>${m.pecho} in</b></div>` : ""}
          ${m.gluteo ? `<div><span>Glúteo</span><b>${m.gluteo} in</b></div>` : ""}
        </div>
      </div>
    `;
    lista.appendChild(card);
  });
}

/* ===== INICIO ===== */
renderHoy();
