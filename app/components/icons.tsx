import {
  BrainCircuit,
  Network,
  ScanEye,
  ShieldCheck,
  Boxes,
  Gamepad2,
  Code2,
  Database,
  type LucideIcon,
} from "lucide-react";

/** Карта иконок карьерных треков (ключи из lib/content.ts). */
export const TRACK_ICONS: Record<string, LucideIcon> = {
  ai: BrainCircuit,
  network: Network,
  vision: ScanEye,
  security: ShieldCheck,
  architecture: Boxes,
  gamedev: Gamepad2,
  fullstack: Code2,
  data: Database,
};
