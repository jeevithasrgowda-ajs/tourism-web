import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

process.env.TEST_MODE = '1';
process.env.DB_PATH = join(mkdtempSync(join(tmpdir(), 'slbtp-test-')), 'tourism.db');
process.env.JWT_SECRET = 'test-secret-not-for-prod';
process.env.COOKIE_SECURE = 'false';