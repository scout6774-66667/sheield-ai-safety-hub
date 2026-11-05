# Voice Safety Intelligence Architecture

This document describes the hands-free voice recognition, intent classification, and emergency dispatch pipeline.

---

## Voice Processing Architecture

```text
Continuous Micro-Buffer / Wake-Word Detection
                      │
                      ▼
Audio Capture Stream (`RECORD_AUDIO` Permission)
                      │
                      ▼
Speech-to-Text Transcription Engine
                      │
                      ▼
Intent Classification & Entity Extraction
  ├── EMERGENCY_SOS ("Help me", "Emergency", "Activate SOS", Custom Safe-Word)
  ├── SAFE_ROUTING ("Guide me home safely", "Find safe route")
  └── SAFE_ZONE ("Where is the nearest police station")
                      │
                      ▼
Execute Target Safety Action via Server Function RPC
```

---

## On-Device Privacy Architecture

To maintain privacy and avoid streaming private audio to third-party cloud servers:

- **Wake-Word Model**: Uses an on-device, low-power keyword spotting model (e.g., Picovoice Porcupine or TensorFlow Lite Micro).
- **Transient Audio Processing**: Audio buffers are held in volatile RAM only during active recognition and immediately flushed upon intent resolution.

---

## Cross References

- [Voice Emergency Assistant Feature](../features/voice-assistant.md)
- [Android Permissions Guide](../mobile/permissions.md)
- [Emergency Data Security](../security/emergency-data.md)
