let mediaRecorder = null;
let recordedChunks = [];
let timerInterval = null;
let seconds = 0;

const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const status = document.getElementById("status");
const timer = document.getElementById("timer");
const qualitySelect = document.getElementById("qualitySelect");
const successMessage = document.getElementById("successMessage");

// Update timer
function updateTimer() {
  seconds++;
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");
  timer.textContent = `${mins}:${secs}`;
}

// Start recording
startBtn.addEventListener("click", async () => {
  try {
    // Get selected quality settings
    const constraints = {
      video: {
        mediaSource: "screen",
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
    };

    if (qualitySelect.value === "high") {
      constraints.video.width = { ideal: 1920 };
      constraints.video.height = { ideal: 1080 };
    } else if (qualitySelect.value === "low") {
      constraints.video.width = { ideal: 854 };
      constraints.video.height = { ideal: 480 };
    }

    const stream = await navigator.mediaDevices.getDisplayMedia(constraints);

    mediaRecorder = new MediaRecorder(stream, {
      mimeType: "video/webm; codecs=vp9",
    });
    recordedChunks = [];

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        recordedChunks.push(e.data);
      }
    };

    // Define onstop before starting recording
    mediaRecorder.onstop = () => {
      clearInterval(timerInterval);

      const blob = new Blob(recordedChunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `bug-recording-${new Date()
        .toISOString()
        .slice(0, 10)}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      // Reset UI
      startBtn.disabled = false;
      stopBtn.disabled = true;
      qualitySelect.disabled = false;
      status.classList.remove("recording");
      successMessage.style.display = "block";

      // Hide success message after 3 seconds
      setTimeout(() => {
        successMessage.style.display = "none";
      }, 3000);

      // Stop all tracks
      if (mediaRecorder.stream) {
        mediaRecorder.stream.getTracks().forEach((track) => track.stop());
      }
    };

    mediaRecorder.start(1000); // Capture data every second

    // Update UI
    startBtn.disabled = true;
    stopBtn.disabled = false;
    qualitySelect.disabled = true;
    status.classList.add("recording");
    successMessage.style.display = "none";

    // Start timer
    seconds = 0;
    timerInterval = setInterval(updateTimer, 1000);
    updateTimer();

    // When stream ends
    stream.getTracks().forEach((track) => {
      track.onended = () => {
        if (mediaRecorder && mediaRecorder.state === "recording") {
          mediaRecorder.stop();
        }
      };
    });
  } catch (err) {
    console.error("Error: " + err);
    alert("Error starting recording: " + err.message);
  }
});

// Stop recording
stopBtn.addEventListener("click", () => {
  if (mediaRecorder && mediaRecorder.state === "recording") {
    mediaRecorder.stop();
  }
});
