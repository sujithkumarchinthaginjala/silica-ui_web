import { readFileSync, writeFileSync } from 'node:fs';
import ts from 'typescript';

const typeFile = new URL('./types/core.d.ts', import.meta.resolve('silica-ui'));
const source = ts.createSourceFile('core.d.ts', readFileSync(typeFile, 'utf8'), ts.ScriptTarget.Latest, true);
const classes = {};

for (const declaration of source.statements) {
  if (!ts.isClassDeclaration(declaration) || !declaration.name?.text.startsWith('Sil')) continue;
  const members = {};
  for (const member of declaration.members) {
    if (!member.name || !member.type || !ts.isIdentifier(member.name)) continue;
    if (ts.isMethodDeclaration(member)) {
      const parameters = member.parameters.map(parameter => parameter.getText(source)).join(', ');
      members[member.name.text] = { kind: 'method', type: { text: `(${parameters}) => ${member.type.getText(source)}` } };
    } else if (ts.isPropertyDeclaration(member) || ts.isGetAccessorDeclaration(member)) {
      members[member.name.text] = { kind: 'field', type: { text: member.type.getText(source) } };
    }
  }
  classes[declaration.name.text] = members;
}

writeFileSync(new URL('../src/data/catalog-api-types.json', import.meta.url), JSON.stringify(classes, null, 2) + '\n');
