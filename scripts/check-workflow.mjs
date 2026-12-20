import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const files = [
  'README.md', 'PROJECT.md', 'AGENTS.md', '.agents/skills/project-mode/SKILL.md',
  '.github/ISSUE_TEMPLATE/task.md', '.github/pull_request_template.md',
  'docs/agent-workflow.md', 'docs/templates/task.md',
  'docs/templates/decision.md', 'docs/templates/evidence.md'
]
const errors = []
for (const file of files) {
  if (!existsSync(file) || !statSync(file).isFile()) {
    errors.push('Missing file ' + file)
    continue
  }
  const body = readFileSync(file, 'utf8')
  if (!body.trim()) errors.push('Empty file ' + file)
  for (const [, link] of body.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(?:[a-z]+:|#|\/)/i.test(link)) continue
    const target = resolve(dirname(file), link.split('#')[0])
    if (!existsSync(target)) errors.push(file + ' → ' + link)
  }
}
if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else {
  console.log('Checked ' + files.length + ' workflow documents and their relative links.')
}
