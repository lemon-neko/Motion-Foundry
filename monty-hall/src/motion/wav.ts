export function monoWav(data: Int16Array, rate: number) {
  const head = new ArrayBuffer(44),
    v = new DataView(head);
  [
    0x46464952,
    data.byteLength + 36,
    0x45564157,
    0x20746d66,
    16,
    65537,
    rate,
    2 * rate,
    1048578,
    0x61746164,
    data.byteLength,
  ].forEach((n, i) => v.setUint32(i * 4, n, true));
  let bytes = String.fromCharCode(...new Uint8Array(head));
  const a = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  for (let i = 0; i < a.length; i += 8192)
    bytes += String.fromCharCode(...a.subarray(i, i + 8192));
  return "data:audio/wav;base64," + btoa(bytes);
}

const rate = 24000,
  fps = 30;
export function clickPcm(
  duration: number,
  beats: readonly number[],
  strong: readonly number[] = [],
) {
  const samples = new Int16Array(duration * (rate / fps));
  for (const frame of new Set([...beats, ...strong])) {
    const isStrong = strong.includes(frame);
    const start = frame * (rate / fps);
    for (let i = 0; i < 1200 && start + i < samples.length; i++) {
      const t = i / rate;
      const amplitude = isStrong ? 6500 : 2700;
      const tone = Math.sin(t * 2 * Math.PI * (isStrong ? 1250 : 580));
      samples[start + i] = Math.max(
        -32767,
        Math.min(
          32767,
          samples[start + i] +
            Math.round(amplitude * tone * Math.exp(-t * 110)),
        ),
      );
    }
  }
  return samples;
}

export function clickTrack(
  duration: number,
  weak: readonly number[],
  strong: readonly number[],
) {
  return monoWav(clickPcm(duration, weak, strong), rate);
}
