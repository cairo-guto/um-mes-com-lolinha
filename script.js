/* ═══════════════════════════════════════════
   script.js
   Feito com carinho, linha por linha. 🤍
   const melhorEscolha = "ela";
════════════════════════════════════════════ */

/* ─────────────────────────────────────────
   SEÇÃO 1 — TYPEWRITER EFFECT
───────────────────────────────────────── */

/**
 * Digita um texto caractere a caractere dentro de um elemento.
 *
 * @param {HTMLElement} el         - Elemento alvo
 * @param {string}      text       - Texto a ser digitado
 * @param {number}      speed      - Intervalo entre caracteres (ms)
 * @param {Function}    onComplete - Callback ao terminar
 */
function typeWriter(el, text, speed = 60, onComplete = null) {
  // Torna o elemento visível antes de começar
  el.classList.add('visible');

  // Cria o cursor piscante
  const cursor = document.createElement('span');
  cursor.className = 'cursor';
  el.appendChild(cursor);

  let index = 0;

  const interval = setInterval(() => {
    if (index < text.length) {
      // Insere o caractere ANTES do cursor
      cursor.insertAdjacentText('beforebegin', text[index]);
      index++;
    } else {
      clearInterval(interval);

      // Remove o cursor ao terminar (exceto na última linha, onde persiste brevemente)
      setTimeout(() => {
        cursor.remove();
        if (onComplete) onComplete();
      }, 500);
    }
  }, speed);
}

/**
 * Sequência completa de digitação para a seção hero.
 * Cada linha espera a anterior terminar antes de começar.
 */
function startHeroTypewriter() {
  const line1 = document.getElementById('line1');
  const line2 = document.getElementById('line2');

  // Ativa as linhas decorativas
  const lines = document.querySelectorAll('.hero-line');

  // Pequeno delay inicial para o hero ter tempo de fazer o fade-in
  setTimeout(() => {

    // Anima as linhas decorativas
    lines.forEach(l => l.classList.add('visible'));

    // Linha 1 — começa a digitar após 0.3s
    setTimeout(() => {
      typeWriter(line1, 'Um mês caminhando ao seu lado', 58, () => {

        // Pausa dramática antes da linha 2
        setTimeout(() => {
          typeWriter(line2, 'E é apenas o começo', 70, () => {
          });
        }, 700);

      });
    }, 300);

  }, 1000); // aguarda o fade-in do hero-content (0.4s anim + 0.4s extra)
}

function initScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Para de observar após animar (não precisa repetir)
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: '-40px 0px',
    }
  );
 
  // Observa todos os elementos com .fade-in na página
  document.querySelectorAll('.fade-in').forEach((el) => observer.observe(el));
}

// ─── ID do vídeo do YouTube ───────────────
// "Married Life" — Up (Michael Giacchino)
// Troque este ID se o vídeo sair do ar
// https://www.youtube.com/watch?v=npT_R6QvWvY
const YT_VIDEO_ID = 'npT_R6QvWvY';


// ─── Estado do player ─────────────────────
let ytPlayer      = null;   // instância do YT.Player
let ytReady       = false;  // API carregada?
let isPlaying     = false;  // estado atual
let progressTimer = null;   // setInterval da barra

// ─── Elementos do DOM ─────────────────────
const playerBtn      = document.getElementById('playerBtn');
const playerBtnLabel = document.getElementById('playerBtnLabel');
const iconPlay       = playerBtn.querySelector('.icon-play');
const iconPause      = playerBtn.querySelector('.icon-pause');
const barFill        = document.getElementById('playerBarFill');
const timeCurrent    = document.getElementById('playerCurrent');
const timeDuration   = document.getElementById('playerDuration');

// ─── Formata segundos em m:ss ─────────────
function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

// ─── Atualiza barra e timestamps ──────────
function updateProgress() {
  if (!ytPlayer || !ytReady) return;

  const current  = ytPlayer.getCurrentTime();
  const duration = ytPlayer.getDuration();

  if (duration > 0) {
    barFill.style.width   = `${(current / duration) * 100}%`;
    timeCurrent.textContent = formatTime(current);
    timeDuration.textContent = formatTime(duration);
  }
}

// ─── Alterna play / pause ─────────────────
function togglePlay() {
  if (!ytReady) return;

  if (isPlaying) {
    ytPlayer.pauseVideo();
  } else {
    ytPlayer.playVideo();
  }
}

// ─── Atualiza visual do botão ─────────────
function setPlayingState(playing) {
  isPlaying = playing;

  if (playing) {
    iconPlay.style.display  = 'none';
    iconPause.style.display = 'block';
    playerBtnLabel.textContent = 'Pausar';
    playerBtn.classList.remove('loading');

    // Inicia atualização da barra a cada segundo
    clearInterval(progressTimer);
    progressTimer = setInterval(updateProgress, 1000);
  } else {
    iconPlay.style.display  = 'block';
    iconPause.style.display = 'none';
    playerBtnLabel.textContent = 'Ouvir a música';
    clearInterval(progressTimer);
  }
}

// ─── Callback da YouTube IFrame API ───────
// A API chama window.onYouTubeIframeAPIReady automaticamente
window.onYouTubeIframeAPIReady = function () {
  ytPlayer = new YT.Player('ytPlayer', {
    width: '1',
    height: '1',
    videoId: YT_VIDEO_ID,
    playerVars: {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      fs: 0,
      modestbranding: 1,
      rel: 0,
    },
    events: {
      onReady: () => {
        ytReady = true;
        playerBtn.classList.remove('loading');
        // Preenche a duração assim que o player estiver pronto
        const duration = ytPlayer.getDuration();
        if (duration > 0) timeDuration.textContent = formatTime(duration);
      },
      onStateChange: (e) => {
        if (e.data === YT.PlayerState.PLAYING) setPlayingState(true);
        if (e.data === YT.PlayerState.PAUSED)  setPlayingState(false);
        if (e.data === YT.PlayerState.ENDED) {
          setPlayingState(false);
          barFill.style.width = '0%';
          timeCurrent.textContent = '0:00';
        }
      },
    },
  });
};

// ─── Carrega a YouTube IFrame API ─────────
function loadYouTubeAPI() {
  const tag = document.createElement('script');
  tag.src   = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(tag);
  playerBtn.classList.add('loading');
}

// ─── Event listener do botão ──────────────
playerBtn.addEventListener('click', togglePlay);

/* ─────────────────────────────────────────
   INICIALIZAÇÃO
───────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  startHeroTypewriter();
  initScrollAnimations();
  loadYouTubeAPI();        
});
