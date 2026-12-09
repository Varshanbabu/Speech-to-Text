
const startBtn = document.getElementById("start-btn");
const stopBtn = document.getElementById("stop-btn");
const saveBtn = document.getElementById("save-btn");
const copyBtn = document.getElementById("copy-btn");
const clearBtn = document.getElementById("clear-btn");

const transcription = document.getElementById("transcription");
const statusLabel = document.getElementById("status");
const microphone = document.getElementById("microphone");
const timerDisplay = document.getElementById("timer");
const recordingMessage = document.getElementById("recording-message");

const historyContainer = document.getElementById("history");
const recordCount = document.getElementById("record-count");
const searchInput = document.getElementById("search");
const detectedLanguage = document.getElementById("detected-language");

let mediaStream = null;
let mediaRecorder = null;
let timerInterval = null;
let chunkTimer = null;
let seconds = 0;

let isRecording = false;
let isBusy = false;
let isSaving = false;
let hadError = false;

let pendingRequests = Promise.resolve();
let currentChunkDone = Promise.resolve();

let toastTimeout;
let records = [];


// Toast notifications
function showToast(message, type = "info") {

    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.className = "show " + type;

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {
        toast.className = "";
    }, 3000);
}


// Update save button
function updateSaveButton() {

    saveBtn.disabled =
        isBusy ||
        isSaving ||
        !transcription.value.trim();
}

transcription.addEventListener("input", updateSaveButton);


// Recording timer
function updateTimer() {

    seconds++;

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(remainingSeconds).padStart(2, "0");
}


// Send audio to backend
async function sendAudio(audioBlob) {

    if (audioBlob.size === 0) return;

    const formData = new FormData();

    const extension = audioBlob.type.includes("mp4")
        ? "mp4"
        : audioBlob.type.includes("ogg")
            ? "ogg"
            : "webm";

    formData.append(
        "file",
        audioBlob,
        `recording.${extension}`
    );

    formData.append("language", "auto");

    try {

        const response = await fetch("/api/transcribe", {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            throw new Error("Transcription failed");
        }

        const data = await response.json();

        if (data.text && data.text.trim()) {

            transcription.value +=
                (transcription.value ? " " : "") +
                data.text.trim();

            transcription.scrollTop =
                transcription.scrollHeight;

            if (data.language === "hi") {

                detectedLanguage.textContent =
                    "Detected: Hindi | Output: English";

            } else if (data.language === "en") {

                detectedLanguage.textContent =
                    "Detected: English";
            }
        }

    } catch (error) {

        hadError = true;

        console.error(error);

        recordingMessage.textContent =
            "An audio chunk could not be processed.";

        showToast("Audio processing failed.", "error");
    }
}


// Record audio chunks
function recordChunk() {

    if (!isRecording) return;

    const chunks = [];

    const currentRecorder =
        new MediaRecorder(mediaStream);

    mediaRecorder = currentRecorder;

    let resolveChunk;

    currentChunkDone = new Promise(resolve => {
        resolveChunk = resolve;
    });

    currentRecorder.ondataavailable = event => {

        if (event.data.size > 0) {
            chunks.push(event.data);
        }
    };

    currentRecorder.onstop = () => {

        clearTimeout(chunkTimer);

        const audioBlob = new Blob(chunks, {
            type: currentRecorder.mimeType
        });

        pendingRequests = pendingRequests.then(
            () => sendAudio(audioBlob)
        );

        resolveChunk();

        if (isRecording) {

            try {

                recordChunk();

            } catch (error) {

                hadError = true;
                currentChunkDone = Promise.resolve();

                console.error(error);

                showToast("Recording interrupted.", "error");

                stopBtn.click();
            }
        }
    };

    currentRecorder.start();

    chunkTimer = setTimeout(() => {

        if (currentRecorder.state === "recording") {
            currentRecorder.stop();
        }

    }, 6000);
}


// Start recording
startBtn.addEventListener("click", async () => {

    startBtn.disabled = true;
    isBusy = true;

    updateSaveButton();

    try {

        mediaStream =
            await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                }
            });

        isRecording = true;
        hadError = false;
        seconds = 0;

        pendingRequests = Promise.resolve();
        currentChunkDone = Promise.resolve();

        timerDisplay.textContent = "00:00";
        detectedLanguage.textContent = "";

        timerInterval = setInterval(updateTimer, 1000);

        statusLabel.textContent = "Recording";
        statusLabel.classList.add("active");

        microphone.classList.add("recording");

        recordingMessage.textContent =
            "Listening to your voice...";

        stopBtn.disabled = false;
        clearBtn.disabled = true;

        transcription.readOnly = true;

        recordChunk();

    } catch (error) {

        isRecording = false;
        isBusy = false;

        clearInterval(timerInterval);
        clearTimeout(chunkTimer);

        if (mediaStream) {

            mediaStream.getTracks().forEach(
                track => track.stop()
            );

            mediaStream = null;
        }

        statusLabel.textContent = "Ready";
        statusLabel.classList.remove("active");

        microphone.classList.remove("recording");

        recordingMessage.textContent =
            "Click Start Recording to begin";

        startBtn.disabled = false;
        stopBtn.disabled = true;
        clearBtn.disabled = false;

        transcription.readOnly = false;

        updateSaveButton();

        showToast(
            "Unable to start recording: " + error.message,
            "error"
        );
    }
});


