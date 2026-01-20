import { useEffect, useState, useRef } from 'react';
import { BUTTON_CONTENT, IDLE_TIMEOUT, getDisplay1Points } from '../lib/constants';
import { useInstallationStore } from '../hooks/useInstallationStore';
import { useImageBounds } from '../hooks/useImageBounds';

export default function DisplayScreen1() {
  const { selectedButton, lastInteraction, isStarted, videoStartTime } = useInstallationStore();
  const [displayedButton, setDisplayedButton] = useState<number | null>(null);
  const [currentVideoSrc, setCurrentVideoSrc] = useState('/videos/0(1).mp4');
  const [isDefaultVideo, setIsDefaultVideo] = useState(true);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [showVideo, setShowVideo] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const defaultVideoSrc = '/videos/0(1).mp4';
  const lastSelectedButtonRef = useRef<number | null>(null);
  const lastInteractionRef = useRef<number>(Date.now());
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const wasStartedRef = useRef(false);
  const [sessionStarted, setSessionStarted] = useState(false);

  // Get the actual non-transparent bounds of the image
  const imageBounds = useImageBounds('/left.png');

  // Buttons 1, 2, 3, 4 displayed on this screen (reversed order: 4, 3, 2, 1 from top to bottom)
  const myButtons = [4, 3, 2, 1];

  // Detect when isStarted transitions from false to true - only then should we animate
  // Also handle going back to default video when isStarted becomes false (home button clicked)
  useEffect(() => {
    if (isStarted && !wasStartedRef.current) {
      // isStarted just became true during this session - trigger animation and show buttons
      setSessionStarted(true);
      setShouldAnimate(true);
      // Remove animation style after it completes to prevent replay on re-renders
      const animationTimeout = setTimeout(() => {
        setShouldAnimate(false);
      }, 5200);
      wasStartedRef.current = isStarted;
      return () => clearTimeout(animationTimeout);
    } else if (!isStarted) {
      // isStarted is false - ALWAYS hide buttons and reset to default
      setSessionStarted(false);
      setShouldAnimate(false);

      // Reset to default video
      setCurrentVideoSrc(defaultVideoSrc);
      setIsDefaultVideo(true);
      setDisplayedButton(null);
      lastSelectedButtonRef.current = null;
      wasStartedRef.current = isStarted;
    }
  }, [isStarted]);

  // Sync video to the correct time based on server videoStartTime
  const syncVideoTime = (video: HTMLVideoElement) => {
    if (!video || !video.duration || isNaN(video.duration)) return;

    const elapsedMs = Date.now() - videoStartTime;
    const elapsedSec = elapsedMs / 1000;

    if (video.loop) {
      // For looping videos, use modulo to find position within the loop
      const targetTime = elapsedSec % video.duration;
      if (Math.abs(video.currentTime - targetTime) > 0.5) {
        video.currentTime = targetTime;
      }
    } else {
      // For non-looping videos, just seek if not too far ahead
      if (elapsedSec < video.duration && Math.abs(video.currentTime - elapsedSec) > 0.5) {
        video.currentTime = elapsedSec;
      }
    }
  };

  // Update button highlight immediately - also watch lastInteraction for same button presses
  useEffect(() => {
    if (lastInteraction > lastInteractionRef.current) {
      setDisplayedButton(selectedButton);
      // Update ref when selection is cleared too
      if (selectedButton === null) {
        lastInteractionRef.current = lastInteraction;
      }
    }
  }, [selectedButton, lastInteraction]);

  // Handle video change - load completely then display
  useEffect(() => {
    if (selectedButton !== null && lastInteraction > lastInteractionRef.current) {
      lastInteractionRef.current = lastInteraction;
      lastSelectedButtonRef.current = selectedButton;
      const newSrc = `/videos/${selectedButton}(1).mp4`;
      if (newSrc !== currentVideoSrc) {
        // Hide current video, load new one
        setShowVideo(false);
        setIsVideoReady(false);
        setCurrentVideoSrc(newSrc);
        setIsDefaultVideo(false);
      }
    } else if (selectedButton === null) {
      lastSelectedButtonRef.current = null;
    }
  }, [selectedButton, lastInteraction, currentVideoSrc]);

  // Handle video ended - return to default video
  const handleVideoEnded = () => {
    if (!isDefaultVideo) {
      setShowVideo(false);
      setIsVideoReady(false);
      setCurrentVideoSrc(defaultVideoSrc);
      setIsDefaultVideo(true);
      setDisplayedButton(null);
    }
  };

  // When video is fully loaded, show it
  const handleVideoReady = () => {
    if (videoRef.current) {
      syncVideoTime(videoRef.current);
      setIsVideoReady(true);
      setShowVideo(true);
      videoRef.current.play().catch(() => {});
    }
  };

  // Sync video when videoStartTime changes from server
  useEffect(() => {
    if (videoRef.current && videoRef.current.readyState >= 2) {
      syncVideoTime(videoRef.current);
    }
  }, [videoStartTime]);

  // Handle video playback when source changes
  useEffect(() => {
    if (videoRef.current) {
      const video = videoRef.current;
      video.load();
      video.play().catch(() => {});
    }
  }, [currentVideoSrc]);

  // Auto-clear after idle timeout
  useEffect(() => {
    if (displayedButton === null) return;

    const idleTimer = setInterval(() => {
      const timeSinceInteraction = Date.now() - lastInteraction;
      if (timeSinceInteraction >= IDLE_TIMEOUT) {
        setDisplayedButton(null);
      }
    }, 1000);

    return () => clearInterval(idleTimer);
  }, [displayedButton, lastInteraction]);

  const points = displayedButton ? getDisplay1Points(displayedButton) : [];
  const content = displayedButton ? BUTTON_CONTENT[displayedButton as keyof typeof BUTTON_CONTENT] : null;

  return (
    <div className="min-h-screen bg-black relative overflow-hidden flex items-center justify-center">
      {/* Video background - loads completely before showing */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover z-10"
        style={{
          opacity: showVideo ? 1 : 0,
          transition: 'opacity 0.3s ease-in-out',
        }}
        loop={isDefaultVideo}
        muted
        playsInline
        src={currentVideoSrc}
        onCanPlayThrough={handleVideoReady}
        onEnded={handleVideoEnded}
      />


      {/* CSS Keyframes - Left half of clock, center at right (100% 50%), sweep 6 to 12 clockwise */}
      <style>
        {`
          @keyframes clockLeft6to12 {
            0% {
              clip-path: polygon(100% 50%, 100% 50%, 100% 50%, 100% 50%, 100% 50%, 100% 50%);
              transform: translateY(-50%);
              opacity: 0;
            }
            3% {
              clip-path: polygon(100% 50%, 100% 50%, 100% 50%, 100% 50%, 100% 50%, 100% 50%);
              transform: translateY(-50%);
              opacity: 1;
            }
            6% {
              clip-path: polygon(100% 50%, 100% 100%, 100% 100%, 100% 100%, 100% 100%, 100% 50%);
              transform: translateY(-50%);
            }
            12% {
              clip-path: polygon(100% 50%, 100% 100%, 66% 100%, 66% 100%, 66% 100%, 100% 50%);
              transform: translateY(-50%);
            }
            18% {
              clip-path: polygon(100% 50%, 100% 100%, 33% 100%, 33% 100%, 33% 100%, 100% 50%);
              transform: translateY(-50%);
            }
            24% {
              clip-path: polygon(100% 50%, 100% 100%, 0% 100%, 0% 100%, 0% 100%, 100% 50%);
              transform: translateY(-50%);
            }
            32% {
              clip-path: polygon(100% 50%, 100% 100%, 0% 100%, 0% 83%, 0% 83%, 100% 50%);
              transform: translateY(-50%);
            }
            40% {
              clip-path: polygon(100% 50%, 100% 100%, 0% 100%, 0% 67%, 0% 67%, 100% 50%);
              transform: translateY(-50%);
            }
            48% {
              clip-path: polygon(100% 50%, 100% 100%, 0% 100%, 0% 50%, 0% 50%, 100% 50%);
              transform: translateY(-50%);
            }
            56% {
              clip-path: polygon(100% 50%, 100% 100%, 0% 100%, 0% 33%, 0% 33%, 100% 50%);
              transform: translateY(-50%);
            }
            64% {
              clip-path: polygon(100% 50%, 100% 100%, 0% 100%, 0% 17%, 0% 17%, 100% 50%);
              transform: translateY(-50%);
            }
            72% {
              clip-path: polygon(100% 50%, 100% 100%, 0% 100%, 0% 0%, 0% 0%, 100% 50%);
              transform: translateY(-50%);
            }
            80% {
              clip-path: polygon(100% 50%, 100% 100%, 0% 100%, 0% 0%, 33% 0%, 100% 50%);
              transform: translateY(-50%);
            }
            88% {
              clip-path: polygon(100% 50%, 100% 100%, 0% 100%, 0% 0%, 66% 0%, 100% 50%);
              transform: translateY(-50%);
            }
            100% {
              clip-path: polygon(100% 50%, 100% 100%, 0% 100%, 0% 0%, 100% 0%, 100% 50%);
              transform: translateY(-50%);
            }
          }
        `}
      </style>

      {/* Semicircle wheel buttons on right edge - segments face left - only show when started this session */}
      {sessionStarted && (
      <div
        className="absolute right-0 top-1/2 z-30 pointer-events-none"
        style={{
          transform: 'translateY(-50%)',
          ...(shouldAnimate ? {
            animation: 'clockLeft6to12 2.5s linear 2.5s forwards',
            clipPath: 'polygon(100% 50%, 100% 50%, 100% 50%, 100% 50%, 100% 50%, 100% 50%)',
          } : {}),
        }}
      >
        {/* Background image for the button wheel */}
        <img
          src={displayedButton && [1, 2, 3, 4].includes(displayedButton) ? `/b${displayedButton}activated.png` : '/right.png'}
          alt=""
          className="pointer-events-none"
          style={{
            position: 'absolute',
            height: '800px',
            width: 'auto',
            right: 0,
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 1,
          }}
        />
        <svg
          width="440"
          height="800"
          viewBox="0 0 440 800"
          className="pointer-events-auto"
          style={{ marginRight: '-40px', position: 'relative', zIndex: 2 }}
        >
          {myButtons.map((buttonId, index) => {
            const isSelected = displayedButton === buttonId;

            // Semicircle center at right edge, segments extend left
            const outerRadius = 320;
            const innerRadius = 160;
            const centerX = 440;
            const centerY = 400;

            // 3 segments spanning 180 degrees on the LEFT side (90° to 270°)
            const totalAngle = 180;
            const segmentAngle = totalAngle / myButtons.length;
            const gap = 2; // Gap between segments in degrees

            // Start from top-left (90°) going to bottom-left (270°)
            const startAngle = 90 + index * segmentAngle + gap / 2;
            const endAngle = 90 + (index + 1) * segmentAngle - gap / 2;

            // Convert to radians
            const startRad = (startAngle * Math.PI) / 180;
            const endRad = (endAngle * Math.PI) / 180;

            // Calculate arc points
            const outerStartX = centerX + outerRadius * Math.cos(startRad);
            const outerStartY = centerY + outerRadius * Math.sin(startRad);
            const outerEndX = centerX + outerRadius * Math.cos(endRad);
            const outerEndY = centerY + outerRadius * Math.sin(endRad);
            const innerStartX = centerX + innerRadius * Math.cos(startRad);
            const innerStartY = centerY + innerRadius * Math.sin(startRad);
            const innerEndX = centerX + innerRadius * Math.cos(endRad);
            const innerEndY = centerY + innerRadius * Math.sin(endRad);

            // Arc path
            const path = `
              M ${outerStartX} ${outerStartY}
              A ${outerRadius} ${outerRadius} 0 0 1 ${outerEndX} ${outerEndY}
              L ${innerEndX} ${innerEndY}
              A ${innerRadius} ${innerRadius} 0 0 0 ${innerStartX} ${innerStartY}
              Z
            `;

            // Label position (middle of segment) - along the arc curve
            const midAngle = (startAngle + endAngle) / 2;
            const midAngleRad = (midAngle * Math.PI) / 180;
            const labelRadius = (outerRadius + innerRadius) / 2;
            const labelX = centerX + labelRadius * Math.cos(midAngleRad);
            const labelY = centerY + labelRadius * Math.sin(midAngleRad);

            // Rotation for text to follow the arc (perpendicular to radius)
            const textRotation = midAngle - 180;

            // Get title and split into lines if needed
            const title = BUTTON_CONTENT[buttonId as keyof typeof BUTTON_CONTENT].title;

            return (
              <g
                key={buttonId}
                style={{
                  animation: `fallIn 0.6s ease-out ${index * 0.2}s both`,
                }}
              >
                {/* Button arc segment - transparent */}
                <path
                  d={path}
                  fill="transparent"
                  stroke="transparent"
                  strokeWidth={0}
                />
              </g>
            );
          })}
        </svg>
      </div>
      )}

    </div>
  );
}
