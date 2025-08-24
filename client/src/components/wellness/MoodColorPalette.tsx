import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface ColorPalette {
  id: string;
  name: string;
  mood: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  emotionalState: {
    energy: number; // 0-100
    calm: number;   // 0-100
    positive: number; // 0-100
  };
  isActive: boolean;
  dateCreated: Date;
}

interface MoodState {
  energy: number;
  calm: number;
  positive: number;
}

const PREDEFINED_PALETTES: Omit<ColorPalette, 'id' | 'isActive' | 'dateCreated'>[] = [
  {
    name: "Serene Ocean",
    mood: "calm",
    colors: {
      primary: "#0891b2",
      secondary: "#67e8f9", 
      accent: "#164e63",
      background: "#f0f9ff",
      text: "#0c4a6e"
    },
    emotionalState: { energy: 30, calm: 90, positive: 70 }
  },
  {
    name: "Energetic Sunrise",
    mood: "energetic",
    colors: {
      primary: "#ea580c",
      secondary: "#fed7aa",
      accent: "#c2410c",
      background: "#fff7ed",
      text: "#9a3412"
    },
    emotionalState: { energy: 90, calm: 20, positive: 85 }
  },
  {
    name: "Balanced Forest",
    mood: "balanced",
    colors: {
      primary: "#16a34a",
      secondary: "#bbf7d0",
      accent: "#166534",
      background: "#f0fdf4",
      text: "#14532d"
    },
    emotionalState: { energy: 60, calm: 70, positive: 80 }
  },
  {
    name: "Peaceful Lavender",
    mood: "peaceful",
    colors: {
      primary: "#9333ea",
      secondary: "#ddd6fe",
      accent: "#6b21a8",
      background: "#faf5ff",
      text: "#581c87"
    },
    emotionalState: { energy: 25, calm: 85, positive: 75 }
  },
  {
    name: "Warm Embrace",
    mood: "comforting",
    colors: {
      primary: "#dc2626",
      secondary: "#fecaca",
      accent: "#991b1b",
      background: "#fef2f2",
      text: "#7f1d1d"
    },
    emotionalState: { energy: 50, calm: 60, positive: 65 }
  }
];

