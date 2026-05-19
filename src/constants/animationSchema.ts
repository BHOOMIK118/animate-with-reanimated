import React from 'react';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type AnimationCategory =
  | 'gestures'
  | 'carousels'
  | 'transitions'
  | 'shaders'
  | 'loaders'
  | 'modals'
  | 'scroll';

export interface AnimationMeta {
  id: string;                        // kebab-case, unique
  title: string;
  description: string;
  difficulty: Difficulty;
  category: AnimationCategory;
  tags: string[];
  dependencies: string[];
  previewVideo?: string;
  component: React.ComponentType;    // live animation — not serialisable
  sourceCode: string;                // raw code string for the viewer
}
