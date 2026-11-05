# Voice Emergency Assistant

## Purpose

The Voice Emergency Assistant provides a hands-free safety interface, allowing users to trigger emergency alerts, check safety scores, and receive navigation assistance using natural voice commands.

## User Problem

In physical altercations, while driving, or in cold weather with gloved hands, physical touch interaction with a smartphone screen is impossible or dangerous. Hands-free voice triggers allow rapid action without touching the device.

## User Flow

```text
User speaks Voice Command (e.g., "SHEield, help me" or custom safe-word)
                               │
                               ▼
Acoustic Processing & Hotword / Intent Detection
                               │
                               ▼
Identify Target Safety Action:
  ├── "Trigger SOS" ─────────► Activate Emergency SOS Dispatch
  ├── "Find Safe Route" ─────► Open Safe Route Guidance
  └── "Where is Nearest Police" ──► Open Safe Zone Finder
                               │
                               ▼
Execute Safety Function & Provide Audio / Haptic Confirmation
```

## Current Implementation

- **Status**: Prototype / Demonstration.
- **Location**: `src/routes/mobile.tsx` and `mobile-android/app/src/main/java/com/sheield/ai/ui/screens/Screens.kt`.
- **Functionality**: Demonstrates voice trigger simulation, command suggestions, and visual speech state changes.

## Architecture

```text
Audio Input Stream
       │
       ▼
Speech-to-Text (STT) Engine
       │
       ▼
Intent Classification Model
  ├── Emergency Intent (Trigger SOS)
  ├── Navigational Intent (Find Safe Zone)
  └── Query Intent (Report Hazard)
       │
       ▼
Action Dispatcher ──► Execute App Safety Server Function
```

## Data Used

- Microphone audio stream (transient).
- Recognized text transcript.
- User emergency contacts for dispatch actions.

## Security Considerations

- Privacy: Continuous listening must operate strictly on-device using a low-power wake-word engine to prevent unauthorized audio eavesdropping.
- False Positive Protection: Distinguish background chatter from deliberate emergency wake-words.

## Limitations

- The current implementation demonstrates the conversational UI and intent flows; production voice processing requires native Android SpeechRecognizer or an on-device Vosk/Whisper model.

## Production Implementation

- Android `SpeechRecognizer` API with offline language pack support.
- Custom low-power hotword detection using TensorFlow Lite / Picovoice Porcupine.

## Future Enhancements

- Covert distress detection: Recognizing distress voice inflections or duress code phrases spoken during normal conversation.

---

## Cross References

- [Silent SOS](silent-sos.md)
- [Voice Intelligence Architecture](../ai/voice-intelligence.md)
