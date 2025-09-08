import { gsap } from "gsap";
import { Howl } from "howler";

// -------------------------------
// SFX / Música
// -------------------------------
const sfxOk  = new Howl({ src: ["/audio/correct.wav"], volume: 0.6 });
const sfxBad = new Howl({ src: ["/audio/wrong.wav"],  volume: 0.6 });

const ambient = new Howl({
  src: ["/audio/ambient.mp3"], // pon tu pista en /public/audio/ambient.mp3
  volume: 0.25,
  loop: true,
  html5: true
});

// -------------------------------
// DOM base
// -------------------------------
const card         = document.getElementById("question-card");
const questionText = document.getElementById("question-text");
const optionsEl    = document.getElementById("options");
const feedback     = document.getElementById("feedback");
const nextBtn      = document.getElementById("next");
const retryBtn     = document.getElementById("retry");
const fxLayer      = document.getElementById("fx-layer");

// Intro DOM (sin botón de sonido)
const intro      = document.getElementById("intro");
const startBtn   = document.getElementById("startBtn");
const introLines = intro?.querySelectorAll(".intro-lines p");

// Pantalla final DOM
const finalScreen = document.getElementById("final-screen");
const revealGift  = document.getElementById("revealGift");
const giftCodeEl  = document.getElementById("giftCode");

// Controlar la música cuando suena la nota de voz
const audioNote = document.getElementById("audioNote");
if (audioNote) {
  audioNote.addEventListener("play", () => {
    try { ambient.pause(); } catch (e) {}
  });
  audioNote.addEventListener("ended", () => {
    try { ambient.play(); } catch (e) {}
  });
  audioNote.addEventListener("pause", () => {
    // Si el usuario pausa la nota a media reproducción, retomamos la música
    if (audioNote.currentTime > 0 && !audioNote.ended) {
      try { ambient.play(); } catch (e) {}
    }
  });
}


// Mostrar “intro” al cargar (difumina el app detrás)
document.body.classList.add("show-intro");

// Paleta para partículas
const POP_COLORS = ["#7aa7ff", "#3ddc97", "#ffd166", "#ff6b6b", "#c792ea"];

// -------------------------------
// Typewriter (texto por caracteres)
// -------------------------------
function typeLine(el, text, { speed = 28 } = {}) {
  return new Promise((resolve) => {
    // Oculto -> visible al empezar a escribir
    el.style.opacity = "1";
    el.style.transform = "none";

    el.textContent = "";
    el.classList.add("typewriter-cursor");

    let i = 0;
    const timer = setInterval(() => {
      el.textContent += text[i] ?? "";
      i++;
      if (i >= text.length) {
        clearInterval(timer);
        el.classList.remove("typewriter-cursor");
        // pequeño "pop" al terminar la línea
        gsap.fromTo(el, { scale: 0.98, opacity: 0.9 }, { scale: 1, opacity: 1, duration: 0.18, ease: "power2.out" });
        resolve();
      }
    }, speed);
  });
}

async function typeSequence(nodeList, { speed = 24, delayBetween = 280 } = {}) {
  for (const el of nodeList) {
    const targetText = el.getAttribute("data-original") || el.textContent.trim();
    el.setAttribute("data-original", targetText);
    await typeLine(el, targetText, { speed });
    await new Promise((r) => setTimeout(r, delayBetween));
  }
  // Cuando termina TODA la secuencia, mostramos el botón Comenzar
  revealStartButton();
}

function revealStartButton() {
  if (!startBtn) return;
  startBtn.hidden = false; // quitar atributo hidden
  gsap.fromTo(startBtn, { y: 10, opacity: 0, scale: 0.98 }, { y: 0, opacity: 1, scale: 1, duration: 0.35, ease: "power3.out" });
}

// --- Secuencia de intro: anima título, pausa y luego typewriter ---
document.addEventListener("DOMContentLoaded", () => {
  const introTitle = document.querySelector(".intro-title");
  if (!introTitle) return;

  // Preparar líneas para el typewriter (vaciar y ocultar)
  if (introLines?.length) {
    introLines.forEach((p) => {
      const t = p.getAttribute("data-original") || p.textContent.trim();
      p.setAttribute("data-original", t);
      p.textContent = "";
      p.style.opacity = "0";
    });
  }

  // Animación especial del título
  const tl = gsap.timeline({
    onComplete: () => {
      if (introLines?.length) {
        typeSequence(introLines, { speed: 32, delayBetween: 700 });
      }
    }
  });

  tl.set(introTitle, {
    opacity: 0,
    scale: 0.92,
    y: 8,
    letterSpacing: "0.5px",
    filter: "drop-shadow(0 0 0 rgba(122,167,255,0))"
  })
  .to(introTitle, {
    opacity: 1,
    scale: 1,
    y: 0,
    duration: 0.6,
    ease: "power3.out"
  })
  .to(introTitle, {
    letterSpacing: "6px",
    duration: 0.35,
    ease: "power2.inOut"
  })
  .to(introTitle, {
    letterSpacing: "0.8px",
    duration: 0.35,
    ease: "power2.inOut"
  }, ">-0.05")
  .to(introTitle, {
    filter: "drop-shadow(0 0 18px rgba(122,167,255,.75))",
    duration: 0.28,
    yoyo: true,
    repeat: 1,
    ease: "power2.inOut"
  }, "<")
  .to({}, { duration: 0.7 }); // pausa dramática
});

