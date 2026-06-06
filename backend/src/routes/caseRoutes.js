const express = require('express');

const {
  DEFAULT_CASE_STATUS,
  isValidCaseStatus,
} = require('../constants/caseStatus');
const { getPool, sql } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

function normalizeCasePayload(body = {}) {
  return {
    title: String(body.title || '').trim(),
    painArea: String(body.painArea || '').trim(),
    symptoms: String(body.symptoms || '').trim(),
    suspectedCondition: String(body.suspectedCondition || '').trim(),
    severity: String(body.severity || '').trim(),
    status: String(body.status || DEFAULT_CASE_STATUS).trim(),
    imageUrl: String(body.imageUrl || '').trim(),
  };
}

function validateCasePayload(payload) {
  const requiredFields = [
    ['title', payload.title],
    ['painArea', payload.painArea],
    ['symptoms', payload.symptoms],
    ['suspectedCondition', payload.suspectedCondition],
    ['severity', payload.severity],
  ];

  const missingField = requiredFields.find(([, value]) => !value);

  if (missingField) {
    return `${missingField[0]} is required.`;
  }

  if (payload.imageUrl && !/^https?:\/\/.+/i.test(payload.imageUrl)) {
    return 'Image URL must start with http:// or https://';
  }

  if (payload.status && !isValidCaseStatus(payload.status)) {
    return 'Please choose a valid case status.';
  }

  return null;
}

function mapCaseRecord(record) {
  return {
    id: record.Id,
    title: record.Title,
    painArea: record.PainArea,
    symptoms: record.Symptoms,
    suspectedCondition: record.SuspectedCondition,
    severity: record.Severity,
    status: record.Status,
    imageUrl: record.ImageUrl,
    createdByUserId: record.CreatedByUserId,
    submittedBy: record.SubmittedBy,
    submitterEmail: record.SubmitterEmail,
    createdAt: record.CreatedAt,
    updatedAt: record.UpdatedAt,
  };
}

async function fetchCaseById(id) {
  const pool = getPool();
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query(`
      SELECT
        c.Id,
        c.Title,
        c.PainArea,
        c.Symptoms,
        c.SuspectedCondition,
        c.Severity,
        c.Status,
        c.ImageUrl,
        c.CreatedByUserId,
        c.CreatedAt,
        c.UpdatedAt,
        u.Name AS SubmittedBy,
        u.Email AS SubmitterEmail
      FROM dbo.OrthopedicCases c
      INNER JOIN dbo.Users u ON u.Id = c.CreatedByUserId
      WHERE c.Id = @id
    `);

  return result.recordset[0] ? mapCaseRecord(result.recordset[0]) : null;
}

router.use(authenticateToken);