// Stop recording
stopBtn.addEventListener("click", async () => {

    isRecording = false;

    clearInterval(timerInterval);
    clearTimeout(chunkTimer);

    stopBtn.disabled = true;

    statusLabel.textContent = "Processing";

    recordingMessage.textContent =
        "Finishing transcription...";

    microphone.classList.remove("recording");

    if (mediaRecorder) {

        if (mediaRecorder.state === "recording") {
            mediaRecorder.stop();
        }

        await currentChunkDone;
    }

    if (mediaStream) {

        mediaStream.getTracks().forEach(
            track => track.stop()
        );

        mediaStream = null;
    }

    await pendingRequests;

    isBusy = false;

    statusLabel.textContent = "Stopped";
    statusLabel.classList.remove("active");

    recordingMessage.textContent = hadError
        ? "Finished, but some audio could not be processed."
        : "Transcription completed";

    startBtn.disabled = false;
    clearBtn.disabled = false;

    transcription.readOnly = false;

    updateSaveButton();

    if (!hadError) {
        showToast("Recording completed.", "success");
    }
});


// Copy transcription
copyBtn.addEventListener("click", async () => {

    if (!transcription.value.trim()) {

        showToast("No transcription to copy.", "error");

        return;
    }

    try {

        await navigator.clipboard.writeText(
            transcription.value
        );

        showToast("Transcription copied!", "success");

    } catch (error) {

        showToast("Unable to copy text.", "error");
    }
});


// Clear transcription
clearBtn.addEventListener("click", () => {

    transcription.value = "";
    detectedLanguage.textContent = "";

    updateSaveButton();

    showToast("Transcription cleared.", "success");
});


// CREATE - Save transcription
saveBtn.addEventListener("click", async () => {

    const text = transcription.value.trim();

    if (!text || isSaving || isBusy) return;

    isSaving = true;

    updateSaveButton();

    try {

        const response = await fetch(
            "/api/transcriptions",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({ text })
            }
        );

        if (!response.ok) {
            throw new Error("Unable to save transcription");
        }

        showToast(
            "Transcription saved successfully!",
            "success"
        );

        await loadHistory();

    } catch (error) {

        console.error(error);

        showToast("Unable to save transcription.", "error");

    } finally {

        isSaving = false;

        updateSaveButton();
    }
});


// READ - Load transcription history
async function loadHistory() {

    try {

        const response = await fetch("/api/transcriptions");

        if (!response.ok) {
            throw new Error("Unable to load history");
        }

        records = await response.json();

        renderHistory();

    } catch (error) {

        console.error(error);

        showToast(
            "Unable to load transcription history.",
            "error"
        );
    }
}


