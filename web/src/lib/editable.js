export function editableMarkdown(element) {
  const inline = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent.replace(/([\\*_\[\]`])/g, '\\$1');
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const text = () => [...node.childNodes].map(inline).join('');
    if (node.dataset.formula) return `${node.dataset.display === 'true' ? '$$' : '$'}${node.dataset.formula}${node.dataset.display === 'true' ? '$$' : '$'}`;
    switch (node.tagName) {
      case 'BR': return '\n';
      case 'B': case 'STRONG': return `**${text()}**`;
      case 'I': case 'EM': return `*${text()}*`;
      case 'S': case 'DEL': return `~~${text()}~~`;
      case 'CODE': return `\`${node.textContent}\``;
      case 'PRE': return `\n\n\`\`\`\n${node.textContent}\n\`\`\`\n\n`;
      case 'A': return `[${text()}](${node.getAttribute('href') || ''})`;
      case 'UL': case 'OL': return '\n\n' + [...node.children].map((child, index) => `${node.tagName === 'OL' ? `${index + 1}.` : '-'} ${[...child.childNodes].map(inline).join('').trim().replace(/\n/g,'\n  ')}`).join('\n') + '\n\n';
      case 'BLOCKQUOTE': return '\n\n' + text().trim().split('\n').map((line) => `> ${line}`).join('\n') + '\n\n';
      case 'HR': return '\n\n---\n\n';
      case 'TABLE': {
        const rows = [...node.querySelectorAll('tr')].map((row) => `| ${[...row.children].map((cell) => [...cell.childNodes].map(inline).join('').trim().replace(/\n/g,' ').replace(/\|/g,'\\|')).join(' | ')} |`);
        if (rows.length) rows.splice(1, 0, `| ${[...node.querySelector('tr').children].map(() => '---').join(' | ')} |`);
        return '\n\n' + rows.join('\n') + '\n\n';
      }
      case 'H1': case 'H2': case 'H3': case 'H4': case 'H5': case 'H6': return `\n\n${'#'.repeat(Number(node.tagName[1]))} ${text()}\n\n`;
      case 'P': case 'DIV': return `\n\n${text()}\n\n`;
      default: return text();
    }
  };
  return [...element.childNodes].map(inline).join('').replace(/\n{3,}/g,'\n\n').trim();
}