router.get('/', async (_req, res) => {
  try {
    const pool = getPool();
    const result = await pool.request().query(`
      SELECT
        c.Id,
        c.Title,
        c.PainArea,
        c.Symptoms,
        c.SuspectedCondition,
        c.Severity,
        c.Status,
        c.ImageUrl,
        c.CreatedByUserId,
        c.CreatedAt,
        c.UpdatedAt,
        u.Name AS SubmittedBy,
        u.Email AS SubmitterEmail
      FROM dbo.OrthopedicCases c
      INNER JOIN dbo.Users u ON u.Id = c.CreatedByUserId
      ORDER BY c.CreatedAt DESC
    `);

    return res.json(result.recordset.map(mapCaseRecord));
  } catch (error) {
    console.error('Fetch cases error:', error);
    return res.status(500).json({
      message: 'Unable to load orthopedic cases.',
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const caseItem = await fetchCaseById(Number(req.params.id));

    if (!caseItem) {
      return res.status(404).json({
        message: 'Orthopedic case not found.',
      });
    }

    return res.json(caseItem);
  } catch (error) {
    console.error('Fetch case error:', error);
    return res.status(500).json({
      message: 'Unable to load this orthopedic case.',
    });
  }
});

router.post('/', async (req, res) => {
  const payload = {
    ...normalizeCasePayload(req.body),
    status: DEFAULT_CASE_STATUS,
  };
  const validationError = validateCasePayload(payload);

  if (validationError) {
    return res.status(400).json({
      message: validationError,
    });
  }

  try {
    const pool = getPool();
    const insertResult = await pool
      .request()
      .input('title', sql.NVarChar(150), payload.title)
      .input('painArea', sql.NVarChar(100), payload.painArea)
      .input('symptoms', sql.NVarChar(sql.MAX), payload.symptoms)
      .input(
        'suspectedCondition',
        sql.NVarChar(150),
        payload.suspectedCondition,
      )
      .input('severity', sql.NVarChar(50), payload.severity)
      .input('status', sql.NVarChar(50), DEFAULT_CASE_STATUS)
      .input('imageUrl', sql.NVarChar(500), payload.imageUrl || null)
      .input('createdByUserId', sql.Int, req.user.userId)
      .query(`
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
        OUTPUT INSERTED.Id
        VALUES (
          @title,
          @painArea,
          @symptoms,
          @suspectedCondition,
          @severity,
          @status,
          @imageUrl,
          @createdByUserId
        )
      `);

    const createdCase = await fetchCaseById(insertResult.recordset[0].Id);

    return res.status(201).json({
      message: 'Orthopedic case submitted successfully.',
      case: createdCase,
    });
  } catch (error) {
    console.error('Create case error:', error);
    return res.status(500).json({
      message: 'Unable to submit orthopedic case.',
    });
  }
});

router.put('/:id', async (req, res) => {
  const caseId = Number(req.params.id);
  const payload = normalizeCasePayload(req.body);
  const validationError = validateCasePayload(payload);

  if (validationError) {
    return res.status(400).json({
      message: validationError,
    });
  }

  try {
    const currentCase = await fetchCaseById(caseId);

    if (!currentCase) {
      return res.status(404).json({
        message: 'Orthopedic case not found.',
      });
    }

    if (currentCase.createdByUserId !== req.user.userId) {
      return res.status(403).json({
        message: 'You can only edit cases that you submitted.',
      });
    }

    const pool = getPool();
    await pool
      .request()
      .input('id', sql.Int, caseId)
      .input('title', sql.NVarChar(150), payload.title)
      .input('painArea', sql.NVarChar(100), payload.painArea)
      .input('symptoms', sql.NVarChar(sql.MAX), payload.symptoms)
      .input(
        'suspectedCondition',
        sql.NVarChar(150),
        payload.suspectedCondition,
      )
      .input('severity', sql.NVarChar(50), payload.severity)
      .input('status', sql.NVarChar(50), payload.status)
      .input('imageUrl', sql.NVarChar(500), payload.imageUrl || null)
      .query(`
        UPDATE dbo.OrthopedicCases
        SET
          Title = @title,
          PainArea = @painArea,
          Symptoms = @symptoms,
          SuspectedCondition = @suspectedCondition,
          Severity = @severity,
          Status = @status,
          ImageUrl = @imageUrl,
          UpdatedAt = SYSUTCDATETIME()
        WHERE Id = @id
      `);

    const updatedCase = await fetchCaseById(caseId);

    return res.json({
      message: 'Orthopedic case updated successfully.',
      case: updatedCase,
    });
  } catch (error) {
    console.error('Update case error:', error);
    return res.status(500).json({
      message: 'Unable to update orthopedic case.',
    });
  }
});

router.delete('/:id', async (req, res) => {
  const caseId = Number(req.params.id);

  try {
    const currentCase = await fetchCaseById(caseId);

    if (!currentCase) {
      return res.status(404).json({
        message: 'Orthopedic case not found.',
      });
    }

    if (currentCase.createdByUserId !== req.user.userId) {
      return res.status(403).json({
        message: 'You can only delete cases that you submitted.',
      });
    }

    const pool = getPool();
    await pool
      .request()
      .input('id', sql.Int, caseId)
      .query(`
        DELETE FROM dbo.OrthopedicCases
        WHERE Id = @id
      `);

    return res.json({
      message: 'Orthopedic case deleted successfully.',
    });
  } catch (error) {
    console.error('Delete case error:', error);
    return res.status(500).json({
      message: 'Unable to delete orthopedic case.',
    });
  }
});

module.exports = router;
