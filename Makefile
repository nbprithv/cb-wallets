.PHONY: build test clean start dev

build:
	npx tsc

test:
	npm test

clean:
	rm -rf dist

start:
	npm start

dev: build
	NODE_ENV=development DEBUG=express:* node --watch dist/main.js
