// -- ATTENZIONE PROPRIETA' PRIVATA DI SFRISO PAOLO --

// --- STATO DELL'APPLICAZIONE ---
let participants = ["Filippo", "Patrik", "Nicola B.", "Francesca", "Martina", "Alberto V.", "Paolo", "Alberto M.", "Enrico", "Alessandro", "Simone", "Luca", "Matteo", "Nicola P."]; // Nomi iniziali di esempio (puoi anche lasciare [])

// Colori pastello delicati per le caselle della slot
const slotColors = [
    "#fdf0f5",
    "#fdf8ee",
    "#effae9",
    "#e8f7f2",
    "#eef2fb",
    "#f6eefb"
];

// --- RIFERIMENTI AGLI ELEMENTI HTML ---
const setupView = document.getElementById("setup-view");
const slotView = document.getElementById("slot-view");
const resultView = document.getElementById("result-view");

const tabTextBtn = document.getElementById("tab-text");
const tabTagsBtn = document.getElementById("tab-tags");
const panelText = document.getElementById("panel-text");
const panelTags = document.getElementById("panel-tags");

const participantCountBadge = document.getElementById("participant-count");
const tagsListContainer = document.getElementById("tags-list");
const tagInput = document.getElementById("tag-input");
const addTagBtn = document.getElementById("add-tag-btn");

const namesTextarea = document.getElementById("names-textarea");
const fileInput = document.getElementById("file-input");

const winnersCountInput = document.getElementById("winners-count");
const spinBtn = document.getElementById("spin-btn");
const editBtn = document.getElementById("edit-btn");

const slotReel = document.getElementById("slot-reel");
const winnersDisplay = document.getElementById("winners-display");

// --- INIZIALIZZAZIONE ---
syncAllViews();

// --- GESTIONE DELLE SCHEDE (TAB) ---
tabTagsBtn.addEventListener("click", () => {
    // Prima di cambiare scheda, legge eventuali modifiche fatte nell'area di testo
    parseTextareaToParticipants();
    renderTags();

    tabTagsBtn.classList.add("active");
    tabTagsBtn.setAttribute("aria-selected", "true");
    tabTextBtn.classList.remove("active");
    tabTextBtn.setAttribute("aria-selected", "false");

    panelTags.hidden = false;
    panelText.hidden = true;
});

tabTextBtn.addEventListener("click", () => {
    // Aggiorna la textarea con i tag attuali
    renderTextarea();

    tabTextBtn.classList.add("active");
    tabTextBtn.setAttribute("aria-selected", "true");
    tabTagsBtn.classList.remove("active");
    tabTagsBtn.setAttribute("aria-selected", "false");

    panelText.hidden = false;
    panelTags.hidden = true;
});

// --- GESTIONE ETICHETTE / TAG ---
function addParticipantFromInput() {
    const name = tagInput.value.trim();
    if (!name) return;

    participants.push(name);
    tagInput.value = "";
    tagInput.focus();
    syncAllViews();
}

addTagBtn.addEventListener("click", addParticipantFromInput);

// Permette di aggiungere il nome anche premendo il tasto Invio
tagInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        addParticipantFromInput();
    }
});

function removeParticipant(index) {
    participants.splice(index, 1);
    syncAllViews();
}

function renderTags() {
    tagsListContainer.innerHTML = "";

    participants.forEach((name, index) => {
        const tag = document.createElement("div");
        tag.className = "tag-item";
        tag.textContent = name;

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "tag-remove";
        removeBtn.textContent = "×";
        removeBtn.setAttribute("aria-label", `Rimuovi ${name}`);
        removeBtn.addEventListener("click", () => removeParticipant(index));

        tag.appendChild(removeBtn);
        tagsListContainer.appendChild(tag);
    });
}

// --- GESTIONE AREA DI TESTO E FILE CSV/TXT ---
function parseTextareaToParticipants() {
    const rawText = namesTextarea.value;
    // Divide per virgola, punto e virgola o ritorno a capo, pulisce gli spazi ed elimina righe vuote
    participants = rawText
        .split(/[,;\n\r]+/)
        .map((item) => item.trim())
        .filter((item) => item.length > 0);

    updateCounter();
}

function renderTextarea() {
    namesTextarea.value = participants.join("\n");
}

namesTextarea.addEventListener("input", () => {
    parseTextareaToParticipants();
});

// Importazione file .csv o .txt
fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        namesTextarea.value = event.target.result;
        parseTextareaToParticipants();
        renderTags();
    };
    reader.readAsText(file, "UTF-8");
});

function updateCounter() {
    participantCountBadge.textContent = participants.length;
}

function syncAllViews() {
    renderTags();
    renderTextarea();
    updateCounter();
}

// --- CAMBIO SCHERMATA (SETUP -> SLOT -> RISULTATO) ---
function showView(viewToShow) {
    setupView.hidden = true;
    slotView.hidden = true;
    resultView.hidden = true;
    viewToShow.hidden = false;
}

