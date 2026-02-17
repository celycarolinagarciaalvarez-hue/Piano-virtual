const notas = [];
const nombres = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];

for(let oct=3; oct<=4; oct++){
    nombres.forEach(n=>{
        notas.push(n+oct);
    });
}

const teclado = [
"z","s","x","d","c","v","g","b","h","n","j","m",
"q","2","w","3","e","r","5","t","6","y","7","u"
];

let sustain = false;

const piano = document.getElementById("piano");
let grabacion=[];
let inicio=Date.now();

notas.forEach((nota,i)=>{
    let tecla=document.createElement("div");
    tecla.className="key";
    if(nota.includes("#")) tecla.classList.add("black");

    tecla.dataset.note=nota;
    tecla.textContent = teclado[i] || "";
    piano.appendChild(tecla);
});

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function frecuencia(nota){
    const A4 = 440;
    const nombres = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];

    let nombre = nota.slice(0,-1);
    let octava = parseInt(nota.slice(-1));

    let n = nombres.indexOf(nombre);
    let semitonos = n + (octava-4)*12 - 9;

    return A4 * Math.pow(2,semitonos/12);
}

function sonar(nota){
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type="triangle";
    osc.frequency.value = frecuencia(nota);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();

    let intensidad = Math.random()*0.5 + 0.2;

    gain.gain.setValueAtTime(intensidad, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(intensidad*0.4, audioCtx.currentTime + 0.12);

    if(!sustain){
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1);
        osc.stop(audioCtx.currentTime + 1);
    }else{
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 3);
        osc.stop(audioCtx.currentTime + 3);
    }
}

let reproduciendo=false;

function reproducir(){
    if(reproduciendo) return;
    reproduciendo=true;

    grabacion.forEach(nota=>{
        setTimeout(()=>{
            sonar(nota.nota);

            let tecla=document.querySelector(`[data-note="${nota.nota}"]`);
            if(tecla){
                tecla.classList.add("active");
                setTimeout(()=>tecla.classList.remove("active"),150);
            }

        }, nota.tiempo);
    });

    setTimeout(()=>reproduciendo=false,
        grabacion[grabacion.length-1]?.tiempo+500 || 500
    );
}

document.querySelectorAll(".key").forEach(tecla=>{
    tecla.addEventListener("click",()=>{
        let nota=tecla.dataset.note;
        sonar(nota);

        grabacion.push({
            nota:nota,
            tiempo:Date.now()-inicio
        });
    });
});

document.addEventListener("keydown",e=>{
    if(e.repeat) return;

    let index = teclado.indexOf(e.key);
    if(index>-1){
        let tecla = document.querySelectorAll(".key")[index];
        tecla.classList.add("active");
        tecla.click();
    }
});

document.addEventListener("keyup",e=>{
    let index = teclado.indexOf(e.key);
    if(index>-1){
        document.querySelectorAll(".key")[index]
        .classList.remove("active");
    }
});

document.addEventListener("keydown", e=>{
    if(e.code === "Space") sustain = true;
});

document.addEventListener("keyup", e=>{
    if(e.code === "Space") sustain = false;
});

function guardar(){
    fetch("guardar.php",{
        method:"POST",
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify(grabacion)
    })
    .then(r=>r.text())
    .then(res=>{
        alert(res);
    });
}
window.onload = () => {
    const teclas = document.querySelectorAll(".key");

    teclas.forEach((tecla,i)=>{
        if(tecla.classList.contains("black")){
            let blancaAnterior = teclas[i-1];
            if(blancaAnterior){
                tecla.style.left =
                    blancaAnterior.offsetLeft +
                    blancaAnterior.offsetWidth - 28 + "px";
            }
        }
    });
};
