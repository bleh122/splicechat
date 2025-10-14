#! /usr/bin/env bash

echo "#! /usr/bin/env bash

cd frontend
npm run lint-fix
cd ../backend
npm run lint-fix && exit 0
exit 1
" > .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit