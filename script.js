// ============================================================
//  BOUQUET DIGITAL — script.js
//  Paleta: dark green / moss green / beige / rosy brown / midnight teal
// ============================================================


// ============================================================
//  1. LETRA DE "AMÁ" — San Venus
//
//  ✏️  INSTRUCCIONES PARA EDITAR:
//  Escribe cada línea de la canción como un objeto en el array.
//
//  Tipos de línea:
//    { text: "tu texto aquí",  big: false }  →  línea normal (color beige)
//    { text: "tu texto aquí",  big: true  }  →  línea grande (color rosy brown)
//    { text: "✦",             divider: true } →  separador decorativo (verde oliva)
//
// ============================================================
const LYRICS = [
  { text: "Olvido mi malestar",                              big: false },
  { text: "tú me conoces mejor",                            big: false },
  { text: "tú me conoces mejor que yo",                     big: true  },
  { text: "Soy el reflejo de tu amor",                      big: true },
  { text: "me aceptas como soy",                            big: false },
  { text: "que yo esté bien es tu prioridad",               big: false  },
  { text: "que yo esté bien es tu prioridad",               big: false  },
  { text: "✦",                                              divider: true },
  { text: "Doy gracias que estás tú",                       big: false },
  { text: "que nunca has hecho falta",                      big: false },
  { text: "dejas todo de lado para que yo esté mejor",      big: false },
  { text: "✦",                                              divider: true },
  { text: "Quiero ser como tú",                             big: true  },
  { text: "Quiero ser como tú",                             big: true  },
  { text: "✦",                                              divider: true },
  { text: "Espero que cuando me veas te llenes de orgullo", big: false },
  { text: "espero que cuando me veas lo veas también",      big: true },
  { text: "✦",                                              divider: true },
  { text: "tal vez algún día sea igual de fuerte que tú",   big: false },
  { text: "esa es tu más grande virtud",                    big: true  },
  { text: "✦",                                              divider: true },
  { text: "Hállame con tus caricias en medio del caos",     big: false },
  { text: "déjame así de cerquita escuchando tu voz",       big: false },
  { text: "✦",                                              divider: true },
  { text: "Ay amá",                                         big: true  },
  { text: "ay amada",                                       big: false },
  { text: "ay amá",                                         big: true  },
];

// Tiempo (ms) entre cada línea que aparece
const LYRIC_DELAY_MS = 4000;

// Tiempo (ms) de espera antes del mensaje final
const FINAL_MESSAGE_DELAY_MS = 3500;

// Posiciones de las flores en pantalla (% del ancho/alto)
const FLOWER_POSITIONS = [
  { x: 2,  y: 3,  size: 150, delay: 200  },
  { x: 76, y: 2,  size: 130, delay: 600  },
  { x: -2, y: 58, size: 110, delay: 1000 },
  { x: 80, y: 52, size: 140, delay: 800  },
  { x: 25, y: 78, size: 100, delay: 1400 },
  { x: 60, y: 76, size: 120, delay: 1200 },
  { x: 42, y: -2, size: 90,  delay: 400  },
];


// ============================================================
//  2. REFERENCIAS AL DOM
// ============================================================
const introScreen      = document.getElementById('intro-screen');
const mainScene        = document.getElementById('main-scene');
const bgMusic          = document.getElementById('bg-music');
const flowersContainer = document.getElementById('flowers-container');
const lyricsContainer  = document.getElementById('lyrics-container');
const finalMessage     = document.getElementById('final-message');
const canvas           = document.getElementById('petal-canvas');
const ctx              = canvas.getContext('2d');


// ============================================================
//  3. CLICK EN INTRO
// ============================================================
introScreen.addEventListener('click',    startExperience);
introScreen.addEventListener('touchend', startExperience, { passive: true });

