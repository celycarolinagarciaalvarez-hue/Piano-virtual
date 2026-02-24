// Array vacío donde se guardarán todas las notas del piano
const notas = [];

// Nombres de las notas de una octava (Do, Do#, Re, Re#, ... Si)
const nombres = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];

// Genera las notas de las octavas 3 y 4 y las agrega al array 'notas'
for(let oct=3; oct<=4; oct++){
    nombres.forEach(n=>{
        notas.push(n+oct); // Combina nombre + octava, ejemplo: "C3"
    });
}

// Teclas del teclado físico que tocarán cada nota
const teclado = [
"z","s","x","d","c","v","g","b","h","n","j","m",
"q","2","w","3","e","r","5","t","6","y","7","u"
];

// Variable que indica si el pedal de sustain está activado
let sustain = false;

// Contenedor HTML donde se mostrará el piano
const piano = document.getElementById("piano");

// Array para guardar las notas tocadas y sus tiempos
let grabacion=[];

// Momento inicial para calcular el tiempo de cada nota
let inicio=Date.now();

// Crea visualmente las teclas del piano en el HTML
notas.forEach((nota,i)=>{
    let tecla=document.createElement("div"); // Crea un div por cada tecla
    tecla.className="key"; // Clase CSS común a todas las teclas
    if(nota.includes("#")) tecla.classList.add("black"); // Teclas negras para sostenidos

    tecla.dataset.note=nota; // Guarda la nota en la tecla para usarla al tocar
    tecla.textContent = teclado[i] || ""; // Muestra la letra del teclado físico en la tecla
    piano.appendChild(tecla); // Agrega la tecla al contenedor del piano
});

// Contexto de audio para generar sonidos en el navegador
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

// Función que devuelve la frecuencia (Hz) de una nota
function frecuencia(nota){
    const A4 = 440; // Referencia estándar (La4)
    const nombres = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];

    let nombre = nota.slice(0,-1); // Extrae el nombre de la nota sin la octava
    let octava = parseInt(nota.slice(-1)); // Extrae la octava

    let n = nombres.indexOf(nombre); // Índice de la nota en la octava
    let semitonos = n + (octava-4)*12 - 9; // Cuántos semitonos hay desde A4

    return A4 * Math.pow(2,semitonos/12); // Calcula la frecuencia usando fórmula musical
}

// Función que reproduce el sonido de una nota
function sonar(nota){
    const osc = audioCtx.createOscillator(); // Oscilador para generar la onda sonora
    const gain = audioCtx.createGain(); // Controla el volumen

    osc.type="triangle"; // Tipo de onda: triángulo
    osc.frequency.value = frecuencia(nota); // Pone la frecuencia correcta

    osc.connect(gain); // Conecta el oscilador al volumen
    gain.connect(audioCtx.destination); // Conecta al altavoz

    osc.start(); // Inicia el sonido

    let intensidad = Math.random()*0.5 + 0.2; // Volumen aleatorio para sonar natural

    // Configura el volumen inicial y lo baja un poco rápidamente para efecto natural
    gain.gain.setValueAtTime(intensidad, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(intensidad*0.4, audioCtx.currentTime + 0.12);

    if(!sustain){ // Si no se está usando pedal sustain
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1); // Apaga rápido
        osc.stop(audioCtx.currentTime + 1); // Detiene el oscilador
    }else{ // Si el pedal está activo
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 3); // Suena más tiempo
        osc.stop(audioCtx.currentTime + 3); // Detiene después de más tiempo
    }
}

// Variable que indica si actualmente se está reproduciendo una grabación
let reproduciendo=false;

// Función para reproducir la grabación
function reproducir(){
    if(reproduciendo) return; // Evita reproducir varias veces a la vez
    reproduciendo=true;

    // Recorre cada nota grabada y la reproduce en el momento correcto
    grabacion.forEach(nota=>{
        setTimeout(()=>{
            sonar(nota.nota); // Suena la nota

            // Resalta la tecla correspondiente en el piano
            let tecla=document.querySelector(`[data-note="${nota.nota}"]`);
            if(tecla){
                tecla.classList.add("active");
                setTimeout(()=>tecla.classList.remove("active"),150); // Quita el resaltado rápido
            }

        }, nota.tiempo); // Se ejecuta según el tiempo que se grabó
    });

    // Al terminar, permite reproducir otra vez
    setTimeout(()=>reproduciendo=false,
        grabacion[grabacion.length-1]?.tiempo+500 || 500
    );
}

// Añade evento a cada tecla para que suene al hacer click
document.querySelectorAll(".key").forEach(tecla=>{
    tecla.addEventListener("click",()=>{
        let nota=tecla.dataset.note;
        sonar(nota); // Suena la nota

        // Guarda la nota y el tiempo en la grabación
        grabacion.push({
            nota:nota,
            tiempo:Date.now()-inicio
        });
    });
});

// Detecta cuando se presiona una tecla del teclado físico
document.addEventListener("keydown",e=>{
    if(e.repeat) return; // Evita repetir si se mantiene presionada

    let index = teclado.indexOf(e.key); // Busca la tecla en el array
    if(index>-1){
        let tecla = document.querySelectorAll(".key")[index];
        tecla.classList.add("active"); // Resalta visualmente
        tecla.click(); // Reutiliza el evento click para sonar la nota
    }
});

// Detecta cuando se suelta la tecla del teclado físico
document.addEventListener("keyup",e=>{
    let index = teclado.indexOf(e.key);
    if(index>-1){
        document.querySelectorAll(".key")[index]
        .classList.remove("active"); // Quita resaltado
    }
});

// Activar pedal sustain con barra espaciadora
document.addEventListener("keydown", e=>{
    if(e.code === "Space") sustain = true;
});

// Desactivar pedal sustain al soltar barra espaciadora
document.addEventListener("keyup", e=>{
    if(e.code === "Space") sustain = false;
});

// Función para guardar la grabación en el servidor
function guardar(){
    localStorage.setItem("melodia", JSON.stringify(grabacion));
    alert("Melodía guardada correctamente 🎵");
}

// Ajuste visual de las teclas negras al cargar la página
window.onload = () => {
    const teclas = document.querySelectorAll(".key");

    teclas.forEach((tecla,i)=>{
        if(tecla.classList.contains("black")){ // Si es tecla negra
            let blancaAnterior = teclas[i-1]; // Busca la tecla blanca anterior
            if(blancaAnterior){
                // Posiciona la negra sobre la blanca correcta
                tecla.style.left =
                    blancaAnterior.offsetLeft +
                    blancaAnterior.offsetWidth - 28 + "px";
            }
        }
    });
};
