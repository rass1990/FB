// Sound Manager for React Native using expo-av
import { Audio } from 'expo-av';

type SoundName = 
  | 'fb_break' | 'fb_clear' | 'fb_combo' | 'fb_crazy' | 'fb_extraball'
  | 'fb_fireball' | 'fb_gravity' | 'fb_grow' | 'fb_gun' | 'fb_guns'
  | 'fb_hard' | 'fb_invisible' | 'fb_levitate' | 'fb_nonbreak' | 'fb_paddle'
  | 'fb_shrink' | 'fb_slow' | 'fb_speed' | 'fb_sticky' | 'fb_unbreak'
  | 'game_start_boy' | 'menu_fireball' | 'menuselect2';

const soundAssets: Record<SoundName, any> = {
  fb_break: require('../../assets/sounds/fb_break.wav'),
  fb_clear: require('../../assets/sounds/fb_clear.wav'),
  fb_combo: require('../../assets/sounds/fb_combo.wav'),
  fb_crazy: require('../../assets/sounds/fb_crazy.wav'),
  fb_extraball: require('../../assets/sounds/fb_extraball.wav'),
  fb_fireball: require('../../assets/sounds/fb_fireball.wav'),
  fb_gravity: require('../../assets/sounds/fb_gravity.wav'),
  fb_grow: require('../../assets/sounds/fb_grow.wav'),
  fb_gun: require('../../assets/sounds/fb_gun.wav'),
  fb_guns: require('../../assets/sounds/fb_guns.wav'),
  fb_hard: require('../../assets/sounds/fb_hard.wav'),
  fb_invisible: require('../../assets/sounds/fb_invisible.wav'),
  fb_levitate: require('../../assets/sounds/fb_levitate.wav'),
  fb_nonbreak: require('../../assets/sounds/fb_nonbreak.wav'),
  fb_paddle: require('../../assets/sounds/fb_paddle.wav'),
  fb_shrink: require('../../assets/sounds/fb_shrink.wav'),
  fb_slow: require('../../assets/sounds/fb_slow.wav'),
  fb_speed: require('../../assets/sounds/fb_speed.wav'),
  fb_sticky: require('../../assets/sounds/fb_sticky.wav'),
  fb_unbreak: require('../../assets/sounds/fb_unbreak.wav'),
  game_start_boy: require('../../assets/sounds/game_start_boy.wav'),
  menu_fireball: require('../../assets/sounds/menu_fireball.wav'),
  menuselect2: require('../../assets/sounds/menuselect2.wav'),
};

class SoundManager {
  private sounds: Map<SoundName, Audio.Sound> = new Map();
  private soundVolume: number = 0.5;
  private enabled: boolean = true;
  private loaded: boolean = false;

  async preloadSounds() {
    if (this.loaded) return;
    
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });

      for (const [name, asset] of Object.entries(soundAssets)) {
        const { sound } = await Audio.Sound.createAsync(asset, { volume: this.soundVolume });
        this.sounds.set(name as SoundName, sound);
      }
      this.loaded = true;
    } catch (e) {
      console.log('Sound loading error:', e);
    }
  }

  async play(name: SoundName) {
    if (!this.enabled || !this.loaded) return;
    
    try {
      const sound = this.sounds.get(name);
      if (sound) {
        await sound.setPositionAsync(0);
        await sound.playAsync();
      }
    } catch (e) {
      // Ignore playback errors
    }
  }

  setSoundVolume(vol: number) {
    this.soundVolume = Math.max(0, Math.min(1, vol));
    this.sounds.forEach(async (sound) => {
      try {
        await sound.setVolumeAsync(this.soundVolume);
      } catch (e) {}
    });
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

  async cleanup() {
    for (const sound of this.sounds.values()) {
      try {
        await sound.unloadAsync();
      } catch (e) {}
    }
    this.sounds.clear();
    this.loaded = false;
  }
}

export const soundManager = new SoundManager();
