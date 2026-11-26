export class AmbientPad {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private droneGain: GainNode | null = null;

  toggle(): boolean {
    if (!this.ctx) {
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    if (this.isPlaying) {
      this.droneGain?.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
      this.isPlaying = false;
      return false;
    }

    const master = this.ctx.createGain();
    master.gain.value = 0.08;
    master.connect(this.ctx.destination);
    this.droneGain = master;

    for (const freq of [65.41, 98.0, 130.81]) {
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      osc.connect(master);
      osc.start();
    }

    this.isPlaying = true;
    return true;
  }

  playChime(freq = 587.33): void {
    if (!this.ctx) {
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.46);
  }
}
