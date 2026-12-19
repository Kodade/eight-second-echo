import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'

export async function buildOffline(directory) {
  const files = await readdir(directory, { recursive: true, withFileTypes: true })
  const assets = {}
  const paths = files.filter(file => file.isFile())
    .map(file => join(file.parentPath, file.name))
    .sort()
  for (const path of paths) {
    if (path === join(directory, 'sw.js')) continue
    const url = '/' + relative(directory, path).split(sep).map(encodeURIComponent).join('/')
    // Pages redirects /index.html. Precache the canonical URL without following redirects.
    assets[url === '/index.html' ? '/' : url] = 'sha256-' + createHash('sha256').update(await readFile(path)).digest('base64')
  }
  if (!assets['/']) throw new Error('Missing production index.html')

  const worker = await readFile(new URL('./sw.js', import.meta.url), 'utf8')
  const manifest = JSON.stringify(assets, null, 2)
  const version = createHash('sha256').update(manifest).update(worker).digest('hex')
  await writeFile(join(directory, 'sw.js'),
    `const version = "${version}"\nconst assets = ${manifest}\n\n${worker}`)
}

if (import.meta.main) await buildOffline('dist')
