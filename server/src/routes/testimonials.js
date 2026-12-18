const express = require('express');
const router = express.Router();
const { Testimonial, withId } = require('../models');
const { requireAdmin, getSessionFromRequest } = require('../middleware/requireAuth');
const { sendError } = require('../utils/httpError');

function mapTestimonial(doc) {
  const t = withId(doc);
  const raw = doc?._doc || t;
  // Prefer current camelCase schema; fall back to legacy snake_case docs.
  const authorName = t.authorName || raw.authorName || raw.author_name || '';
  const authorTitle = t.authorTitle || raw.authorTitle || raw.author_title || '';
  const authorImageUrl =
    t.authorImageUrl || raw.authorImageUrl || raw.author_image_url || '';
  const isFeatured = t.isFeatured ?? raw.isFeatured ?? raw.is_featured ?? false;
  const isPublished = t.isPublished ?? raw.isPublished ?? raw.is_published ?? true;
  return {
    ...t,
    author_name: authorName,
    author_title: authorTitle,
    author_image_url: authorImageUrl,
    is_featured: isFeatured,
    is_published: isPublished,
    created_at: t.createdAt || raw.created_at,
    updated_at: t.updatedAt || raw.updated_at,
  };
}

function isAdminSession(session) {
  return session?.user?.role === 'admin';
}

router.get('/', async (req, res) => {
  try {
    const session = await getSessionFromRequest(req);
    // Public: treat missing publish flags as published (schema default),
    // and include legacy snake_case docs. Exclude only explicit false.
    const filter = isAdminSession(session)
      ? {}
      : {
          $nor: [{ isPublished: false }, { is_published: false }],
        };
    const testimonials = await Testimonial.find(filter).sort({
      isFeatured: -1,
      createdAt: -1,
    });
    res.json(testimonials.map(mapTestimonial));
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const body = req.body;
    const created = await Testimonial.create({
      authorName: body.author_name || body.authorName,
      authorTitle: body.author_title || body.authorTitle || '',
      authorImageUrl: body.author_image_url || body.authorImageUrl || '',
      content: body.content,
      rating: body.rating || 5,
      isFeatured: body.is_featured ?? body.isFeatured ?? false,
      isPublished: body.is_published ?? body.isPublished ?? true,
    });
    res.status(201).json({ message: 'Testimonial created successfully', id: String(created._id) });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const body = req.body;
    await Testimonial.findByIdAndUpdate(req.params.id, {
      authorName: body.author_name || body.authorName,
      authorTitle: body.author_title || body.authorTitle || '',
      authorImageUrl: body.author_image_url || body.authorImageUrl || '',
      content: body.content,
      rating: body.rating || 5,
      isFeatured: body.is_featured ?? body.isFeatured ?? false,
      isPublished: body.is_published ?? body.isPublished ?? true,
    });
    res.json({ message: 'Testimonial updated successfully' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await Testimonial.findByIdAndDelete(req.params.id);
    res.json({ message: 'Testimonial deleted successfully' });
  } catch (error) {
    sendError(res, 500, 'Server error', error);
  }
});

module.exports = router;
