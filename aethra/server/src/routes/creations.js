import { Router } from 'express';
import { query, queryOne } from '../db/pool.js';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler, notFound } from '../utils/errors.js';
import { escapeLike, pagination } from '../utils/sql.js';

const router = Router();
router.use(authenticate);

const mapCreation = (row) => ({
  id: row.id,
  imageId: row.image_id,
  title: row.title,
  notes: row.notes,
  isFavourite: Boolean(row.is_favourite),
  createdAt: row.created_at,
  prompt: row.prompt,
  style: row.style,
  aspectRatio: row.aspect_ratio,
  mimeType: row.mime_type,
  status: row.status,
  fileUrl: `/api/images/${row.image_id}/file`,
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const search = String(req.query.search || '').trim().slice(0, 120);
    const pattern = `%${escapeLike(search)}%`;
    const favouritesOnly = ['true', '1', 'yes'].includes(String(req.query.favourite || '').toLowerCase());
    const { limit, page, offset } = pagination(req.query, { limit: 30 });
    const where = `sc.user_id = ?
      AND (? = '' OR sc.title LIKE ? ESCAPE '!' OR gi.prompt LIKE ? ESCAPE '!' OR gi.style LIKE ? ESCAPE '!')
      ${favouritesOnly ? 'AND sc.is_favourite = 1' : ''}`;
    const params = [req.user.id, search, pattern, pattern, pattern];

    const [rows, count] = await Promise.all([
      query(
        `SELECT sc.*, gi.prompt, gi.style, gi.aspect_ratio, gi.mime_type, gi.status
         FROM saved_creations sc
         JOIN generated_images gi ON gi.id = sc.image_id
         WHERE ${where}
         ORDER BY sc.created_at DESC, sc.id DESC
         LIMIT ${limit} OFFSET ${offset}`,
        params,
      ),
      queryOne(
        `SELECT COUNT(*) AS total
         FROM saved_creations sc
         JOIN generated_images gi ON gi.id = sc.image_id
         WHERE ${where}`,
        params,
      ),
    ]);
    const total = Number(count?.total || 0);
    res.json({
      creations: rows.map(mapCreation),
      total,
      page,
      limit,
      hasMore: offset + rows.length < total,
    });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const row = await queryOne(
      `SELECT sc.*, gi.prompt, gi.style, gi.aspect_ratio, gi.mime_type, gi.status
       FROM saved_creations sc
       JOIN generated_images gi ON gi.id = sc.image_id
       WHERE sc.id = ? AND sc.user_id = ?`,
      [req.params.id, req.user.id],
    );
    if (!row) throw notFound('Creation not found.', 'CREATION_NOT_FOUND');
    res.json({ creation: mapCreation(row) });
  }),
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const creation = await queryOne('SELECT id FROM saved_creations WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!creation) throw notFound('Creation not found.', 'CREATION_NOT_FOUND');

    const title = req.body?.title?.trim().slice(0, 180);
    const notes = req.body?.notes?.trim().slice(0, 2000);
    const favourite = req.body?.isFavourite;

    await query(
      `UPDATE saved_creations
       SET title = COALESCE(?, title), notes = COALESCE(?, notes), is_favourite = COALESCE(?, is_favourite)
       WHERE id = ?`,
      [title || null, notes === '' ? null : notes || null, typeof favourite === 'boolean' ? Number(favourite) : null, creation.id],
    );

    const updated = await queryOne(
      `SELECT sc.*, gi.prompt, gi.style, gi.aspect_ratio, gi.mime_type, gi.status
       FROM saved_creations sc JOIN generated_images gi ON gi.id = sc.image_id WHERE sc.id = ?`,
      [creation.id],
    );
    res.json({ creation: mapCreation(updated) });
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const creation = await queryOne('SELECT id FROM saved_creations WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!creation) throw notFound('Creation not found.', 'CREATION_NOT_FOUND');
    await query('DELETE FROM saved_creations WHERE id = ?', [creation.id]);
    res.json({ message: 'Removed from your creations.' });
  }),
);

export default router;
