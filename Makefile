.PHONY: build test clean start

build:
	npx tsc

test:
	npm test

clean:
	rm -rf dist

start:
	npm start
