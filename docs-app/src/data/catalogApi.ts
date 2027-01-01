import metadata from 'silica-ui/custom-elements.json';
import actionSource from './previewActions.js?raw';
import typedActionSource from './previewActions.ts?raw';
import publishedTypes from './catalog-api-types.json';
import publishedReactProps from './catalog-react-props.json';
import publishedEventTypes from './catalog-event-types.json';
import type { CatalogComponent } from './catalog';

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
const reactProps: Record<string, Record<string, string>> = publishedReactProps;
const eventTypes: Record<string, Omit<ApiEntry, 'name'>> = publishedEventTypes;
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
    const attributes = declaration.attributes.map(attribute => {
      if (declaration.tagName === 'sil-dialog-view') {
        if (attribute.name === 'name') return { ...attribute, type: { text: 'string' }, description: 'Identifies the view selected by the parent dialog.' };
        if (attribute.name === 'active') return { ...attribute, type: { text: 'boolean' }, description: 'Marks the currently visible view.' };
      }
      if (declaration.tagName === 'sil-toast' && attribute.name === 'inline') return { ...attribute, type: { text: 'boolean' }, description: 'Renders the toast in the document flow.' };
      return attribute;
    });
    const events = new Map(declaration.events.map(event => [event.name, { ...event, ...eventTypes[event.name] }]));
    // Some controls dispatch dynamically named events that the manifest cannot extract.
    for (const prop of Object.keys(reactProps[declaration.name] ?? {})) {
      if (!prop.startsWith('onSil')) continue;
      const name = prop.slice(2).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
      if (eventTypes[name] && !events.has(name)) events.set(name, { name, ...eventTypes[name] });
    }
    return {
      ...declaration,
      members: [...members.values()],
      events: [...events.values()],
      attributes: attributes.map(attribute => ({
        ...attribute,
        type: attribute.type ?? declared[camelCase(attribute.name)]?.type,
      })),
    };
  });
}

export type Framework = 'HTML / JS' | 'React' | 'Vue' | 'Angular';
export const FRAMEWORKS: Framework[] = ['HTML / JS', 'React', 'Vue', 'Angular'];

const actionCode = actionSource.replace(/^\/\/ Generated[^\n]*\n/, '').replace(/^export /m, '').trim();
const typedActionCode = typedActionSource.replace(/^export /m, '').trim();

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

function escapeText(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\{/g, '&#123;').replace(/\}/g, '&#125;');
}

