import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { Investigation, Source, Report, EvidenceAssessment, JobRun } from '../models/index.js';
import { queueInvestigation } from '../services/pipeline.js';
import { assertPublicHttpUrl } from '../services/safeFetch.js';

const router = Router();
const createSchema = z.object({
  moduleType: z.literal('product').default('product'),
  inputType: z.enum(['link', 'details', 'code']),
  input: z.object({
    primary: z.string().trim().min(3).max(2000),
    brand: z.string().trim().max(120).optional(),
    seller: z.string().trim().max(160).optional(),
    listedPrice: z.string().trim().max(80).optional(),
    region: z.string().trim().max(80).optional(),
    notes: z.string().trim().max(2000).optional(),
    attachmentNames: z.array(z.string().max(200)).max(8).optional()
  })
});
function canRead(req, inv) {
  if (!inv) return false;
  if (inv.owner) return Boolean(req.user && String(inv.owner) === String(req.user._id));
  return true; // guest cases use random Mongo IDs; signed-in users cannot claim them
}
router.post('/', async (req, res) => {
  const body = createSchema.parse(req.body);
  if (body.inputType === 'link') await assertPublicHttpUrl(body.input.primary);
  const investigation = await Investigation.create({ ...body, owner: req.user?._id || null });
  queueInvestigation(investigation.id);
  res.status(202).json({ id: investigation.id, status: investigation.status, createdAt: investigation.createdAt });
});
router.get('/', async (req, res) => {
  const filter = req.user ? { owner: req.user._id } : { owner: null };
  const items = await Investigation.find(filter).sort({ createdAt: -1 }).limit(100).select('-input.notes');
  res.json({ investigations: items });
});
router.get('/:id/status', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid investigation ID.' });
  const item = await Investigation.findById(req.params.id);
  if (!canRead(req, item)) return res.status(404).json({ error: 'Investigation not found.' });
  const [sources, jobs] = await Promise.all([Source.countDocuments({ investigation: item.id }), JobRun.find({ investigation: item.id }).select('stage status attempts error')]);
  res.json({ id: item.id, status: item.status, progress: item.progress, currentStage: item.currentStage, steps: item.steps, sourceCount: sources, jobs, error: item.errorMessage || null, updatedAt: item.updatedAt });
});
router.get('/:id', async (req, res) => {
  const item = await Investigation.findById(req.params.id);
  if (!canRead(req, item)) return res.status(404).json({ error: 'Investigation not found.' });
  res.json({ investigation: item });
});
router.get('/:id/evidence', async (req, res) => {
  const item = await Investigation.findById(req.params.id);
  if (!canRead(req, item)) return res.status(404).json({ error: 'Investigation not found.' });
  const [sources, assessments] = await Promise.all([Source.find({ investigation: item.id }).sort({ retrievedAt: -1 }), EvidenceAssessment.find({ investigation: item.id }).populate('source', 'title url')]);
  res.json({ sources, assessments });
});
router.get('/:id/report', async (req, res) => {
  const item = await Investigation.findById(req.params.id);
  if (!canRead(req, item)) return res.status(404).json({ error: 'Investigation not found.' });
  const report = await Report.findOne({ investigation: item.id }).sort({ version: -1 }).populate('sourceIds', 'title url publisher snippet excerpt retrievedAt fetchStatus');
  if (!report) return res.status(202).json({ report: null, status: item.status });
  res.json({ report });
});
router.post('/:id/analyze', async (req, res) => {
  const item = await Investigation.findById(req.params.id);
  if (!canRead(req, item)) return res.status(404).json({ error: 'Investigation not found.' });
  if (item.status === 'running') return res.status(409).json({ error: 'This investigation is already running.' });
  item.status = 'queued'; item.progress = 0; await item.save(); queueInvestigation(item.id);
  res.status(202).json({ id: item.id, status: item.status });
});
router.post('/:id/feedback', async (req, res) => {
  const item = await Investigation.findById(req.params.id);
  if (!canRead(req, item)) return res.status(404).json({ error: 'Investigation not found.' });
  const schema = z.object({ message: z.string().trim().min(5).max(2000), category: z.enum(['incorrect_match', 'missing_evidence', 'report_issue', 'other']).default('other') });
  const body = schema.parse(req.body);
  // Feedback is logged without being turned into a finding.
  console.info('Investigation feedback', { id: item.id, category: body.category, message: body.message.slice(0, 500) });
  res.status(202).json({ received: true });
});
export default router;
