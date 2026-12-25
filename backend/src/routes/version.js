const path = require('path');
const { execFileSync } = require('child_process');
const { Router } = require('express');

const router = Router();
const repoRoot = path.join(__dirname, '..', '..', '..');

function git(...args) {
  try {
    return execFileSync('git', args, { cwd: repoRoot, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return null;
  }
}

// Read once at startup: a deploy always restarts the process, so this is the code that is running.
const commit = git('rev-parse', 'HEAD') || process.env.RENDER_GIT_COMMIT || null;
const info = {
  commit,
  shortCommit: commit ? commit.slice(0, 7) : null,
  message: git('log', '-1', '--format=%s'),
  committedAt: git('log', '-1', '--format=%cI'),
  branch: git('rev-parse', '--abbrev-ref', 'HEAD') || process.env.RENDER_GIT_BRANCH || null,
  startedAt: new Date().toISOString(),
};

// GET /api/version - which commit this server is running, to check that a deploy went out
router.get('/', (_req, res) => {
  res.json({ ...info, uptime: Math.round(process.uptime()) });
});

module.exports = router;