// -------------------------------
// FX vistosos (GSAP)
// -------------------------------
function burstPop({ x, y, count = 12, spread = 80, life = 0.7 }) {
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  for (let i = 0; i < count; i++) {
    const dot = document.createElement("div");
    dot.className = "fx-pop";
    dot.style.background = POP_COLORS[i % POP_COLORS.length];
    dot.style.left = `${x}px`;
    dot.style.top  = `${y}px`;
    fxLayer.appendChild(dot);

    const angle = gsap.utils.random(0, Math.PI * 2);
    const dist  = gsap.utils.random(spread * 0.4, spread);
    const tx    = Math.cos(angle) * dist;
    const ty    = Math.sin(angle) * dist;

    tl.to(dot, {
      duration: life,
      x: tx, y: ty,
      scale: gsap.utils.random(0.8, 1.6),
      opacity: 0,
      onComplete: () => dot.remove()
    }, 0);
  }
  return tl;
}

function confettiBurst({ rows = 1, pieces = 40 }) {
  const tl = gsap.timeline({ defaults: { ease: "power1.out" } });
  const vw = window.innerWidth;

  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < pieces; i++) {
      const c = document.createElement("div");
      c.className = "fx-confetti";
      c.style.left = `${gsap.utils.random(0, vw)}px`;
      c.style.top  = `-20px`;
      c.style.background = POP_COLORS[(i + r) % POP_COLORS.length];
      fxLayer.appendChild(c);

      const rot = gsap.utils.random(-180, 180);
      const drift = gsap.utils.random(-80, 80);
      const dur = gsap.utils.random(0.9, 1.4);

      tl.to(c, {
        duration: dur,
        y: gsap.utils.random(220, 320),
        x: `+=${drift}`,
        rotation: rot,
        opacity: 0,
        onComplete: () => c.remove()
      }, r * 0.05 + i * 0.005);
    }
  }
  return tl;
}

function screenFlashGood() {
  const flash = document.createElement("div");
  flash.className = "fx-flash";
  fxLayer.appendChild(flash);
  gsap.to(flash, {
    opacity: 1, duration: 0.12, ease: "power2.out",
    yoyo: true, repeat: 1, onComplete: () => flash.remove()
  });
}

function screenShakeBad(intensity = 8, cycles = 5) {
  const tl = gsap.timeline();
  for (let i = 0; i < cycles; i++) {
    tl.to(document.body, { x: i % 2 ? -intensity : intensity, duration: 0.035 });
  }
  tl.to(document.body, { x: 0, duration: 0.04 });
  return tl;
}

