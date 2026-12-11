// Voice presets (picked from the variant test). A won on noise + harshness + pace.
export const TAG = '[Jordanian Arabic accent, conversational, medium pace]';
export const PRESETS = {
  A: {model: 'eleven_v3', tag: TAG, settings: {stability: 0.5, similarity_boost: 0.65, style: 0.15, use_speaker_boost: false}},
  B: {model: 'eleven_v3', tag: TAG, settings: {stability: 1.0, similarity_boost: 0.6, style: 0, use_speaker_boost: false}},
  C: {model: 'eleven_v3', tag: TAG, settings: {stability: 0.5, similarity_boost: 0.45, style: 0.1, use_speaker_boost: false}},
  D: {model: 'eleven_multilingual_v2', tag: '', settings: {stability: 0.6, similarity_boost: 0.6, style: 0.1, use_speaker_boost: false, speed: 1.05}},
  // New voice (Dec 2026): higher similarity keeps Mahmoud's own Jordanian accent instead of the model's default Arabic.
  E: {model: 'eleven_v3', tag: TAG, settings: {stability: 0.5, similarity_boost: 0.9, style: 0.2, use_speaker_boost: true}},
  F: {model: 'eleven_v3', tag: TAG, settings: {stability: 1.0, similarity_boost: 0.95, style: 0, use_speaker_boost: true}},
  G: {model: 'eleven_multilingual_v2', tag: '', settings: {stability: 0.45, similarity_boost: 0.9, style: 0.25, use_speaker_boost: true, speed: 1.0}},
  H: {model: 'eleven_multilingual_v2', tag: '', settings: {stability: 0.8, similarity_boost: 1.0, style: 0, use_speaker_boost: true, speed: 1.0}},
  // Eleven v4 (what Mahmoud liked on the website, Dec 2026). Audio tags work like v3.
  V4: {model: 'eleven_v4', tag: TAG, settings: {stability: 0.5, similarity_boost: 0.9, style: 0, use_speaker_boost: true}},
};
export const DEFAULT_PRESET = 'V4';  // Eleven v4 + new voice + Jordanian primer (from episode 2). H = v2 fallback, B = old voice (episode 1).
