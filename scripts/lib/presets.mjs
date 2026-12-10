// Voice presets (picked from the variant test). A won on noise + harshness + pace.
export const TAG = '[Jordanian Arabic accent, conversational, medium pace]';
export const PRESETS = {
  A: {model: 'eleven_v3', tag: TAG, settings: {stability: 0.5, similarity_boost: 0.65, style: 0.15, use_speaker_boost: false}},
  B: {model: 'eleven_v3', tag: TAG, settings: {stability: 1.0, similarity_boost: 0.6, style: 0, use_speaker_boost: false}},
  C: {model: 'eleven_v3', tag: TAG, settings: {stability: 0.5, similarity_boost: 0.45, style: 0.1, use_speaker_boost: false}},
  D: {model: 'eleven_multilingual_v2', tag: '', settings: {stability: 0.6, similarity_boost: 0.6, style: 0.1, use_speaker_boost: false, speed: 1.05}},
};
export const DEFAULT_PRESET = 'B';