// Create action buttons
function createButton(label, className, handler) {

    const button = document.createElement("button");

    button.textContent = label;
    button.className = "btn " + className;

    button.addEventListener("click", handler);

    return button;
}


// Display transcription history
function renderHistory() {

    historyContainer.innerHTML = "";

    const keyword =
        searchInput.value.toLowerCase().trim();

    const filteredRecords = records.filter(record =>
        record.text.toLowerCase().includes(keyword)
    );

    recordCount.textContent =
        filteredRecords.length +
        (filteredRecords.length === 1
            ? " record"
            : " records");

    if (filteredRecords.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";

        message.textContent = keyword
            ? "No matching transcriptions found."
            : "No transcriptions saved yet.";

        historyContainer.appendChild(message);

        return;
    }

    filteredRecords.forEach(record => {

        const item = document.createElement("div");

        item.className = "history-item";

        const date = document.createElement("div");

        date.className = "history-date";

        date.textContent =
            "Saved on " +
            new Date(record.created_at).toLocaleString();

        const content = document.createElement("p");

        content.textContent = record.text;

        const actions = document.createElement("div");

        actions.className = "history-actions";

        const editButton = createButton(
            "Edit",
            "secondary",
            () => editTranscription(record, item)
        );

        const deleteButton = createButton(
            "Delete",
            "danger",
            () => confirmDelete(record, item)
        );

        const copyButton = createButton(
            "Copy",
            "secondary",
            async () => {

                try {

                    await navigator.clipboard.writeText(
                        record.text
                    );

                    showToast("Text copied!", "success");

                } catch (error) {

                    showToast("Unable to copy text.", "error");
                }
            }
        );

        actions.append(
            editButton,
            copyButton,
            deleteButton
        );

        item.append(date, content, actions);

        historyContainer.appendChild(item);
    });
}


// UPDATE - Edit transcription
function editTranscription(record, item) {

    item.innerHTML = "";

    const editor = document.createElement("textarea");

    editor.value = record.text;

    const actions = document.createElement("div");

    actions.className = "history-actions";

    const updateButton = createButton(
        "Save Changes",
        "primary",
        async () => {

            const text = editor.value.trim();

            if (!text) {

                showToast(
                    "Transcription cannot be empty.",
                    "error"
                );

                return;
            }

            updateButton.disabled = true;

            try {

                const response = await fetch(
                    `/api/transcriptions/${record.id}`,
                    {
                        method: "PUT",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({ text })
                    }
                );

                if (!response.ok) {
                    throw new Error("Update failed");
                }

                showToast(
                    "Transcription updated!",
                    "success"
                );

                await loadHistory();

            } catch (error) {

                console.error(error);

                showToast("Update failed.", "error");

            } finally {

                updateButton.disabled = false;
            }
        }
    );

    const cancelButton = createButton(
        "Cancel",
        "secondary",
        renderHistory
    );

    actions.append(updateButton, cancelButton);

    item.append(editor, actions);

    editor.focus();
}


// DELETE - Delete transcription
function confirmDelete(record, item) {

    item.innerHTML = "";

    const message = document.createElement("p");

    message.textContent =
        "Are you sure you want to delete this transcription?";

    const actions = document.createElement("div");

    actions.className = "history-actions";

    const deleteButton = createButton(
        "Yes, Delete",
        "danger",
        async () => {

            deleteButton.disabled = true;

            try {

                const response = await fetch(
                    `/api/transcriptions/${record.id}`,
                    {
                        method: "DELETE"
                    }
                );

                if (!response.ok) {
                    throw new Error("Delete failed");
                }

                showToast(
                    "Transcription deleted!",
                    "success"
                );

                await loadHistory();

            } catch (error) {

                console.error(error);

                showToast("Delete failed.", "error");

            } finally {

                deleteButton.disabled = false;
            }
        }
    );

    const cancelButton = createButton(
        "Cancel",
        "secondary",
        renderHistory
    );

    actions.append(deleteButton, cancelButton);

    item.append(message, actions);
}


// Search transcription history
searchInput.addEventListener("input", renderHistory);


// Initialize application
updateSaveButton();
loadHistory();