function centerOf(el) {
  const rect = el.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

// -------------------------------
// Motor de preguntas (tu contenido)
// -------------------------------
const quiz = [
  {
    q: "¿Cómo fue que nos conocimos?",
    options: ["En la escuela", "Ni te topo", "Por un juego"],
    correctIndex: 2,
    img: "/img/conocer1.gif"
  },
  {
    q: "¿Por qué te escribí por WA la primera vez?",
    options: ["Eso nunca pasó", "Tenia un ban de 400 minutos por escribir un color y queria hablarte del juego", "Estaba aburrido"],
    correctIndex: 1,
    img: "/img/chat2.gif"
  },
  {
    q: "¿Cuantos años tengo(Fran)?",
    options: ["25", "23", "28"],
    correctIndex: 0,
    img: "/img/num3.gif"
  },
  {
    q: "¿Cuál es mi género de música favorita(Fran)",
    options: ["Salsa", "Country", "Rock"],
    correctIndex: 2,
    img: "/img/musica4.gif"
  },
  {
    q: "Pregunta Regalo: ¿Cuál es tu Pokemon favorito en Unite(Yun)?",
    options: ["Leafeon", "Glaceon", "Espeon"],
    correctIndex: [0, 1, 2], // todas correctas
    img: "/img/wtp5.gif"
  },
  {
    q: "¿Cuántos videos te he hecho?",
    options: ["32", "2", "7"],
    correctIndex: 1,
    img: "/img/vid6.gif"
  },
  {
    q: "¿Cuál es la hora más tarde que nos hemos desvelado?",
    options: ["3:24: a.m.", "5:30 a.m.", "7:58 a.m."],
    correctIndex: 1,
    img: "/img/tiempo7.gif"
  },
  {
    q: "¿Cuál es nuestro género de anime favorito?",
    options: ["Deportes", "Militar", "Romance"],
    correctIndex: 2,
    img: "/img/ani8.gif"
  },
  {
    q: "¿Qué es lo que siempre te chueleo?",
    options: ["El pulgar", "Los Ojos", "La frente"],
    correctIndex: 1,
    img: "/img/ojo9.gif"
  },
  {
    q: "¿Cuántos años cumples?",
    options: ["1", "24", "42"],
    correctIndex: 1,
    img: "/img/cumple10.gif"
  },
  {
    q: "¿Cómo quedamos en el parchis el primer dia que jugamos(No mientas 👀)?",
    options: ["0/3", "1/1", "1/2"],
    correctIndex: 2,
    img: "/img/parchis11.gif"
  },
  {
    q: "¿Quié roba más?",
    options: ["Tu", "Los 2", "Tu"],
    correctIndex: 1,
    img: "/img/robo12.gif"
  },

];

let idx = 0;
let locked = false;

function loadQuestion(i) {
  locked = false;
  const item = quiz[i];

  // Actualiza contenido
  const hero = card.querySelector(".hero");
  hero.src = item.img;

  // Animar texto de pregunta
  questionText.textContent = item.q;
  gsap.fromTo(questionText, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.28, ease: "power2.out" });

  // Limpiar y crear opciones
  optionsEl.innerHTML = "";

  item.options.forEach((opt, j) => {
    const b = document.createElement("button");
    b.className = "option";
    b.textContent = opt;

    // Soporta uno o varios correctos
    const isCorrect = Array.isArray(item.correctIndex)
      ? item.correctIndex.includes(j)
      : j === item.correctIndex;

    b.dataset.correct = String(isCorrect);
    b.addEventListener("click", onOptionClick);
    optionsEl.appendChild(b);
  });

  // 🔥 Animación de entrada de opciones (stagger) — un poco más lenta
  const buttons = optionsEl.querySelectorAll(".option");
  gsap.set(buttons, { opacity: 0, y: 14 });
  gsap.to(buttons, {
    opacity: 1,
    y: 0,
    duration: 0.6,     // más lento
    ease: "power3.out",
    stagger: 0.15,     // separación entre cada opción
    delay: 0.05
  });

  // Estado UI
  nextBtn.disabled = true;
  retryBtn.hidden  = true;
  feedback.textContent = "";
  feedback.className = "feedback";

  // Animación de entrada del card (ligera)
  gsap.fromTo(card, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "power3.out" });
}

// -------------------------------
// Intro: comenzar (sin botón de sonido)
// -------------------------------
startBtn?.addEventListener("click", () => {
  try { ambient.play(); } catch (e) {}
  gsap.to(intro, {
    scale: 0.98, opacity: 0, duration: 0.35, ease: "power2.in",
    onComplete: () => {
      // mover estrellas al body para que sigan en “las demás páginas”
      const stars = document.getElementById("stars");
      if (stars) {
        stars.classList.add("stars-global");
        document.body.appendChild(stars);
      }

      intro.classList.add("hide");
      document.body.classList.remove("show-intro");
      loadQuestion(idx);
    }
  });
});

// -------------------------------
// Interacciones del quiz
// -------------------------------
function onOptionClick(e) {
  if (locked) return;
  locked = true;

  const isCorrect = e.currentTarget.dataset.correct === "True" || e.currentTarget.dataset.correct === "true";
  const { x, y } = centerOf(e.currentTarget);

  if (isCorrect) {
    e.currentTarget.style.background  = "linear-gradient(180deg, rgba(61,220,151,.25), rgba(61,220,151,.05))";
    e.currentTarget.style.borderColor = "rgba(61,220,151,.4)";

    feedback.textContent = "¡Correcto!";
    feedback.className = "feedback ok";
    sfxOk.play();

    burstPop({ x, y, count: 14, spread: 110, life: 0.8 });
    confettiBurst({ rows: 1, pieces: 36 });
    screenFlashGood();

    gsap.fromTo(card, { scale: 0.98 }, { scale: 1, duration: 0.25, ease: "back.out(2)" });
    gsap.fromTo(feedback, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "power3.out" });

    nextBtn.disabled = false;
    retryBtn.hidden  = true;

  } else {
    feedback.textContent = "No es correcto, intenta de nuevo.";
    feedback.className = "feedback bad";
    sfxBad.play();

    burstPop({ x, y, count: 10, spread: 80, life: 0.6 });
    screenShakeBad(10, 6);

    gsap.fromTo(card, { x: 0 }, { x: 0, duration: 0.4, ease: "power1.inOut",
      onStart: () => {
        const tl = gsap.timeline();
        tl.to(card, { x: -12, duration: 0.06 })
          .to(card, { x: 12, duration: 0.06 })
          .to(card, { x: -9, duration: 0.05 })
          .to(card, { x: 9, duration: 0.05 })
          .to(card, { x: 0, duration: 0.05 });
      }
    });

    retryBtn.hidden  = false;
    nextBtn.disabled = true;
  }
}

