const test = require("node:test");
const assert = require("node:assert/strict");

const validateOrigin = require("../src/middleware/originMiddleware");

const allowedOrigin =
    "https" + "://" + "ajntaskflow" + "." + "duckdns" + "." + "org";

function runMiddleware(method, headers = {}) {
    let nextCalled = false;
    let statusCode = 200;
    let responseBody = null;

    const req = {
        method,
        get: (header) => headers[header]
    };

    const res = {
        status(code) {
            statusCode = code;
            return this;
        },
        json(body) {
            responseBody = body;
            return this;
        }
    };

    validateOrigin(req, res, () => {
        nextCalled = true;
    });

    return { nextCalled, statusCode, responseBody };
}

test("allows requests from the correct origin", () => {
    const result = runMiddleware("POST", {
        Origin: allowedOrigin,
        "Sec-Fetch-Site": "same-origin"
    });

    assert.equal(result.nextCalled, true);
});

test("rejects requests from an incorrect origin", () => {
    const result = runMiddleware("POST", {
        Origin: "https" + "://" + "example" + "." + "com",
        "Sec-Fetch-Site": "same-origin"
    });

    assert.equal(result.statusCode, 403);
    assert.equal(result.nextCalled, false);
});

test("rejects cross-site requests", () => {
    const result = runMiddleware("POST", {
        Origin: allowedOrigin,
        "Sec-Fetch-Site": "cross-site"
    });

    assert.equal(result.statusCode, 403);
    assert.equal(result.nextCalled, false);
});

test("allows GET requests without origin validation", () => {
    const result = runMiddleware("GET", {
        Origin: "https" + "://" + "example" + "." + "com",
        "Sec-Fetch-Site": "cross-site"
    });

    assert.equal(result.nextCalled, true);
});

test("rejects protected requests with a missing origin", () => {
    const result = runMiddleware("POST", {
        "Sec-Fetch-Site": "same-origin"
    });

    assert.equal(result.statusCode, 403);
    assert.equal(result.nextCalled, false);
});
