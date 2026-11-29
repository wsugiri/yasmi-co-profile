import { useEffect, useRef, useState } from 'react';
import { Tooltip } from '@mantine/core';
import { IconPlayerPauseFilled, IconPlayerPlayFilled } from '@tabler/icons-react';

/**
 * Floating Circular Spinning Disc Music Player
 * Driven by mst_site_settings.music_json (can be toggled on/off from /admin settings)
 */
export function FloatingMusicPlayer({ musicConfig }) {
  const enabled = musicConfig?.enabled ?? true;
  const autoplay = musicConfig?.autoplay ?? true;
  const audioUrl = musicConfig?.audio_url || '/content/assets/lagu-itm-yapmi.mp3';
  const title = musicConfig?.title || 'Lagu Resmi ITM YAPMI';
  const ringLabel = musicConfig?.ring_label || 'MODEL · INDONESIA · YAPMI · ';
  const volume = typeof musicConfig?.volume === 'number' ? musicConfig.volume : 0.45;

  const audioRef = useRef(null);
  const userPausedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!enabled) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
      return undefined;
    }

    const audio = audioRef.current;
    if (!audio) return undefined;
    audio.volume = Math.max(0, Math.min(1, volume));
    audio.loop = true;

    const tryPlay = async () => {
      if (!autoplay || userPausedRef.current) return;
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        // Browser blocked unmuted autoplay; wait for first user gesture
      }
    };

    tryPlay();

    const onFirstGesture = () => {
      if (autoplay && !userPausedRef.current && audio.paused) {
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      }
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };

    window.addEventListener('pointerdown', onFirstGesture, { passive: true });
    window.addEventListener('keydown', onFirstGesture, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
  }, [enabled, autoplay, audioUrl, volume]);

  if (!enabled) return null;

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      userPausedRef.current = false;
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      userPausedRef.current = true;
      audio.pause();
      setIsPlaying(false);
    }
  };

  return (
    <>
      <audio ref={audioRef} src={audioUrl} preload="metadata" />
      <Tooltip
        label={isPlaying ? `Jeda: ${title}` : `Putar: ${title}`}
        position="right"
        withArrow
        radius={8}
      >
        <button
          type="button"
          className="ed-music-disc"
          data-playing={isPlaying}
          onClick={togglePlay}
          aria-label={isPlaying ? `Jeda ${title}` : `Putar ${title}`}
        >
          <svg className="ed-music-ring" viewBox="0 0 100 100" aria-hidden="true">
            <defs>
              <path
                id="musicDiscRingPath"
                d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
              />
            </defs>
            <text
              fill="#FFFFFF"
              fontSize="10.2"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="2.2"
            >
              <textPath href="#musicDiscRingPath">{ringLabel}</textPath>
            </text>
          </svg>
          <span className="ed-music-core">
            {isPlaying ? (
              <IconPlayerPauseFilled size={18} />
            ) : (
              <IconPlayerPlayFilled size={18} style={{ marginLeft: 2 }} />
            )}
          </span>
        </button>
      </Tooltip>
    </>
  );
}
