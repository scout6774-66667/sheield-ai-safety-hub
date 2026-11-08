// Web Speech API Assistant for Hands-Free Voice Emergency Commands

export interface VoiceAssistantResponse {
  action: "SOS" | "SAFE_ZONES" | "JOURNEY" | "INFO" | "UNKNOWN";
  replyText: string;
  recognizedText: string;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
}

export function speakUtterance(text: string, lang: string = "en-IN") {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel(); // Stop active speaking

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 1.0;
  utterance.pitch = 1.0;
  window.speechSynthesis.speak(utterance);
}

export function processVoiceCommand(transcript: string): VoiceAssistantResponse {
  const text = transcript.toLowerCase().trim();

  // 1. Emergency & SOS triggers (Multilingual: EN, HI, BN)
  const isSos =
    text.includes("sos") ||
    text.includes("help") ||
    text.includes("emergency") ||
    text.includes("danger") ||
    text.includes("bachao") ||
    text.includes("madad") ||
    text.includes("khatra") ||
    text.includes("sahajjo") ||
    text.includes("police");

  if (isSos) {
    const reply =
      "Emergency SOS detected! Initiating high-priority dispatch to your emergency circle.";
    speakUtterance(reply);
    return {
      action: "SOS",
      replyText: reply,
      recognizedText: transcript,
    };
  }

  // 2. Safe zone discovery
  const isSafeZone =
    text.includes("safe zone") ||
    text.includes("shelter") ||
    text.includes("hospital") ||
    text.includes("pharmacy") ||
    text.includes("safe place") ||
    text.includes("surakshit");

  if (isSafeZone) {
    const reply =
      "Opening Safe Zone Finder to locate vetted police stations, hospitals, and shelters.";
    speakUtterance(reply);
    return {
      action: "SAFE_ZONES",
      replyText: reply,
      recognizedText: transcript,
    };
  }

  // 3. Journey Guardian
  const isJourney =
    text.includes("journey") ||
    text.includes("trip") ||
    text.includes("track me") ||
    text.includes("guardian") ||
    text.includes("check in");

  if (isJourney) {
    const reply =
      "Activating Journey Guardian to monitor your commute corridor and automated safety check-ins.";
    speakUtterance(reply);
    return {
      action: "JOURNEY",
      replyText: reply,
      recognizedText: transcript,
    };
  }

  const defaultReply = `I heard: "${transcript}". Say 'Emergency', 'Bachao', 'Safe Zones', or 'Journey Guardian' for assistance.`;
  speakUtterance(defaultReply);
  return {
    action: "INFO",
    replyText: defaultReply,
    recognizedText: transcript,
  };
}

export class SafetySpeechRecognizer {
  private recognition: any = null;
  private onResultCallback?: (res: VoiceAssistantResponse) => void;
  private onErrorCallback?: (err: string) => void;

  constructor() {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.lang = "en-IN"; // Default Indian English/multilingual recognition

        this.recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          const parsed = processVoiceCommand(transcript);
          this.onResultCallback?.(parsed);
        };

        this.recognition.onerror = (event: any) => {
          this.onErrorCallback?.(event.error || "Speech recognition error");
        };
      }
    }
  }

  public startListening(
    onResult: (res: VoiceAssistantResponse) => void,
    onError: (err: string) => void,
  ) {
    if (!this.recognition) {
      onError(
        "Web Speech Recognition is not supported by your browser. Please use Chrome, Edge, or Android Chrome.",
      );
      return;
    }
    this.onResultCallback = onResult;
    this.onErrorCallback = onError;
    try {
      this.recognition.start();
    } catch (e: any) {
      onError(e.message || "Could not start audio listener.");
    }
  }

  public stopListening() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // Recognition already stopped or unavailable
      }
    }
  }
}