// --- LOGICA DI ESTRAZIONE E ANIMAZIONE SLOT MACHINE ---
spinBtn.addEventListener("click", async () => {
    // Se l'utente è nella scheda Area di testo, sincronizza prima di partire
    if (!panelText.hidden) {
        parseTextareaToParticipants();
    }

    const totalWinners = parseInt(winnersCountInput.value, 10) || 1;

    // Controlli di sicurezza
    if (participants.length === 0) {
        alert("Inserisci almeno un partecipante prima di avviare l'estrazione.");
        return;
    }
    if (totalWinners < 1 || totalWinners > participants.length) {
        alert(`Inserisci un numero di vincitori compreso tra 1 e ${participants.length}.`);
        return;
    }

    // Lavoriamo su una copia della lista così i nomi originali restano intatti per quando clicchi "Rieditare"
    let remainingPool = [...participants];
    const extractedWinners = [];

    showView(slotView);

    // Ciclo automatico per ogni vincitore da estrarre
    for (let round = 0; round < totalWinners; round++) {
        const winnerIndex = Math.floor(Math.random() * remainingPool.length);
        const winnerName = remainingPool[winnerIndex];

        // Esegue il giro della slot fermandosi esattamente sul vincitore
        await spinSingleRound(remainingPool, winnerIndex);

        extractedWinners.push(winnerName);

        // Rimuove il vincitore dalla lista per il giro successivo
        remainingPool.splice(winnerIndex, 1);

        // Pausa scenografica prima del giro successivo (se ci sono altri vincitori da estrarre)
        if (round < totalWinners - 1) {
            await wait(1400);
        } else {
            await wait(1100);
        }
    }

    // Mostra i risultati finali
    showFinalWinners(extractedWinners);
});

// --- SUONO "BIP / TICK" VIA WEB AUDIO API (nessun file esterno necessario) ---
let audioCtx = null;

function playCenterTick() {
    try {
        if (!audioCtx) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) return;
            audioCtx = new AudioContextClass();
        }
        if (audioCtx.state === "suspended") {
            audioCtx.resume();
        }

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(920, audioCtx.currentTime); // Tono breve e nitido tipo "bip/tick"

        gain.gain.setValueAtTime(0.07, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.035);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start();
        osc.stop(audioCtx.currentTime + 0.04);
    } catch (err) {
        // Ignora eventuali blocchi audio del browser
    }
}

// Curva di frenata fluida e naturale fino all'arresto
function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

function spinSingleRound(pool, winnerIndex) {
    return new Promise((resolve) => {
        const itemHeight = 60;     // Altezza di ogni casella (deve combaciare col CSS)
        const centerSlot = 2;      // Con -itemHeight sul reel, k = 3 è nella fascia centrale (120px..180px)
        const durationMs = 6500;  // Durata totale del giro in millisecondi
        const visibleCount = 7;    // 5 visibili + 1 sopra + 1 sotto

        const fullSpins = 14;
        const centerSequence = [];

        for (let r = 0; r < fullSpins + 2; r++) {
            for (let i = 0; i < pool.length; i++) {
                centerSequence.push({
                    name: pool[i],
                    colorIndex: i
                });
            }
        }

        // Cerchiamo una posizione verso la fine della sequenza dove compare il vincitore
        const minTargetPos = centerSequence.length - pool.length - 2;
        let finalStep = Math.max(pool.length * 2, minTargetPos);
        while (finalStep > 0 && centerSequence[finalStep].name !== pool[winnerIndex]) {
            finalStep--;
        }
        if (finalStep <= 0) {
            finalStep = centerSequence.length - 1;
        }

        // Blocca il nome esatto del vincitore nello step finale
        centerSequence[finalStep] = {
            name: pool[winnerIndex],
            colorIndex: winnerIndex
        };

        const totalSteps = finalStep;
        let lastCenterCross = -1;

        slotReel.innerHTML = "";
        slotReel.style.transition = "none";
        const slotElements = [];
        for (let k = 0; k < visibleCount; k++) {
            const div = document.createElement("div");
            div.className = "slot-item";
            slotReel.appendChild(div);
            slotElements.push(div);
        }

        function renderVisibleWindow(stepIndex, fractionalOffsetPx) {
            const firstSeqIndex = stepIndex - centerSlot - 1;
            slotReel.style.transform = `translate3d(0, ${-itemHeight + fractionalOffsetPx}px, 0)`;

            for (let k = 0; k < visibleCount; k++) {
                const seqIdx = firstSeqIndex + k;
                const wrappedIdx = ((seqIdx % pool.length) + pool.length) % pool.length;
                const itemData = centerSequence[seqIdx] || {
                    name: pool[wrappedIdx],
                    colorIndex: wrappedIdx
                };

                const div = slotElements[k];
                div.textContent = itemData.name;
                div.style.backgroundColor = slotColors[itemData.colorIndex % slotColors.length];
            }
        }

        renderVisibleWindow(0, 0);

        let startTime = null;

        function animate(now) {
            if (startTime === null) startTime = now;
            const elapsed = now - startTime;
            const progress = Math.min(1, elapsed / durationMs);
            const eased = easeOutCubic(progress);

            const exactStep = eased * totalSteps;
            const completedSteps = Math.floor(exactStep);
            const remainderFraction = exactStep - completedSteps;

            renderVisibleWindow(completedSteps, remainderFraction * itemHeight);

            // Bip sincronizzato quando il centro della casella attraversa la linea centrale
            const centerCrossCount = Math.floor(exactStep + 0.5);
            if (centerCrossCount > lastCenterCross) {
                lastCenterCross = centerCrossCount;
                playCenterTick();
            }

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                renderVisibleWindow(totalSteps, 0);
                resolve();
            }
        }

        requestAnimationFrame(animate);
    });
}

function showFinalWinners(winners) {
    winnersDisplay.innerHTML = "";

    winners.forEach((winner) => {
        const card = document.createElement("div");
        card.className = "winner-card";
        card.textContent = winner;
        winnersDisplay.appendChild(card);
    });

    showView(resultView);
}

// Pulsante "Rieditare": torna alla schermata iniziale mantenendo i partecipanti
editBtn.addEventListener("click", () => {
    syncAllViews();
    showView(setupView);
});

// Funzione di utilità per le pause tra un giro e l'altro
function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}