#! /usr/bin/env bash

###############################################################################
# Setup Pre-Commit Hook
#
# Configures a Git pre-commit hook that automatically runs linting and tests
# before each commit to ensure code quality and prevent broken commits.
#
# Usage: bash git_scripts/setup_pre_commit.sh
#
# The hook will:
# - Run ESLint auto-fix on frontend code
# - Run ESLint auto-fix on backend code
# - Execute backend test suite
# - Prevent commit if any step fails
###############################################################################

cat > .git/hooks/pre-commit << 'EOF'
#! /usr/bin/env bash

set -e

echo "Running frontend lint-fix..."
cd frontend
npm run lint-fix

echo "Running backend lint-fix..."
cd ../backend
npm run lint-fix

echo "Running backend tests..."
npm test

echo "Pre-commit checks passed."
EOF

chmod +x .git/hooks/pre-commit