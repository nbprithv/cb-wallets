.PHONY: build test clean

build:
	npx tsc

test:
	npm test

clean:
	rm -rf dist
