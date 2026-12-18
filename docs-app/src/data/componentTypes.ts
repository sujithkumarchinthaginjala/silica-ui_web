import type { ReactNode } from 'react';
import type { CodeSnippets } from '../components/DemoBlock';
import type { ComponentCategory } from './navigation';

export type PlaygroundValues = Record<string, string | boolean | number>;

export interface PlaygroundControl {
  key: string;
  label: string;
  type: 'select' | 'toggle' | 'text' | 'number';
  options?: Array<{ value: string; label: string }>;
}

export interface PropApiRow {
  name: string;
  type: string;
  defaultValue: string;
  description: string;
}

export interface EventApiRow {
  name: string;
  payload: string;
  description: string;
}

export interface MethodApiRow {
  name: string;
  signature: string;
  description: string;
}

export interface PartApiRow {
  name: string;
  kind: 'slot' | 'csspart' | 'cssprop';
  description: string;
}

export interface DemoSpec {
  id: string;
  title: string;
  description: string;
  caption: string;
  stretch?: boolean;
  allowBackdropSwitch?: boolean;
  snippets: CodeSnippets;
  render: () => ReactNode;
}

export interface ComponentDocSpec {
  id: string;
  name: string;
  tag: string;
  subElements?: string[];
  reactExports: string[];
  subpathImport: string;
  category: ComponentCategory;
  badges: string[];
  summary: string;
  usageNotes: string[];
  basicDemo: DemoSpec;
  variantsDemo: DemoSpec;
  sizesDemo: DemoSpec;
  statesDemo: DemoSpec;
  playground: {
    defaults: PlaygroundValues;
    controls: PlaygroundControl[];
    stretch?: boolean;
    render: (
      values: PlaygroundValues,
      logEvent: (eventName: string, detail: unknown) => void
    ) => ReactNode;
    snippets: {
      react: (values: PlaygroundValues) => string;
      html: (values: PlaygroundValues) => string;
      vue: (values: PlaygroundValues) => string;
      angular: (values: PlaygroundValues) => string;
    };
  };
  propsApi: PropApiRow[];
  eventsApi: EventApiRow[];
  methodsApi?: MethodApiRow[];
  partsAndTokensApi: PartApiRow[];
  a11yGuidelines: string[];
  customizationDemo: DemoSpec;
  bestPractices: {
    dos: string[];
    donts: string[];
  };
}
