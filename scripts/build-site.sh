#!/bin/sh
# Builds the Vercel output: the static app at /, the tester sign-up at /try/ with its privacy page,
# and the design system Storybook at /design-system/.
set -e
rm -rf site
mkdir -p site
cp index.html manifest.webmanifest config.js data.js i18n.js badges.js app.js tokens.css styles.css site/
cp -R assets vendor try privacy landing site/
cd design-system
npm run build-storybook -- --quiet --output-dir ../site/design-system
cd ..
# The public pages import design system components and CSS straight from source.
mkdir -p site/design-system/src/components site/design-system/dist
cp design-system/src/base.css design-system/src/i18n.js site/design-system/src/
cp design-system/dist/tokens.css site/design-system/dist/
find design-system/src/components -name '*.css' -o -name '*.js' ! -name '*.stories.js' ! -name '*.specs.js' | xargs -I{} cp {} site/design-system/src/components/
