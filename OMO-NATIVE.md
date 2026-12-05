# OmO maintenance branch

`omo-native` tracks the Powerline version used by OmO, starting from upstream `v0.22.0`. The fork's `main` is kept separate for upstream synchronization. This branch keeps the package name and upstream version; the consumer configuration pins a Git commit rather than publishing a competing npm package.

OmO stores transcript bodies on disk. Await its session reads in commands, keep the footer renderer synchronous by caching asynchronous results, and never let optional vibe status block file or session tools. The theme and settings lookup also honors `OMO_CODING_AGENT_DIR`.

Before changing the consumer pin, run `npm ci --ignore-scripts`, `npm run typecheck`, and `npm test`, then smoke-test OmO startup, the footer, and tool dispatch. Install the Git pin **instead of** the npm package; enabling both registers the extension twice.
