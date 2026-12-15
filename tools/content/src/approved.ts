import { execFileSync } from 'node:child_process';

// Abnahme is the merge to `main` (AK-8): the publishing run reads posts only from that ref, so a
// post in an open PR never exists for it.

export interface ApprovedPost {
  path: string;
  text: string;
  /** Time of the commit that last brought the file to the ref; with `--first-parent` that is the merge. */
  approvedAt: Date;
}

function git(repo: string, args: string[]): string {
  return execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' });
}

/** All post files under `dir` on `ref`, each with the time it was approved. */
export function approvedPosts(repo: string, dir: string, ref: string): ApprovedPost[] {
  const paths = git(repo, ['ls-tree', '-r', '--name-only', ref, '--', dir])
    .split('\n')
    .filter((path) => path.endsWith('.md'));
  return paths.map((path) => ({
    path,
    text: git(repo, ['show', `${ref}:${path}`]),
    approvedAt: new Date(git(repo, ['log', '-1', '--first-parent', '--format=%cI', ref, '--', path]).trim()),
  }));
}
