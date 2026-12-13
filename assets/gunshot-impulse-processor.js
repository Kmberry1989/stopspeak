/* Local overlapping-window measurements. No samples leave this processor. */
class StopSpeakImpulseMetrics extends AudioWorkletProcessor {
  constructor() {
    super();
    this.window = new Float32Array(1024);
    this.differences = new Float32Array(1024);
    this.index = 0;
    this.filled = 0;
    this.hop = 0;
    this.energy = 0;
    this.differenceEnergy = 0;
    this.previous = 0;
  }
  process(inputs, outputs) {
    const channels = inputs[0];
    if (!channels || !channels.length) return true;
    const samples = channels[0];
    for (let i = 0; i < samples.length; i++) {
      const value = samples[i];
      const difference = value - this.previous;
      this.previous = value;
      const old = this.window[this.index];
      this.energy += value * value - old * old;
      this.differenceEnergy += difference * difference - this.differences[this.index];
      this.window[this.index] = value;
      this.differences[this.index] = difference * difference;
      this.index = (this.index + 1) % this.window.length;
      this.filled = Math.min(this.filled + 1, this.window.length);
      this.hop++;
      // A 256-sample hop prevents a loud impulse straddling two windows
      // from losing its peak/energy relationship due to window alignment.
      if (this.filled === this.window.length && this.hop >= 256) {
        let peak = 0;
        for (let j = 0; j < this.window.length; j++) peak = Math.max(peak, Math.abs(this.window[j]));
        const rms = Math.sqrt(Math.max(0, this.energy) / this.window.length);
        this.port.postMessage({
          time: (currentFrame + i + 1) / sampleRate * 1000,
          rms,
          peak,
          broadband: Math.sqrt(Math.max(0, this.differenceEnergy) / this.window.length) /
            Math.max(rms, 0.00001),
        });
        this.hop = 0;
      }
    }
    for (const output of outputs) for (const channel of output) channel.fill(0);
    return true;
  }
}
registerProcessor("stopspeak-impulse-metrics", StopSpeakImpulseMetrics);