function startExperience() {
  introScreen.removeEventListener('click',    startExperience);
  introScreen.removeEventListener('touchend', startExperience);

  // Fade out intro
  introScreen.style.opacity = '0';
  setTimeout(() => { introScreen.style.display = 'none'; }, 1500);

  // Mostrar escena
  mainScene.classList.remove('hidden');
  setTimeout(() => { mainScene.style.opacity = '1'; }, 50);

  // Música
  bgMusic.volume = 0.65;
  bgMusic.play().catch(() => {
    console.log('Audio bloqueado por el navegador — la experiencia visual continúa normalmente.');
  });

  // Canvas y animaciones
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  createFlowers();
  startPetals();
  scheduleLyrics();
}


// ============================================================
//  4. FLORES SVG — paleta oscura / botánica
//     Colores: pétalos rosy-brown y teal, centros moss-green
// ============================================================
const FLOWER_COLORS = [
  // Flor tipo loto: pétalos rosa terracota
  { center: '#839958', petal: '#D3968C', petal2: '#c4857b' },
  // Flor tipo nenúfar: pétalos teal
  { center: '#D3968C', petal: '#105666', petal2: '#1a6e7f' },
  // Flor tipo gardenia: pétalos beige cálido
  { center: '#105666', petal: '#e8c8a0', petal2: '#d4b48c' },
  // Flor tipo camelia: pétalos rosy dark
  { center: '#F7F4D5', petal: '#a05a52', petal2: '#b86a60' },
  // Flor tipo magnolia: pétalos crema verde
  { center: '#D3968C', petal: '#b5c488', petal2: '#a0b070' },
];

function createFlowers() {
  FLOWER_POSITIONS.forEach((pos, index) => {
    setTimeout(() => {
      const flower = document.createElement('div');
      flower.classList.add('flower');
      flower.style.cssText = `
        left: ${pos.x}%;
        top: ${pos.y}%;
        width: ${pos.size}px;
        height: ${pos.size}px;
      `;

      const colors = FLOWER_COLORS[index % FLOWER_COLORS.length];
      flower.innerHTML = buildFlowerSVG(colors);
      flowersContainer.appendChild(flower);

      // Reflow para activar la transición CSS
      flower.offsetWidth;
      flower.classList.add('visible');

      setTimeout(() => { flower.classList.add('bloom'); }, 1800);
    }, pos.delay);
  });
}

// SVG de flor de 6 pétalos — más parecida a un loto/nenúfar
function buildFlowerSVG({ center, petal, petal2 }) {
  // 6 pétalos a 60° cada uno
  const angles  = [0, 60, 120, 180, 240, 300];
  const petals  = angles.map(a => `
    <ellipse cx="50" cy="26" rx="9" ry="24"
      fill="${petal}" opacity="0.9"
      transform="rotate(${a}, 50, 50)"/>
    <ellipse cx="50" cy="29" rx="6" ry="18"
      fill="${petal2}" opacity="0.55"
      transform="rotate(${a}, 50, 50)"/>
  `).join('');

  return `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      ${petals}
      <!-- Centro -->
      <circle cx="50" cy="50" r="12" fill="${center}" opacity="0.95"/>
      <!-- Estambre central -->
      <circle cx="50" cy="50" r="5"  fill="rgba(247,244,213,0.4)"/>
      <circle cx="47" cy="47" r="3"  fill="rgba(255,255,255,0.35)"/>
    </svg>
  `;
}


// ============================================================
//  5. PÉTALOS CAYENDO — Canvas
// ============================================================
function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}

let petals = [];

function createPetal() {
  // Los pétalos usan los colores de la paleta
  const palette = ['#D3968C', '#839958', '#F7F4D5', '#105666', '#c4857b', '#b5c488'];
  return {
    x:        Math.random() * window.innerWidth,
    y:        -20,
    size:     Math.random() * 9 + 4,
    speedY:   Math.random() * 0.7 + 0.25,
    speedX:   (Math.random() - 0.5) * 0.5,
    rotation: Math.random() * 360,
    rotSpeed: (Math.random() - 0.5) * 1.2,
    opacity:  Math.random() * 0.45 + 0.2,
    color:    palette[Math.floor(Math.random() * palette.length)],
  };
}

