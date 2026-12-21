export type ViewMode = 'explore' | 'flow' | 'exploded';
export type CameraCommand = { action: 'reset' | 'closer' | 'farther'; revision: number };

export type View = {
  mode: ViewMode;
  step: number;
  playing: boolean;
  separated: boolean;
  reduced: boolean;
  gestures: boolean;
  command: CameraCommand;
};
