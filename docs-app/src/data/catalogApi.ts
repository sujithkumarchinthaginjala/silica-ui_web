import metadata from 'silica-ui/custom-elements.json';
import actionSource from './previewActions.js?raw';
import publishedTypes from './catalog-api-types.json';
import type { CatalogComponent } from './catalog';
import { exampleThemeColors, type SilicaThemeId } from './themes';

interface ApiEntry {
  name: string;
  type?: { text: string };
  description?: string;
}

interface ApiDeclaration {
  name: string;
  tagName: string;
  customElement: boolean;
  attributes: ApiEntry[];
  members: Array<ApiEntry & { kind: string }>;
  events: ApiEntry[];
  slots: ApiEntry[];
  cssParts: ApiEntry[];
}

interface ApiModule {
  path: string;
  declarations: ApiDeclaration[];
}

const modules = metadata.modules as ApiModule[];
const typeIndex: Record<string, Record<string, { kind: string; type: { text: string } }>> = publishedTypes;
const tags = new Map<string, { declaration: ApiDeclaration; registration: string }>();
const registrationAliases: Record<string, string> = { modal: 'dialog', dropdown: 'select', toggle: 'switch' };

for (const module of modules) {
  const filename = module.path.split('/').pop()?.replace(/\.js$/, '') ?? '';
  for (const declaration of module.declarations) {
    if (declaration.customElement && declaration.tagName) {
      tags.set(declaration.tagName, { declaration, registration: registrationAliases[filename] ?? filename });
    }
  }
}

export function componentApi(component: CatalogComponent) {
  return [...tags.values()].filter(({ registration }) => registration === component.id).map(({ declaration }) => {
    const declared = typeIndex[declaration.name] ?? {};
    const members = new Map(declaration.members.map(member => [member.name, member]));
    for (const [name, member] of Object.entries(declared)) {
      members.set(name, { ...members.get(name), name, ...member });
    }
    return {
      ...declaration,
      members: [...members.values()],
      attributes: declaration.attributes.map(attribute => ({
        ...attribute,
        type: attribute.type ?? declared[camelCase(attribute.name)]?.type,
      })),
    };
  });
}

export type Framework = 'HTML / JS' | 'React' | 'Vue' | 'Angular';
export const FRAMEWORKS: Framework[] = ['HTML / JS', 'React', 'Vue', 'Angular'];

const actionCode = actionSource.replace(/^export /m, '').trim();

const angularActionCode = actionCode
  .replace('function bindActions(root)', 'function bindActions(root: HTMLElement)')
  .replace('const timers = new Set();', 'const timers = new Set<ReturnType<typeof setTimeout>>();')
  .replace('function handleClick(event)', 'function handleClick(event: Event)')
  .replace('function handleSubmit(event)', 'function handleSubmit(event: Event)')
  .replace('function handleReset(event)', 'function handleReset(event: Event)')
  .replace('node => node instanceof HTMLElement', '(node): node is HTMLElement => node instanceof HTMLElement')
  .replace("const target = root.querySelector(trigger.dataset.previewTarget || ':not(*)');",
    "const target = root.querySelector<HTMLElement & { show(value?: unknown): { morph(value: unknown): void } | undefined; close(): void; next(): void; prev(): void }>(trigger.dataset.previewTarget || ':not(*)');");

function getElements(markup: string) {
  const template = document.createElement('template');
  template.innerHTML = markup;
  return template.content;
}

function wrappersFor(markup: string) {
  return [...new Set(Array.from(getElements(markup).querySelectorAll('*'))
    .map(element => tags.get(element.localName)?.declaration.name)
    .filter((name): name is string => Boolean(name)))];
}

function registrationsFor(markup: string) {
  return [...new Set(Array.from(getElements(markup).querySelectorAll('*'))
    .map(element => tags.get(element.localName)?.registration)
    .filter((name): name is string => Boolean(name)))];
}

function camelCase(name: string) {
  return name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
}