function animatePetals() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (Math.random() < 0.03 && petals.length < 55) {
    petals.push(createPetal());
  }

  petals = petals.filter(p => {
    p.y        += p.speedY;
    p.x        += p.speedX + Math.sin(p.y * 0.018) * 0.35;
    p.rotation += p.rotSpeed;

    if (p.y > canvas.height + 20) return false;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation * Math.PI / 180);
    ctx.globalAlpha = p.opacity;
    ctx.fillStyle   = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size * 0.45, p.size, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    return true;
  });

  requestAnimationFrame(animatePetals);
}

function startPetals() {
  for (let i = 0; i < 20; i++) {
    const p = createPetal();
    p.y = Math.random() * window.innerHeight;
    petals.push(p);
  }
  animatePetals();
}


// ============================================================
//  6. LETRAS — aparecen en secuencia
// ============================================================
function scheduleLyrics() {

  // Esperar al segundo 22
  const initialDelay = 22000;

  // Cuántas líneas mostrar por bloque
  const GROUP_SIZE = 3;

  // Crear grupos automáticamente usando tu array actual
  const lyricGroups = [];

  for (let i = 0; i < LYRICS.length; i += GROUP_SIZE) {
    lyricGroups.push(LYRICS.slice(i, i + GROUP_SIZE));
  }

  lyricGroups.forEach((group, groupIndex) => {

    setTimeout(() => {

      // Fade out del grupo anterior
      lyricsContainer.style.opacity = '0';

      setTimeout(() => {

        // Limpiar contenido anterior
        lyricsContainer.innerHTML = '';

        // Fade in
        lyricsContainer.style.opacity = '1';

        // Crear nuevas líneas
        group.forEach((line, lineIndex) => {

          const el = document.createElement('p');

          if (line.divider) {
            el.classList.add('lyric-divider');
            el.textContent = line.text;
          } else {
            el.classList.add('lyric-line');

            if (line.big) {
              el.classList.add('big');
            }

            el.textContent = line.text;
          }

          lyricsContainer.appendChild(el);

          // Animación de aparición
          setTimeout(() => {
            el.classList.add('visible');
          }, lineIndex * 500);

        });

      }, 1000);

    }, initialDelay + groupIndex * 10000);

  });

  // Mostrar mensaje final
  const totalTime = initialDelay + lyricGroups.length * 10000;

  setTimeout(() => {
    showFinalMessage();
  }, totalTime + 3000);

}

  const allLines = lyricsContainer.querySelectorAll('.lyric-line, .lyric-divider');

  // Las flores tardan ~2.5s en aparecer, esperamos eso antes de empezar la letra
  const initialDelay = 2500;

  allLines.forEach((el, index) => {
    setTimeout(() => {
      el.classList.add('visible');
    }, initialDelay + index * LYRIC_DELAY_MS);
  });

  // Mensaje final después de toda la letra
  const totalTime = initialDelay + allLines.length * LYRIC_DELAY_MS;
  setTimeout(showFinalMessage, totalTime + FINAL_MESSAGE_DELAY_MS);
}


// ============================================================
//  7. MENSAJE FINAL
// ============================================================
function showFinalMessage() {
  // Ocultar letras
  lyricsContainer.style.transition = 'opacity 1.5s ease';
  lyricsContainer.style.opacity    = '0';

  // Mostrar mensaje
  setTimeout(() => {
    finalMessage.classList.remove('hidden');
    finalMessage.style.opacity = '0';
    requestAnimationFrame(() => {
      finalMessage.style.transition = 'opacity 2s ease';
      finalMessage.style.opacity    = '1';
    });
  }, 1200);
}