export default function MoodColorPalette() {
  const [currentMood, setCurrentMood] = useState<MoodState>({ energy: 50, calm: 50, positive: 50 });
  const [customPalette, setCustomPalette] = useState<Partial<ColorPalette> | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [previewPalette, setPreviewPalette] = useState<ColorPalette | null>(null);

  const queryClient = useQueryClient();

  const { data: userPalettes = [] } = useQuery<ColorPalette[]>({
    queryKey: ['/api/mood-palettes'],
    enabled: true,
  });

  const { mutate: savePalette } = useMutation({
    mutationFn: async (palette: Partial<ColorPalette>) => {
      const response = await fetch('/api/mood-palettes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(palette),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/mood-palettes'] });
      setIsCreating(false);
      setCustomPalette(null);
    },
  });

  const { mutate: activatePalette } = useMutation({
    mutationFn: async (paletteId: string) => {
      const response = await fetch(`/api/mood-palettes/${paletteId}/activate`, {
        method: 'POST',
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/mood-palettes'] });
      // Apply the palette to the UI
      if (previewPalette) {
        applyPaletteToUI(previewPalette);
      }
    },
  });

  const generatePaletteFromMood = (mood: MoodState): ColorPalette => {
    // Algorithm to generate colors based on emotional state
    const { energy, calm, positive } = mood;
    
    // Base hue calculation
    let hue = 0;
    if (energy > 70) {
      hue = 20 + (positive * 0.3); // Orange to yellow range
    } else if (calm > 70) {
      hue = 200 + (positive * 0.5); // Blue to cyan range
    } else if (positive > 70) {
      hue = 120 + (energy * 0.5); // Green range
    } else {
      hue = 280 + (calm * 0.3); // Purple range
    }

    // Saturation based on energy
    const saturation = 40 + (energy * 0.6);
    
    // Lightness based on calm and positive
    const lightness = 45 + (calm * 0.2) + (positive * 0.3);

    const primary = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    const secondary = `hsl(${hue}, ${saturation * 0.3}%, ${lightness + 35}%)`;
    const accent = `hsl(${hue}, ${saturation * 1.2}%, ${lightness - 15}%)`;
    const background = `hsl(${hue}, ${saturation * 0.2}%, ${95}%)`;
    const text = `hsl(${hue}, ${saturation * 0.8}%, ${20}%)`;

    return {
      id: 'generated',
      name: `Custom ${new Date().toLocaleDateString()}`,
      mood: getMoodLabel(mood),
      colors: { primary, secondary, accent, background, text },
      emotionalState: mood,
      isActive: false,
      dateCreated: new Date()
    };
  };

  const getMoodLabel = (mood: MoodState): string => {
    const { energy, calm, positive } = mood;
    
    if (energy > 70 && positive > 70) return "energetic";
    if (calm > 70 && positive > 60) return "peaceful";
    if (energy < 40 && calm > 60) return "reflective";
    if (positive > 80) return "joyful";
    if (energy > 60 && calm < 40) return "dynamic";
    return "balanced";
  };

  const applyPaletteToUI = (palette: ColorPalette) => {
    const root = document.documentElement;
    root.style.setProperty('--primary', palette.colors.primary);
    root.style.setProperty('--secondary', palette.colors.secondary);
    root.style.setProperty('--accent', palette.colors.accent);
    root.style.setProperty('--background', palette.colors.background);
    root.style.setProperty('--text', palette.colors.text);
  };

  const handleMoodChange = (type: keyof MoodState, value: number[]) => {
    const newMood = { ...currentMood, [type]: value[0] };
    setCurrentMood(newMood);
    
    // Generate preview palette
    const generated = generatePaletteFromMood(newMood);
    setPreviewPalette(generated);
  };

  const handleSaveCustomPalette = () => {
    if (!previewPalette) return;
    
    const paletteToSave = {
      ...previewPalette,
      name: customPalette?.name || previewPalette.name,
      id: undefined
    };
    
    savePalette(paletteToSave);
  };

  // Initialize with a default mood-based palette
  useEffect(() => {
    const defaultPalette = generatePaletteFromMood(currentMood);
    setPreviewPalette(defaultPalette);
  }, []);

  return (
    <Card className="w-full" data-testid="mood-color-palette">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <span className="text-2xl" role="img" aria-label="Palette">🎨</span>
          <span>Personal Mood Palette</span>
        </CardTitle>
        <p className="text-sm text-gray-600">
          Create color themes that reflect your emotional state and enhance your wellness experience
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Mood Sliders */}
        <div className="space-y-4">
          <h3 className="font-semibold text-gray-900">How are you feeling right now?</h3>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium" htmlFor="energy-slider">Energy Level</label>
                <span className="text-sm text-gray-500" data-testid="text-energy-value">{currentMood.energy}%</span>
              </div>
              <Slider
                id="energy-slider"
                value={[currentMood.energy]}
                onValueChange={(value) => handleMoodChange('energy', value)}
                max={100}
                step={1}
                className="mood-slider"
                data-testid="slider-energy"
                aria-label="Energy level from low to high"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>Low Energy 😴</span>
                <span>High Energy ⚡</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium" htmlFor="calm-slider">Calmness</label>
                <span className="text-sm text-gray-500" data-testid="text-calm-value">{currentMood.calm}%</span>
              </div>
              <Slider
                id="calm-slider"
                value={[currentMood.calm]}
                onValueChange={(value) => handleMoodChange('calm', value)}
                max={100}
                step={1}
                className="mood-slider"
                data-testid="slider-calm"
                aria-label="Calmness level from restless to very calm"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>Restless 🌪️</span>
                <span>Very Calm 🧘‍♀️</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium" htmlFor="positive-slider">Positivity</label>
                <span className="text-sm text-gray-500" data-testid="text-positive-value">{currentMood.positive}%</span>
              </div>
              <Slider
                id="positive-slider"
                value={[currentMood.positive]}
                onValueChange={(value) => handleMoodChange('positive', value)}
                max={100}
                step={1}
                className="mood-slider"
                data-testid="slider-positive"
                aria-label="Positivity level from low to high"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>Down 😔</span>
                <span>Uplifted 😊</span>
              </div>
            </div>
          </div>
        </div>

        {/* Generated Preview */}
        {previewPalette && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Generated Palette</h3>
              <Badge className="capitalize" data-testid="badge-mood-label">
                {previewPalette.mood}
              </Badge>
            </div>

            {/* Color Preview */}
            <div className="grid grid-cols-5 gap-2 h-20 rounded-lg overflow-hidden border border-gray-200" data-testid="color-preview">
              {Object.entries(previewPalette.colors).map(([name, color]) => (
                <div
                  key={name}
                  className="relative group cursor-pointer transition-transform hover:scale-105"
                  style={{ backgroundColor: color }}
                  title={`${name}: ${color}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Color ${name}: ${color}`}
                >
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all flex items-center justify-center">
                    <span className="text-xs text-white opacity-0 group-hover:opacity-100 font-medium uppercase">
                      {name}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-2">
              <Button
                onClick={() => applyPaletteToUI(previewPalette)}
                variant="outline"
                className="flex-1"
                data-testid="button-preview-palette"
              >
                <span className="mr-2" role="img" aria-label="Preview">👁️</span>
                Preview
              </Button>
              <Button
                onClick={() => setIsCreating(true)}
                className="flex-1"
                data-testid="button-save-palette"
              >
                <span className="mr-2" role="img" aria-label="Save">💾</span>
                Save Palette
              </Button>
            </div>
          </motion.div>
        )}

        {/* Predefined Palettes */}
        <div className="space-y-4">
          <h3 className="font-semibold text-gray-900">Suggested Palettes</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PREDEFINED_PALETTES.map((palette, index) => (
              <motion.div
                key={palette.name}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="border border-gray-200 rounded-lg p-4 cursor-pointer hover:shadow-md transition-all group"
                onClick={() => {
                  const fullPalette = { ...palette, id: `predefined-${index}`, isActive: false, dateCreated: new Date() };
                  setPreviewPalette(fullPalette);
                }}
                data-testid={`predefined-palette-${index}`}
                role="button"
                tabIndex={0}
                aria-label={`Select ${palette.name} palette`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    const fullPalette = { ...palette, id: `predefined-${index}`, isActive: false, dateCreated: new Date() };
                    setPreviewPalette(fullPalette);
                  }
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{palette.name}</h4>
                  <Badge variant="outline" className="text-xs capitalize">
                    {palette.mood}
                  </Badge>
                </div>
                <div className="grid grid-cols-5 gap-1 h-8 mb-2 rounded overflow-hidden">
                  {Object.values(palette.colors).map((color, i) => (
                    <div key={i} style={{ backgroundColor: color }} className="transition-transform group-hover:scale-105" />
                  ))}
                </div>
                <div className="text-xs text-gray-500 flex justify-between">
                  <span>Energy: {palette.emotionalState.energy}%</span>
                  <span>Calm: {palette.emotionalState.calm}%</span>
                  <span>Positive: {palette.emotionalState.positive}%</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Save Dialog */}
        <AnimatePresence>
          {isCreating && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
              onClick={() => setIsCreating(false)}
              data-testid="save-palette-modal"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-lg p-6 max-w-md w-full"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-lg font-semibold mb-4">Save Your Mood Palette</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="palette-name">
                      Palette Name
                    </label>
                    <input
                      id="palette-name"
                      type="text"
                      className="w-full p-2 border border-gray-300 rounded-md"
                      placeholder="Enter a name for your palette"
                      defaultValue={previewPalette?.name || ''}
                      onChange={(e) => setCustomPalette({ ...customPalette, name: e.target.value })}
                      data-testid="input-palette-name"
                    />
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      onClick={() => setIsCreating(false)}
                      variant="outline"
                      className="flex-1"
                      data-testid="button-cancel-save"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSaveCustomPalette}
                      className="flex-1"
                      data-testid="button-confirm-save"
                    >
                      Save
                    </Button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}