function formatMarkup(markup: string, framework: 'React' | 'Vue') {
  const root = getElements(markup);
  const format = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
    if (!(node instanceof Element)) return '';
    const api = tags.get(node.localName);
    const tag = api?.declaration.name ?? node.localName;
    const attributes = Array.from(node.attributes).map(attr => {
      const { value } = attr;
      const name = attr.name;
      const isData = name.startsWith('data-') || name.startsWith('aria-');
      const prop = name === 'class' ? (framework === 'React' ? 'className' : 'class') :
        (isData ? name : framework === 'React' ? camelCase(name) : name);
      if (framework === 'React' && name === 'style' && node instanceof HTMLElement) {
        const styles = Object.fromEntries(Array.from(node.style).map(property => [
          property.startsWith('--') ? property : camelCase(property),
          node.style.getPropertyValue(property),
        ]));
        return `style={${JSON.stringify(styles)}}`;
      }
      if (value === '' && !isData) {
        // The toast uses a presence attribute rather than an inline property.
        if (node.localName === 'sil-toast' && name === 'inline') return 'inline=""';
        return framework === 'React' ? prop : `:${prop}="true"`;
      }
      if (/^[\[{]/.test(value)) {
        try {
          JSON.parse(value);
          return framework === 'React' ? `${prop}={${value}}` : `:${prop}='${value}'`;
        } catch { /* The value is a literal string. */ }
      }
      if (framework === 'React' && value.includes('\n')) {
        return `${prop}={${JSON.stringify(value)}}`;
      }
      return `${prop}="${value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`;
    });
    const children = Array.from(node.childNodes).map(format).join('');
    const opening = `<${tag}${attributes.length ? ' ' + attributes.join(' ') : ''}`;
    return children ? `${opening}>${children}</${tag}>` : `${opening} />`;
  };
  return Array.from(root.childNodes).map(format).join('');
}

const indent = (code: string, amount = 2) => code.split('\n').map(line => ' '.repeat(amount) + line).join('\n');

export function usageCode(markup: string, framework: Framework, theme?: SilicaThemeId) {
  const themeAttribute = `data-theme="${theme ?? 'dark'}"`;
  const styles = theme ? exampleThemeColors(theme) : undefined;
  const htmlScope = styles ? `${themeAttribute} style="${Object.entries(styles).map(([name, value]) => `${name}:${value}`).join(';')}"` : themeAttribute;
  const reactScope = styles ? `${themeAttribute} style={${JSON.stringify(styles)}}` : themeAttribute;
  const registration = registrationsFor(markup).map(id => `import 'silica-ui/register/${id}';`).join('\n');
  const wrappers = wrappersFor(markup).join(', ');
  const interactive = markup.includes('data-preview-action') || markup.includes('data-preview-form');
  const tokens = "import 'silica-ui/tokens.css';";
  if (framework === 'HTML / JS') {
    return `<div id="example" ${htmlScope}>
${indent(markup)}
</div>

<script type="module">
${indent(tokens)}
${indent(registration)}${interactive ? '\n\n' + indent(actionCode) + '\n\n  bindActions(document.getElementById("example"));' : ''}
</script>`;
  }
  if (framework === 'React') {
    return `${interactive ? "import { useEffect, useRef } from 'react';\n" : ''}import { ${wrappers} } from 'silica-ui/react';
${tokens}
${interactive ? '\n' + actionCode + '\n' : ''}
export default function Example() {
${interactive ? '  const root = useRef(null);\n  useEffect(() => bindActions(root.current), []);\n\n' : ''}  return (
    <div ${reactScope}${interactive ? ' ref={root}' : ''}>
${indent(formatMarkup(markup, 'React'), 6)}
    </div>
  );
}`;
  }
  if (framework === 'Vue') {
    return `<script setup>
${interactive ? "import { onMounted, onBeforeUnmount, ref } from 'vue';\n" : ''}import { ${wrappers} } from 'silica-ui/vue';
${tokens}${interactive ? '\n\n' + actionCode + '\n\nconst root = ref(null);\nlet cleanup;\nonMounted(() => { cleanup = bindActions(root.value); });\nonBeforeUnmount(() => cleanup?.());' : ''}
</script>

<template>
  <div ${htmlScope}${interactive ? ' ref="root"' : ''}>
${indent(formatMarkup(markup, 'Vue'), 4)}
  </div>
</template>`;
  }
  return `import { Component, CUSTOM_ELEMENTS_SCHEMA${interactive ? ', ElementRef, AfterViewInit, OnDestroy' : ''} } from '@angular/core';
${tokens}
${registration}
${interactive ? '\n' + angularActionCode + '\n' : ''}
@Component({
  selector: 'app-example',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`
    <div ${htmlScope}>
${indent(markup, 6)}
    </div>
  \`,
})
export class ExampleComponent${interactive ? ' implements AfterViewInit, OnDestroy {\n  private cleanup?: () => void;\n  constructor(private host: ElementRef<HTMLElement>) {}\n  ngAfterViewInit() { this.cleanup = bindActions(this.host.nativeElement); }\n  ngOnDestroy() { this.cleanup?.(); }\n}' : ' {}'}`;
}


