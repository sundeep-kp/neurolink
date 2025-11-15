// ===============================
// SPEECH RECOGNITION (STT)
// ===============================

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

export function startListening(onResult) {
  if (!SpeechRecognition) {
    console.warn("Speech recognition not supported.");
    return;
  }

  const rec = new SpeechRecognition();
  rec.lang = "en-IN";
  rec.interimResults = true;    // Capture live words
  rec.continuous = false;       // Chrome bug fix: continuous = false for reliable end-event
  rec.maxAlternatives = 1;

  let finalTranscript = "";
  let silenceTimer = null;

  const resetSilenceTimer = () => {
    clearTimeout(silenceTimer);
    // Wait **3 seconds** of silence before finalizing
    silenceTimer = setTimeout(() => {
      try { rec.stop(); } catch {}
    }, 3000);
  };

  rec.onstart = () => {
    console.log("🎤 Listening...");
    resetSilenceTimer();
  };

  rec.onresult = (event) => {
    resetSilenceTimer();

    let interim = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;

      if (event.results[i].isFinal) {
        finalTranscript += transcript + " ";
      } else {
        interim += transcript;
      }
    }
  };

  rec.onerror = (e) => {
    console.error("Speech error:", e.error);
  };

  rec.onend = () => {
    clearTimeout(silenceTimer);

    if (finalTranscript.trim()) {
      console.log("🎤 Final text:", finalTranscript.trim());
      onResult(finalTranscript.trim());
    } else {
      console.log("🎤 No final speech captured.");
    }
  };

  rec.start();
}



// ===============================
// TEXT TO SPEECH (TTS)
// ===============================

export function speak(text) {
  if (!text) return;

  // Stop any previous speech
  window.speechSynthesis.cancel();

  const utter = new SpeechSynthesisUtterance(text);

  // Calm, slow, soft tone
  utter.rate = 0.9;
  utter.pitch = 1.05;
  utter.volume = 1.0;

  function chooseVoice() {
    const voices = speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    // Prefer Indian English female, then any English female, then fallback
    return (
      voices.find(v => v.lang === "en-IN" && v.name.toLowerCase().includes("female")) ||
      voices.find(v => v.lang === "en-GB" && v.name.toLowerCase().includes("female")) ||
      voices.find(v => v.lang.startsWith("en") && v.name.toLowerCase().includes("female")) ||
      voices.find(v => v.lang.startsWith("en"))
    );
  }

  let selectedVoice = chooseVoice();

  if (!selectedVoice) {
    // Voices often load late → wait for them
    speechSynthesis.onvoiceschanged = () => {
      const v = chooseVoice();
      if (v) utter.voice = v;
      speechSynthesis.speak(utter);
    };
  } else {
    utter.voice = selectedVoice;
    speechSynthesis.speak(utter);
  }
}
