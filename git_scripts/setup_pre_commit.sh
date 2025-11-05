#! /usr/bin/env bash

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