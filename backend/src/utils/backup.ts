import { exec } from "child_process";
import { promisify } from "util";
import { logger } from "./logger";
import * as path from "path";
import * as fs from "fs/promises";

const execAsync = promisify(exec);

const BACKUP_DIR = "C:\\Users\\orhan\\OneDrive\\Masaüstü\\yedek";
const CODE_BACKUP_DIR = "C:\\Users\\orhan\\OneDrive\\Masaüstü\\canadawork";

/**
 * Veritabanı yedeğini al
 */
export async function backupDatabase(): Promise<string | null> {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const backupFileName = `canadawork_db_${timestamp}.dump`;
    const backupPath = path.join(BACKUP_DIR, backupFileName);

    // Yedek dizinini oluştur
    await fs.mkdir(BACKUP_DIR, { recursive: true });

    // PostgreSQL dump komutu
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) {
      logger.error("DATABASE_URL environment variable not set");
      return null;
    }

    // DATABASE_URL'den bilgileri parse et
    // Format: postgresql://user:password@host:port/database
    const urlMatch = dbUrl.match(/postgresql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)/);
    if (!urlMatch) {
      logger.error("Invalid DATABASE_URL format");
      return null;
    }

    const [, user, password, host, port, database] = urlMatch;

    // pg_dump komutunu çalıştır
    const pgDumpPath = "pg_dump"; // PATH'te olmalı
    const command = `"${pgDumpPath}" -h ${host} -p ${port} -U ${user} -d ${database} -F c -f "${backupPath}"`;
    
    // Password'i environment variable olarak geç
    process.env.PGPASSWORD = password;

    try {
      const { stdout, stderr } = await execAsync(command, {
        maxBuffer: 10 * 1024 * 1024, // 10MB
      });

      if (stderr && !stderr.includes("password")) {
        logger.warn("pg_dump stderr:", stderr);
      }

      logger.info(`Database backup created: ${backupPath}`);
      return backupPath;
    } catch (error) {
      logger.error("Database backup failed:", error);
      return null;
    } finally {
      delete process.env.PGPASSWORD;
    }
  } catch (error) {
    logger.error("Backup error:", error);
    return null;
  }
}

/**
 * Kod yedeğini al
 */
export async function backupCode(): Promise<string | null> {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const backupDirName = `canadawork_backup_${timestamp}`;
    const backupPath = path.join(BACKUP_DIR, backupDirName);

    // Yedek dizinini oluştur
    await fs.mkdir(backupPath, { recursive: true });

    // Kaynak dizin
    const sourcePath = path.join(CODE_BACKUP_DIR, "armut_code_2025-11-16_13-22-03"); // Note: This is the actual directory name, keep as is for path resolution

    // Windows'ta xcopy veya robocopy kullan
    const command = `robocopy "${sourcePath}" "${path.join(backupPath, "canadawork_code")}" /E /XD node_modules .git dist /NFL /NDL /NJH /NJS`;

    try {
      const { stdout, stderr } = await execAsync(command, {
        maxBuffer: 10 * 1024 * 1024,
      });

      // robocopy exit code 0-7 başarılı sayılır
      logger.info(`Code backup created: ${backupPath}`);
      return backupPath;
    } catch (error: any) {
      // robocopy exit code'u error olarak dönebilir ama başarılı olabilir
      if (error.code && error.code <= 7) {
        logger.info(`Code backup created: ${backupPath}`);
        return backupPath;
      }
      logger.error("Code backup failed:", error);
      return null;
    }
  } catch (error) {
    logger.error("Code backup error:", error);
    return null;
  }
}

/**
 * Hem veritabanı hem kod yedeğini al
 */
export async function createFullBackup(): Promise<{ dbBackup: string | null; codeBackup: string | null }> {
  logger.info("Starting full backup...");
  
  const [dbBackup, codeBackup] = await Promise.all([
    backupDatabase(),
    backupCode(),
  ]);

  logger.info("Full backup completed", { dbBackup, codeBackup });
  
  return { dbBackup, codeBackup };
}


