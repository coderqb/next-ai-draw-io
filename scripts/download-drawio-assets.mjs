#!/usr/bin/env node

import {
    cpSync,
    existsSync,
    mkdirSync,
    mkdtempSync,
    rmSync,
} from "node:fs"
import os from "node:os"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"

const __dirname = fileURLToPath(new URL(".", import.meta.url))
const rootDir = path.join(__dirname, "..")

const repoUrl =
    process.env.DRAWIO_REPO_URL ||
    "https://gitcode.com/gh_mirrors/dr/drawio.git"
const tempDir = mkdtempSync(path.join(os.tmpdir(), "drawio-assets-"))
const cloneDir = path.join(tempDir, "drawio")
const sourceDir = path.join(cloneDir, "src", "main", "webapp")
const targetDir = path.join(rootDir, "public", "drawio")

function run(command, args, options = {}) {
    const result = spawnSync(command, args, {
        stdio: "inherit",
        ...options,
    })

    if (result.status !== 0) {
        throw new Error(`Command failed: ${command} ${args.join(" ")}`)
    }
}

try {
    console.log(`[drawio] Downloading assets from ${repoUrl}`)

    run("git", ["clone", "--depth", "1", repoUrl, cloneDir], {
        cwd: rootDir,
    })

    if (!existsSync(sourceDir)) {
        throw new Error(`draw.io webapp directory not found: ${sourceDir}`)
    }

    rmSync(targetDir, { recursive: true, force: true })
    mkdirSync(targetDir, { recursive: true })

    cpSync(sourceDir, targetDir, { recursive: true })

    rmSync(path.join(targetDir, "WEB-INF"), { recursive: true, force: true })
    rmSync(path.join(targetDir, "META-INF"), {
        recursive: true,
        force: true,
    })

    console.log(`[drawio] Assets downloaded to ${targetDir}`)
} finally {
    rmSync(tempDir, { recursive: true, force: true })
}
