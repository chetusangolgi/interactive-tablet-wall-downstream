export const BUTTON_CONTENT = {
  1: {
    title: "Innovation",
    points: [
      "Discover cutting-edge solutions that transform technology",
      "Our innovative approach combines creativity with functionality",
      "Pushing boundaries with forward-thinking design",
      "Revolutionary ideas that shape the future",
      "Breaking new ground in digital experiences",
      "Pioneering solutions for modern challenges"
    ]
  },
  2: {
    title: "Design",
    points: [
      "Perfect blend of aesthetics and usability",
      "Every element crafted with attention to detail",
      "User experience at the core of our philosophy",
      "Visual harmony meets functional excellence",
      "Intuitive interfaces that delight users",
      "Design that communicates and inspires"
    ]
  },
  3: {
    title: "Technology",
    points: [
      "Powered by latest web technologies",
      "Modern frameworks for seamless experiences",
      "Real-time synchronization across devices",
      "Scalable architecture for any challenge",
      "Performance optimized at every level",
      "Future-proof solutions built to last"
    ]
  },
  4: {
    title: "Collaboration",
    points: [
      "Built for teamwork and shared experiences",
      "Multiple devices working in perfect harmony",
      "Creating something greater together",
      "Seamless communication between screens",
      "United interfaces, unified purpose",
      "Collective creativity amplified"
    ]
  },
  5: {
    title: "Interaction",
    points: [
      "Touch, drag, and explore intuitively",
      "Natural gestures with responsive feedback",
      "Digital experiences that feel tangible",
      "Engaging interfaces that respond instantly",
      "Immersive controls for deep engagement",
      "Human-centered interaction design"
    ]
  },
  6: {
    title: "Future",
    points: [
      "Step into tomorrow's installations today",
      "The beginning of synchronized experiences",
      "Multi-screen possibilities reimagined",
      "Vision of connected digital spaces",
      "Next generation of interactive media",
      "Where imagination meets innovation"
    ]
  },
  7: {
    title: "Experience",
    points: [
      "Immersive journeys that captivate",
      "Sensory engagement at every touchpoint",
      "Memorable moments through technology",
      "Emotional connections through design",
      "Transformative digital encounters",
      "Beyond screens into new realities"
    ]
  },
  8: {
    title: "Vision",
    points: [
      "See the world through new perspectives",
      "Clarity in complex digital landscapes",
      "Forward-looking solutions for today",
      "Insight-driven innovation",
      "A clearer path to digital excellence",
      "Visionary thinking made tangible"
    ]
  }
};

// Helper to get points for Display 1 (first half)
export function getDisplay1Points(buttonId: number): string[] {
  const content = BUTTON_CONTENT[buttonId as keyof typeof BUTTON_CONTENT];
  if (!content) return [];
  const midpoint = Math.ceil(content.points.length / 2);
  return content.points.slice(0, midpoint);
}

// Helper to get points for Display 2 (second half)
export function getDisplay2Points(buttonId: number): string[] {
  const content = BUTTON_CONTENT[buttonId as keyof typeof BUTTON_CONTENT];
  if (!content) return [];
  const midpoint = Math.ceil(content.points.length / 2);
  return content.points.slice(midpoint);
}

export const IDLE_TIMEOUT = 30000;