nextBtn.addEventListener("click", () => {
  if (idx < quiz.length - 1) {
    gsap.to(card, {
      y: -10, opacity: 0, duration: 0.25, ease: "power2.in",
      onComplete: () => {
        idx += 1;
        loadQuestion(idx);
      }
    });
  } else {
    showFinal(); // ← mostrar la pantalla final al terminar
  }
});

retryBtn.addEventListener("click", () => {
  locked = false;
  feedback.textContent = "";
  feedback.className = "feedback";
  retryBtn.hidden = true;
  optionsEl.querySelectorAll(".option").forEach((b) => {
    b.style.background = "";
    b.style.borderColor = "";
  });
});

// -------------------------------
// Pantalla final
// -------------------------------
function showFinal() {
  // Oculta el card del quiz y muestra la pantalla final con animación
  gsap.to(card, { opacity: 0, y: 12, duration: 0.25, ease: "power2.in" });

  if (finalScreen) {
    finalScreen.classList.remove("hide");
    document.body.classList.add("show-final");

    gsap.fromTo(finalScreen, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: "power2.out" });
    const cardEl = finalScreen.querySelector(".final-card");
    if (cardEl) {
      gsap.fromTo(cardEl, { y: 16, opacity: 0, scale: 0.98 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: "power3.out" });
    }

    // confetti suave para celebrar
    confettiBurst({ rows: 1, pieces: 60 });
  }
}

// Efecto “scramble” para revelar el código
function scrambleTo(el, finalText, { duration = 1.2, charset = "ABCDEFGHJKLMNPQRSTUVWXYZ123456789⭐" } = {}) {
  const steps = Math.ceil(duration * 60);
  let frame = 0;
  const base = finalText.split("");

  const timer = setInterval(() => {
    const out = base.map((ch, i) => {
      if (ch === " ") return " ";
      const lockAt = Math.floor((i + 1) / base.length * steps * 0.85);
      if (frame >= lockAt) return ch;
      return charset[Math.floor(Math.random() * charset.length)];
    }).join("");

    el.textContent = out;
    frame++;
    if (frame > steps) {
      clearInterval(timer);
      el.textContent = finalText;
      gsap.fromTo(el, { scale: 0.98 }, { scale: 1, duration: 0.18, ease: "power2.out" });
    }
  }, 1000 / 60);

  gsap.fromTo(el, { opacity: 0.85 }, { opacity: 1, duration: duration, ease: "power1.out" });
}

// Botón “Revelar regalo”
revealGift?.addEventListener("click", () => {
  const code = giftCodeEl?.getAttribute("data-code") || "TU-REGALO-2025";
  try { sfxOk.play(); } catch (e) {}
  if (giftCodeEl) {
    scrambleTo(giftCodeEl, code, { duration: 1.4 });
    gsap.to(revealGift, { y: 2, duration: 0.1, yoyo: true, repeat: 1, ease: "power1.inOut" });
  }
});

// -------------------------------
// Estrellas
// -------------------------------
function createStars(count = 50) {
  const container = document.getElementById("stars");
  if (!container) return;
  const colors = ["#7aa7ff", "#3ddc97", "#ffd166", "#ff6b6b", "#c792ea"];

  for (let i = 0; i < count; i++) {
    const star = document.createElement("div");
    star.classList.add("star");

    // posición aleatoria
    star.style.left = Math.random() * 100 + "vw";
    star.style.top  = Math.random() * 100 + "vh";

    // color aleatorio
    star.style.background = colors[Math.floor(Math.random() * colors.length)];

    // tamaño aleatorio
    const size = Math.random() * 3 + 2; // entre 2 y 5px
    star.style.width  = size + "px";
    star.style.height = size + "px";

    // desfase de animación
    star.style.animationDelay = (Math.random() * 3) + "s";

    container.appendChild(star);
  }
}

// Crear estrellas al iniciar
createStars(60); // Cambia el número si quieres más o menos

// Mover #stars dentro de la intro para que no quede tapado
document.addEventListener("DOMContentLoaded", () => {
  const stars = document.getElementById("stars");
  if (intro && stars && stars.parentElement !== intro) intro.prepend(stars);
});

// Nota: NO llamamos a loadQuestion() aquí; se hace al presionar "Comenzar".
