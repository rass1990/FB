// Sound Manager

class SoundManager {
  private sounds: Map<string, HTMLAudioElement> = new Map();
  private musicVolume: number = 0.5;
  private soundVolume: number = 0.5;
  private enabled: boolean = true;

  constructor() {
    this.preloadSounds();
  }

  private preloadSounds() {
    const soundFiles = [
      'fb_break', 'fb_clear', 'fb_combo', 'fb_crazy', 'fb_extraball',
      'fb_fireball', 'fb_gravity', 'fb_grow', 'fb_gun', 'fb_guns',
      'fb_hard', 'fb_invisible', 'fb_levitate', 'fb_nonbreak', 'fb_paddle',
      'fb_shrink', 'fb_slow', 'fb_speed', 'fb_sticky', 'fb_unbreak',
      'game_start_boy', 'menu_fireball', 'menuselect2'
    ];

    soundFiles.forEach(name => {
      const audio = new Audio(`/sounds/${name}.wav`);
      audio.preload = 'auto';
      this.sounds.set(name, audio);
    });
  }

  play(name: string) {
    if (!this.enabled) return;
    
    const sound = this.sounds.get(name);
    if (sound) {
      const clone = sound.cloneNode() as HTMLAudioElement;
      clone.volume = this.soundVolume;
      clone.play().catch(() => {});
    }
  }

  setMusicVolume(vol: number) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
  }

  setSoundVolume(vol: number) {
    this.soundVolume = Math.max(0, Math.min(1, vol));
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  // Specific sound methods
  playBreak() { this.play('fb_break'); }
  playClear() { this.play('fb_clear'); }
  playCombo() { this.play('fb_combo'); }
  playPaddle() { this.play('fb_paddle'); }
  playFireball() { this.play('fb_fireball'); }
  playGun() { this.play('fb_gun'); }
  playGrow() { this.play('fb_grow'); }
  playShrink() { this.play('fb_shrink'); }
  playSpeed() { this.play('fb_speed'); }
  playSlow() { this.play('fb_slow'); }
  playSticky() { this.play('fb_sticky'); }
  playExtraBall() { this.play('fb_extraball'); }
  playInvisible() { this.play('fb_invisible'); }
  playGravity() { this.play('fb_gravity'); }
  playLevitate() { this.play('fb_levitate'); }
  playHard() { this.play('fb_hard'); }
  playUnbreak() { this.play('fb_unbreak'); }
  playGameStart() { this.play('game_start_boy'); }
  playMenu() { this.play('menu_fireball'); }
  playSelect() { this.play('menuselect2'); }
  playCollect() { this.play('fb_combo'); }
  
  // Voice announcement using TTS
  announce(text: string) {
    if (!this.enabled) return;
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.2;
      utterance.pitch = 1.0;
      utterance.volume = this.soundVolume;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  }
}

export const soundManager = new SoundManager();
