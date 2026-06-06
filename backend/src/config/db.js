const sql = require('mssql');

const databaseName = process.env.DB_NAME || 'OrthoClinicDB';
const demoPasswordHash =
  '$2b$10$.ZXlbmPy.ap5i2M977RysukKLT4YhyVRBk3guwG1BmZE6dRf26kiC';

const baseConfig = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || 'YourStrong!Passw0rd',
  server: process.env.DB_SERVER || 'localhost',
  port: Number(process.env.DB_PORT || 1433),
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

let appPool;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function connectWithRetry(database) {
  const retries = Number(process.env.DB_CONNECT_RETRIES || 30);
  const delayMs = Number(process.env.DB_CONNECT_RETRY_DELAY_MS || 5000);

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    const pool = new sql.ConnectionPool({
      ...baseConfig,
      database,
    });

    try {
      return await pool.connect();
    } catch (error) {
      await pool.close().catch(() => {});

      if (attempt === retries) {
        throw error;
      }

      console.warn(
        `Database connection attempt ${attempt}/${retries} failed: ${error.message}`,
      );
      await wait(delayMs);
    }
  }

  throw new Error('Unable to connect to SQL Server.');
}

async function ensureDatabaseExists() {
  const masterPool = await connectWithRetry('master');

  try {
    await masterPool
      .request()
      .input('dbName', sql.NVarChar, databaseName)
      .query(`
        IF DB_ID(@dbName) IS NULL
        BEGIN
          DECLARE @statement NVARCHAR(MAX) = N'CREATE DATABASE [' + REPLACE(@dbName, ']', ']]') + N']';
          EXEC(@statement);
        END
      `);
  } finally {
    await masterPool.close();
  }
}

async function ensureSchema() {
  await appPool.request().query(`
    IF OBJECT_ID('dbo.Users', 'U') IS NULL
    BEGIN
      CREATE TABLE dbo.Users (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Name NVARCHAR(120) NOT NULL,
        Email NVARCHAR(150) NOT NULL UNIQUE,
        PasswordHash NVARCHAR(255) NOT NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
      );
    END;

    IF OBJECT_ID('dbo.OrthopedicCases', 'U') IS NULL
    BEGIN
      CREATE TABLE dbo.OrthopedicCases (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Title NVARCHAR(150) NOT NULL,
        PainArea NVARCHAR(100) NOT NULL,
        Symptoms NVARCHAR(MAX) NOT NULL,
        SuspectedCondition NVARCHAR(150) NOT NULL,
        Severity NVARCHAR(50) NOT NULL,
        Status NVARCHAR(50) NOT NULL DEFAULT 'Pending Review',
        ImageUrl NVARCHAR(500) NULL,
        CreatedByUserId INT NOT NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT FK_OrthopedicCases_Users
          FOREIGN KEY (CreatedByUserId) REFERENCES dbo.Users(Id)
      );
    END;
  `);

  await appPool
    .request()
    .input('demoName', sql.NVarChar(120), 'Demo Patient')
    .input('demoEmail', sql.NVarChar(150), 'demo@orthocare.local')
    .input('demoPasswordHash', sql.NVarChar(255), demoPasswordHash)
    .query(`
      IF NOT EXISTS (SELECT 1 FROM dbo.Users WHERE Email = @demoEmail)
      BEGIN
        INSERT INTO dbo.Users (Name, Email, PasswordHash)
        VALUES (@demoName, @demoEmail, @demoPasswordHash);
      END;
    `);

  await appPool.request().query(`
    DECLARE @DemoUserId INT = (SELECT TOP 1 Id FROM dbo.Users WHERE Email = 'demo@orthocare.local');

    IF NOT EXISTS (
      SELECT 1
      FROM dbo.OrthopedicCases
      WHERE Title = 'Persistent Knee Pain While Running'
    )
    BEGIN
      INSERT INTO dbo.OrthopedicCases (
        Title,
        PainArea,
        Symptoms,
        SuspectedCondition,
        Severity,
        Status,
        ImageUrl,
        CreatedByUserId
      )
      VALUES (
        'Persistent Knee Pain While Running',
        'Right knee',
        'Sharp pain around the kneecap after 15 minutes of running, mild swelling, and stiffness the next morning.',
        'Patellofemoral pain syndrome',
        'Moderate',
        'Pending Review',
        'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80',
        @DemoUserId
      );
    END;

    IF NOT EXISTS (
      SELECT 1
      FROM dbo.OrthopedicCases
      WHERE Title = 'Lower Back Pain After Lifting Boxes'
    )
    BEGIN
      INSERT INTO dbo.OrthopedicCases (
        Title,
        PainArea,
        Symptoms,
        SuspectedCondition,
        Severity,
        Status,
        ImageUrl,
        CreatedByUserId
      )
      VALUES (
        'Lower Back Pain After Lifting Boxes',
        'Lower back',
        'Pain radiates when bending forward, muscle tightness, and difficulty standing up straight after long shifts.',
        'Lumbar strain',
        'Severe',
        'Doctor Reviewing',
        'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=900&q=80',
        @DemoUserId
      );
    END;

    IF NOT EXISTS (
      SELECT 1
      FROM dbo.OrthopedicCases
      WHERE Title = 'Ankle Sprain After Football Match'
    )
    BEGIN
      INSERT INTO dbo.OrthopedicCases (
        Title,
        PainArea,
        Symptoms,
        SuspectedCondition,
        Severity,
        Status,
        ImageUrl,
        CreatedByUserId
      )
      VALUES (
        'Ankle Sprain After Football Match',
        'Right ankle',
        'Swelling on the outer ankle, pain when walking, and bruising after twisting during a match.',
        'Lateral ankle sprain',
        'Moderate',
        'Referred',
        'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
        @DemoUserId
      );
    END;
  `);
}

async function initializeDatabase() {
  await ensureDatabaseExists();
  appPool = await connectWithRetry(databaseName);
  await ensureSchema();
  return appPool;
}

function getPool() {
  if (!appPool) {
    throw new Error('Database pool has not been initialized yet.');
  }

  return appPool;
}

module.exports = {
  sql,
  initializeDatabase,
  getPool,
};