function escapeAttribute(value: string) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatMarkup(markup: string, framework: 'React' | 'Vue') {
  const root = getElements(markup);
  const format = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return escapeText(node.textContent ?? '');
    if (!(node instanceof Element)) return '';
    const api = tags.get(node.localName);
    const tag = api?.declaration.name ?? node.localName;
    const attributes = Array.from(node.attributes).map(attr => {
      const { value } = attr;
      const name = attr.name;
      const isData = name.startsWith('data-') || name.startsWith('aria-');
      const typedProp = api ? reactProps[tag]?.[camelCase(name)] : undefined;
      const prop = name === 'class' ? (framework === 'React' ? 'className' : 'class') :
        (isData ? name : framework === 'React' ? (api && !typedProp ? name : camelCase(name)) : name);
      if (framework === 'React' && name === 'style' && node instanceof HTMLElement) {
        const styles = Object.fromEntries(Array.from(node.style).map(property => [
          property.startsWith('--') ? property : camelCase(property),
          node.style.getPropertyValue(property),
        ]));
        return `style={${JSON.stringify(styles)}${Object.keys(styles).some(key => key.startsWith('--')) ? ' as CSSProperties' : ''}}`;
      }
      if (value === '' && !isData) {
        // Preserve presence-only attributes not exposed as typed wrapper props.
        if (api && !typedProp) return framework === 'React' ? `{...{ ${JSON.stringify(name)}: "" }}` : `${name}=""`;
        return framework === 'React' ? prop : `:${prop}="true"`;
      }
      if (typedProp && /\bnumber\b/.test(typedProp) && value.trim() !== '' && Number.isFinite(Number(value))) {
        return framework === 'React' ? `${prop}={${Number(value)}}` : `:${prop}="${Number(value)}"`;
      }
      if (typedProp && /\bboolean\b/.test(typedProp) && /^(true|false)$/.test(value)) {
        return framework === 'React' ? `${prop}={${value}}` : `:${prop}="${value}"`;
      }
      if (typedProp && /^[\[{]/.test(value) && !/^(string|'.*')$/.test(typedProp)) {
        try {
          const json = JSON.stringify(JSON.parse(value));
          return framework === 'React' ? `${prop}={${json}}` : `:${prop}="${escapeAttribute(json)}"`;
        } catch { /* The value is a literal string. */ }
      }
      if (framework === 'React' && value.includes('\n')) {
        return `${prop}={${JSON.stringify(value)}}`;
      }
      return `${prop}="${escapeAttribute(value)}"`;
    });
    const children = Array.from(node.childNodes).map(format).join('');
    const opening = `<${tag}${attributes.length ? ' ' + attributes.join(' ') : ''}`;
    return children ? `${opening}>${children}</${tag}>` : `${opening} />`;
  };
  return Array.from(root.childNodes).map(format).join('');
}

const indent = (code: string, amount = 2) => code.split('\n').map(line => ' '.repeat(amount) + line).join('\n');

const INLINE_PREVIEW_TAGS = new Set([
  'sil-button',
  'sil-badge',
  'sil-icon',
  'sil-avatar',
  'sil-avatar-group',
  'sil-kbd',
  'sil-switch',
  'sil-checkbox',
  'sil-copy-button',
  'sil-loader',
  'sil-tooltip',
  'sil-popover',
  'sil-theme-switch',
  'sil-pagination',
  'sil-menu',
  'sil-breadcrumb',
]);

function containerLayoutClass(markup: string): string {
  if (typeof DOMParser === 'undefined') return 'sil-stack sil-gap-3';
  const root = new DOMParser().parseFromString(`<div>${markup}</div>`, 'text/html').body.firstElementChild;
  if (!root) return 'sil-stack sil-gap-3';
  const elements = Array.from(root.children);
  if (elements.length === 1 && elements[0].classList.length > 0) {
    const cls = elements[0].className;
    if (/\bsil-(panel|card-matte|card-raised|stack|grid|row|split)\b/.test(cls)) {
      return 'sil-w-full';
    }
  }
  const allInline = elements.length > 0 && elements.every(el => INLINE_PREVIEW_TAGS.has(el.localName));
  return allInline ? 'sil-row sil-gap-3' : 'sil-stack sil-gap-3';
}

export function usageCode(markup: string, framework: Framework) {
  const themeSetup = markup.includes('<sil-theme-switch')
    ? `import { setupTheme } from 'silica-ui';\n\n// Run once in the browser entry point.\nsetupTheme({ default: 'system', storageKey: 'my-app:theme' });`
    : '';
  const stylesImport = "import 'silica-ui/all.css';" + (themeSetup ? '\n' + themeSetup : '');
  const layoutClass = containerLayoutClass(markup);
  const registration = registrationsFor(markup).map(id => `import 'silica-ui/register/${id}';`).join('\n');
  const wrappers = wrappersFor(markup).join(', ');
  const interactive = markup.includes('data-preview-action') || markup.includes('data-preview-form');
  if (framework === 'HTML / JS') {
    return `<div id="example" class="${layoutClass}">
${indent(markup)}
</div>

<script type="module">
${indent(stylesImport)}
${indent(registration)}

${interactive ? '\n\n' + indent(actionCode) + '\n\n  bindActions(document.getElementById("example"));' : ''}
</script>`;
  }
  if (framework === 'React') {
    const reactMarkup = formatMarkup(markup, 'React');
    return `${interactive ? "import { useEffect, useRef } from 'react';\n" : ''}${reactMarkup.includes('as CSSProperties') ? "import type { CSSProperties } from 'react';\n" : ''}${wrappers ? `import { ${wrappers} } from 'silica-ui/react';\n` : ''}${stylesImport}
${interactive ? '\n' + typedActionCode + '\n' : ''}


export default function Example() {
${interactive ? '  const root = useRef<HTMLDivElement>(null);\n  useEffect(() => bindActions(root.current), []);\n\n' : ''}  return (
    <div className="${layoutClass}"${interactive ? ' ref={root}' : ''}>
${indent(reactMarkup, 6)}
    </div>
  );
}`;
  }
  if (framework === 'Vue') {
    return `<script setup>
${interactive ? "import { onMounted, onBeforeUnmount, ref } from 'vue';\n" : ''}${wrappers ? `import { ${wrappers} } from 'silica-ui/vue';\n` : ''}${stylesImport}

${interactive ? '\n\n' + actionCode + '\n\nconst root = ref(null);\nlet cleanup;\nonMounted(() => { cleanup = bindActions(root.value); });\nonBeforeUnmount(() => cleanup?.());' : ''}
</script>

<template>
  <div class="${layoutClass}"${interactive ? ' ref="root"' : ''}>
${indent(formatMarkup(markup, 'Vue'), 4)}
  </div>
</template>`;
  }
  const angularMarkup = markup.replace(/@/g, '&#64;').replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
  return `import { Component, CUSTOM_ELEMENTS_SCHEMA${interactive ? ', ElementRef, AfterViewInit, OnDestroy' : ''} } from '@angular/core';
// Add @import 'silica-ui/all.css'; to your global styles.css.
${registration}${themeSetup ? '\n' + themeSetup : ''}
${interactive ? '\n' + typedActionCode + '\n' : ''}


@Component({
  selector: 'app-example',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`
    <div class="${layoutClass}">
${indent(angularMarkup, 6)}
    </div>
  \`,
})
export class ExampleComponent${interactive ? ' implements AfterViewInit, OnDestroy {\n  private cleanup?: () => void;\n  constructor(private host: ElementRef<HTMLElement>) {}\n  ngAfterViewInit() { this.cleanup = bindActions(this.host.nativeElement); }\n  ngOnDestroy() { this.cleanup?.(); }\n}' : ' {}'}`;
}


