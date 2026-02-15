// Audio Manager using Web Audio API
export class AudioManager {
    constructor() {
        this.context = null;
        this.ambientNode = null;
        this.gainNode = null;
        this.isMuted = false;
        this.isInitialized = false;
    }

    init() {
        if (this.isInitialized) return;

        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.context = new AudioContext();
            this.gainNode = this.context.createGain();
            this.gainNode.connect(this.context.destination);
            this.gainNode.gain.value = 0.3; // Low volume
            this.isInitialized = true;
        } catch (e) {
            console.error('AudioContext not supported');
        }
    }

    startAmbient() {
        if (!this.isInitialized) this.init();
        if (!this.context) return;

        // Resume context if suspended (browser policy)
        if (this.context.state === 'suspended') {
            this.context.resume();
        }

        if (this.ambientNode) return;

        // Create a simple space drone
        const osc1 = this.context.createOscillator();
        const osc2 = this.context.createOscillator();
        const filter = this.context.createBiquadFilter();

        osc1.type = 'sine';
        osc1.frequency.value = 100;

        osc2.type = 'triangle';
        osc2.frequency.value = 103; // slight detune

        filter.type = 'lowpass';
        filter.frequency.value = 400;

        const droneGain = this.context.createGain();
        droneGain.gain.value = 0.1;

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(droneGain);
        droneGain.connect(this.gainNode);

        osc1.start();
        osc2.start();

        this.ambientNode = { osc1, osc2, droneGain };

        // LFO for modulation
        const lfo = this.context.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.1;
        const lfoGain = this.context.createGain();
        lfoGain.gain.value = 100;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
    }

    playClick() {
        if (!this.isInitialized) this.init();
        if (this.isMuted || !this.context) return;

        if (this.context.state === 'suspended') {
            this.context.resume();
        }

        const osc = this.context.createOscillator();
        const gain = this.context.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, this.context.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, this.context.currentTime + 0.1);

        gain.gain.setValueAtTime(0.1, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.1);

        osc.connect(gain);
        gain.connect(this.gainNode);

        osc.start();
        osc.stop(this.context.currentTime + 0.1);
    }

    playSuccess() {
        if (!this.isInitialized) this.init();
        if (this.isMuted || !this.context) return;

        const now = this.context.currentTime;

        // Arpeggio
        [440, 554, 659, 880].forEach((freq, i) => {
            const osc = this.context.createOscillator();
            const gain = this.context.createGain();

            osc.frequency.value = freq;
            osc.type = 'sine';

            gain.gain.setValueAtTime(0, now + i * 0.1);
            gain.gain.linearRampToValueAtTime(0.1, now + i * 0.1 + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.3);

            osc.connect(gain);
            gain.connect(this.gainNode);

            osc.start(now + i * 0.1);
            osc.stop(now + i * 0.1 + 0.3);
        });
    }

    playError() {
        if (!this.isInitialized) this.init();
        if (this.isMuted || !this.context) return;

        const osc = this.context.createOscillator();
        const gain = this.context.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, this.context.currentTime);
        osc.frequency.linearRampToValueAtTime(100, this.context.currentTime + 0.2);

        gain.gain.setValueAtTime(0.1, this.context.currentTime);
        gain.gain.linearRampToValueAtTime(0, this.context.currentTime + 0.2);

        osc.connect(gain);
        gain.connect(this.gainNode);

        osc.start();
        osc.stop(this.context.currentTime + 0.2);
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.gainNode) {
            this.gainNode.gain.value = this.isMuted ? 0 : 0.3;
        }
        return this.isMuted;
    }
}
