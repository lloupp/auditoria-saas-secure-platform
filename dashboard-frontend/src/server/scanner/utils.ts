import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs/promises";
import path from "path";
import os from "os";

const execAsync = promisify(exec);

/**
 * Creates a unique temporary directory for a specific audit job.
 */
export async function createTempDir(jobId: number): Promise<string> {
  const baseDir = path.join(os.tmpdir(), "auditoria-saas");
  const jobDir = path.join(baseDir, `job-${jobId}-${Date.now()}`);
  
  await fs.mkdir(jobDir, { recursive: true });
  return jobDir;
}

/**
 * Removes a directory and all its contents recursively.
 */
export async function cleanupDir(dirPath: string): Promise<void> {
  try {
    await fs.rm(dirPath, { recursive: true, force: true });
  } catch (error) {
    console.error(`[ScannerUtils] Failed to cleanup ${dirPath}:`, error);
  }
}

/**
 * Clones a git repository into a target directory.
 */
export async function cloneRepo(repoUrl: string, targetDir: string): Promise<boolean> {
  try {
    // Basic validation to prevent command injection
    if (!repoUrl.startsWith("http") && !repoUrl.startsWith("git@")) {
      throw new Error("Invalid repository URL format.");
    }

    // Shallow clone for performance
    await execAsync(`git clone --depth 1 "${repoUrl}" "${targetDir}"`, {
      timeout: 60000, // 60s timeout
    });
    return true;
  } catch (error) {
    console.error(`[ScannerUtils] Git clone failed for ${repoUrl}:`, error);
    return false;
  }
}

/**
 * Placeholder for future Semgrep execution.
 */
export async function runSemgrep(dirPath: string): Promise<any[]> {
  // Since semgrep is not installed, we would usually run:
  // const { stdout } = await execAsync(`semgrep scan --json "${dirPath}"`);
  // return JSON.parse(stdout).results;
  
  return []; // Empty for now, handled by simulator
}
