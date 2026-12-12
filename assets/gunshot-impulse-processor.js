/* Computes short audio-window measurements locally. No samples leave this processor. */
class StopSpeakImpulseMetrics extends AudioWorkletProcessor {
  constructor() {
    super();
    this.samples = 0;
    this.energy = 0;
    this.differenceEnergy = 0;
    this.peak = 0;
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
      this.energy += value * value;
      this.differenceEnergy += difference * difference;
      this.peak = Math.max(this.peak, Math.abs(value));
      this.samples++;
      if (this.samples === 1024) {
        const rms = Math.sqrt(this.energy / this.samples);
        this.port.postMessage({
          time: (currentFrame + i + 1) / sampleRate * 1000,
          rms,
          peak: this.peak,
          broadband: Math.sqrt(this.differenceEnergy / this.samples) /
            Math.max(rms, 0.00001),
        });
        this.samples = 0;
        this.energy = 0;
        this.differenceEnergy = 0;
        this.peak = 0;
      }
    }
    // Outputs stay silent so this analysis never plays the microphone back.
    for (const output of outputs) for (const channel of output) channel.fill(0);
    return true;
  }
}
registerProcessor("stopspeak-impulse-metrics", StopSpeakImpulseMetrics);
