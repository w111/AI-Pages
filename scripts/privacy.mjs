import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const git = (...args) => execFileSync('git', args, { maxBuffer: 128 * 1024 * 1024 });
const trusted =
  /^(?:[\w.+-]+@users\.noreply\.github\.com|noreply@github\.com|noreply@anthropic\.com)$/i;
const example = /@(?:example\.(?:com|org|net)|test\.org|email\.com|mail\.com)$/i;

export function check(text, metadata = false) {
  if (
    /(?:^|[^\w])(?:\/(?:Users|home)\/[\w.-]+\/|[a-z]:[\\/]+Users[\\/]+(?![\\/]|Guest\b)|[\w.-]+\.local\b|MacBook-Pro-[\w-]+)/im.test(
      text
    )
  )
    return 'локальный путь или имя компьютера';
  for (const [email] of text.matchAll(/[\w.+-]{1,64}@[\w.-]+\.[a-z]{2,}/gi)) {
    if (!trusted.test(email) && (metadata || !example.test(email)))
      return 'адрес электронной почты';
  }
  if (
    /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----|\b(?:gh[pousr]_|github_pat_|AKIA|sk-)[\w-]{16,}|(?:api[_-]?key|access[_-]?token|secret|password)["' ]*[:=]\s*["'][\w.-]{16,}["']/i.test(
      text
    )
  )
    return 'возможный секрет';
}

function reject(reason) {
  if (!reason) return;
  console.error('Проверка приватности — ' + reason);
  process.exitCode = 1;
}

export function staged() {
  for (const role of ['AUTHOR', 'COMMITTER']) {
    const address = git('var', 'GIT_' + role + '_IDENT')
      .toString()
      .match(/<([^>]+)>/)?.[1];
    if (!trusted.test(address)) reject('настройте GitHub noreply для ' + role);
  }
  const names = git('diff', '--cached', '--diff-filter=ACMRT', '--name-only', '-z')
    .toString()
    .split('\0')
    .filter(Boolean);
  for (const name of names) inspectFile(name);
}

function inspectFile(name) {
  if (
    /(?:^|\/)(?:\.env(?:\..*)?|settings\.local\.json|.*\.(?:pyc|pyo|key|pem|p12))$/i.test(
      name
    )
  ) {
    reject('локальный файл или ключ');
    return;
  }
  reject(check(name));
  const data = git('show', ':' + name);
  if (!data.includes(0)) {
    const issue = check(data.toString());
    if (issue) reject(issue);
  }
}

export function message(path) {
  reject(
    check(
      readFileSync(path, 'utf8')
        .split('\n')
        .filter(line => !line.startsWith('#'))
        .join('\n'),
      true
    )
  );
}
