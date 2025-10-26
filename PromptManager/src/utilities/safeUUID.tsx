import crypto from "crypto";
export function safeUUID() {
    return window.crypto.randomUUID();
}