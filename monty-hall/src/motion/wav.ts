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
